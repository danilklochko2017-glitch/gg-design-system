'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import styled, { css } from 'styled-components';
import { cardShadow, fieldCss, geist, PillButton, ui } from '../chrome';
import { LIMITS, type CommentSpot, type ProtoComment } from '@/core/comments/types';

// Шар коментарів у кадрі прототипу — як у Figma. У режимі коментарів клік ставить точку, протяжка виділяє зону,
// далі — ім'я й текст. Мітки прив'язані до сторінки (гортаються разом із нею), видно лише їх на поточному кроці й ширині.
// Це оформлення студії, не компонент бібліотеки: як у студії (src/app/core/chrome.tsx), акцент — помаранчевий GGBET.

const AUTHOR_KEY = 'gg-proto-comment-author';
/** Протяжка, коротша за це, — клік (точка), а не зона. */
const DRAG = 6;

type Viewport = ProtoComment['viewport'];
const viewportNow = (): Viewport => (window.innerWidth < 768 ? 'mobile' : 'desktop');
const pageWidth = () => document.documentElement.clientWidth;
const toPx = (spot: CommentSpot) => ({ left: (spot.x / 100) * pageWidth(), top: spot.y, width: spot.w ? (spot.w / 100) * pageWidth() : 0, height: spot.h ?? 0 });

const readAuthor = () => {
  try {
    return localStorage.getItem(AUTHOR_KEY) ?? '';
  } catch {
    return '';
  }
};
const saveAuthor = (name: string) => {
  try {
    localStorage.setItem(AUTHOR_KEY, name);
  } catch {
    // Сховище браузера недоступне — ім'я просто не запам'ятається.
  }
};

/** Стежимо за відкриттям і закриттям модалок (атрибут open у <dialog>) та їх появою в DOM. */
const subscribeDialogs = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['open'] });
  return () => observer.disconnect();
};
/** Верхня відкрита модалка — остання в DOM. */
const openDialog = () => {
  const all = document.querySelectorAll<HTMLDialogElement>('dialog[open]');
  return all[all.length - 1] ?? null;
};

const when = (iso: string) => new Date(iso).toLocaleString('uk-UA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

/** Шар на всю висоту сторінки: мітки над вмістом; у режимі коментарів — ловить кліки й протяжку. */
const Layer = styled.div<{ $active: boolean; $height: number }>`
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2147483000;
  width: 100%;
  height: ${({ $height }) => $height}px;
  pointer-events: ${({ $active }) => ($active ? 'auto' : 'none')};
  cursor: ${({ $active }) => ($active ? 'crosshair' : 'default')};
`;

/** Обрізка шару в діалозі: на весь діалог, без прокрутки (clip не робить контейнер прокручуваним). */
const DialogClip = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2147483000;
  overflow: clip;
  pointer-events: none;
`;

/** Зона коментаря — пунктир бренду; відкрита чи чернетка — ледь підсвічена. */
const Area = styled.div<{ $draft?: boolean; $open?: boolean }>`
  position: absolute;
  border: 2px dashed ${({ theme }) => theme.content.usual.brand};
  border-radius: 12px;
  background: ${({ theme, $open, $draft }) => ($open || $draft ? theme.bg.action['o-active'] : 'transparent')};
  pointer-events: none;
`;

/** Мітка коментаря — помаранчева «крапля» з номером. */
const Pin = styled.button<{ $open: boolean }>`
  position: absolute;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 26px;
  height: 26px;
  padding: 0 6px;
  border: 2px solid ${ui.foreground};
  border-radius: 13px 13px 13px 0;
  background: ${({ theme }) => theme.bg.action.brand};
  color: ${ui.foreground};
  font: 600 12px / 1 ${geist};
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
  transform: translate(0, -100%);
  cursor: pointer;
  pointer-events: auto;

  ${({ $open, theme }) =>
    $open &&
    css`
      outline: 2px solid ${theme.content.usual.brand};
      outline-offset: 2px;
    `}

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.content.usual.brand};
    outline-offset: 2px;
  }
`;

/** Картка коментаря — як картки оточення: card, контур, радіус 18. */
const Card = styled.div`
  position: absolute;
  display: grid;
  gap: 12px;
  width: 320px;
  max-width: calc(100vw - 32px);
  padding: 16px;
  border-radius: 18px;
  background: ${ui.card};
  box-shadow: inset 0 0 0 1px ${ui.border}, ${cardShadow}, 0 12px 32px rgba(0, 0, 0, 0.45);
  color: ${ui.foreground};
  font: 400 14px / 1.43 ${geist};
  cursor: default;
  pointer-events: auto;
`;

const Field = styled.input`
  ${fieldCss};
`;

const Text = styled(Field).attrs({ as: 'textarea' })`
  min-height: 84px;
  resize: vertical;
`;

const Row = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

const Entry = styled.div`
  display: grid;
  gap: 4px;

  & > p {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
`;

const Meta = styled.span`
  color: ${ui.mutedForeground};
  font: 400 12px / 1.4 ${geist};

  b {
    color: ${ui.foreground};
    font-weight: 600;
  }
`;

const Replies = styled.div`
  display: grid;
  gap: 12px;
  padding-top: 12px;
  border-top: 1px solid ${ui.border};
`;

/** Картка біля мітки: праворуч від неї, а коли не влазить — ліворуч. */
function place(spot: CommentSpot) {
  const p = toPx(spot);
  const card = 320 + 16;
  const left = p.left + (p.width || 0) + 12 + card > pageWidth() ? Math.max(8, p.left - card) : p.left + (p.width || 0) + 12;
  return { left, top: p.top };
}

interface Props {
  flow: string;
  step: string;
  active: boolean;
  /** Скільки відкритих коментарів на кроці — студія показує біля кнопки. */
  onCount: (count: number) => void;
  /** Escape у режимі коментарів — вийти з режиму. */
  onExit: () => void;
}

export function CommentsLayer({ flow, step, active, onCount, onExit }: Props) {
  const [all, setAll] = useState<ProtoComment[]>([]);
  const [height, setHeight] = useState(0);
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [drag, setDrag] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);
  // Чернетка належить кроку: на іншому кроці чи поза режимом її не видно.
  const [draftState, setDraftState] = useState<{ step: string; spot: CommentSpot } | null>(null);
  const draft = active && draftState?.step === step ? draftState.spot : null;
  const setDraft = (spot: CommentSpot | null) => setDraftState(spot ? { step, spot } : null);
  const [open, setOpen] = useState<string | null>(null);
  const [author, setAuthor] = useState(readAuthor);
  const [text, setText] = useState('');
  const [reply, setReply] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/comments?flow=${encodeURIComponent(flow)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<ProtoComment[]>) : null))
      .then((list) => alive && list && setAll(list))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [flow]);

  // Висота шару — як у сторінки; ширина вікна визначає, чиї коментарі показувати (desktop чи mobile).
  useEffect(() => {
    const update = () => {
      setHeight(document.documentElement.scrollHeight);
      setViewport(viewportNow());
    };
    update();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(document.body);
    window.addEventListener('resize', update);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [step]);

  const visible = all.filter((c) => c.step === step && c.viewport === viewport && !c.resolved);
  useEffect(() => onCount(visible.length), [visible.length, onCount]);

  useEffect(() => {
    // Escape: відкрита гілка чи чернетка — закрити її; інакше в режимі коментарів — вийти з режиму.
    const handles = active || Boolean(open);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !handles) return;
      if (draft || open) {
        setDraftState(null);
        setOpen(null);
      } else onExit();
    };
    // Перехоплюємо раніше за модалку: Escape закриває коментар чи режим, а не модалку прототипу.
    const capture = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && handles) e.preventDefault();
      onKey(e);
    };
    window.addEventListener('keydown', capture, true);
    return () => window.removeEventListener('keydown', capture, true);
  }, [active, draft, open, onExit]);

  // Відкрита модалка прототипу — нативний <dialog> у верхньому шарі браузера: він вище за будь-який z-index, а решта сторінки
  // неактивна. Тому шар коментарів переносимо всередину відкритого діалогу.
  const dialog = useSyncExternalStore(subscribeDialogs, openDialog, () => null);

  useEffect(() => {
    if (draft) textRef.current?.focus();
  }, [draft]);

  // Клік — точка, протяжка — зона. Координати — сторінки (з прокруткою).
  const down = (e: ReactPointerEvent) => {
    if (e.target !== e.currentTarget || e.button !== 0) return;
    setOpen(null);
    setDraft(null);
    setError('');
    setDrag({ x0: e.pageX, y0: e.pageY, x1: e.pageX, y1: e.pageY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: ReactPointerEvent) => drag && setDrag({ ...drag, x1: e.pageX, y1: e.pageY });
  const up = () => {
    if (!drag) return;
    const w = Math.abs(drag.x1 - drag.x0);
    const h = Math.abs(drag.y1 - drag.y0);
    const x = Math.min(drag.x0, drag.x1);
    const y = Math.min(drag.y0, drag.y1);
    const pct = (px: number) => (px / pageWidth()) * 100;
    setDraft(w < DRAG && h < DRAG ? { x: pct(drag.x0), y: drag.y0 } : { x: pct(x), y, w: pct(w), h });
    setDrag(null);
    setText('');
  };

  const send = async () => {
    if (!draft || !author.trim() || !text.trim()) return;
    setBusy(true);
    setError('');
    saveAuthor(author.trim());
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ flow, step, viewport, spot: draft, author, text }),
    }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError('Не вдалося зберегти. Спробуйте ще раз.');
    const created = (await res.json()) as ProtoComment;
    setAll((prev) => [...prev, created]);
    setDraft(null);
    setOpen(created.id);
  };

  const patch = async (id: string, body: Record<string, unknown>) => {
    setBusy(true);
    setError('');
    const res = await fetch('/api/comments', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ flow, id, ...body }) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) return setError('Не вдалося зберегти. Спробуйте ще раз.');
    const updated = (await res.json()) as ProtoComment;
    setAll((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  };

  const sendReply = async (id: string) => {
    if (!author.trim() || !reply.trim()) return;
    saveAuthor(author.trim());
    if (await patch(id, { reply: { author, text: reply } })) setReply('');
  };

  const resolve = async (id: string) => {
    if (await patch(id, { resolved: true })) setOpen(null);
  };

  const dragBox = drag && { left: Math.min(drag.x0, drag.x1), top: Math.min(drag.y0, drag.y1), width: Math.abs(drag.x1 - drag.x0), height: Math.abs(drag.y1 - drag.y0) };
  const thread = visible.find((c) => c.id === open);
  const nameField = (
    <Field placeholder="Ваше ім’я" aria-label="Ваше ім’я" maxLength={LIMITS.author} value={author} onChange={(e) => setAuthor(e.target.value)} />
  );

  // Мітки видно завжди: клік по мітці відкриває гілку (відповісти, «Вирішено»). Режим коментарів потрібен лише, щоб поставити
  // новий — поза ним шар не ловить кліків (pointer-events: none), і прототип працює як продукт; клікабельні лише самі мітки й картки.
  if (!visible.length && !active) return null;

  const layer = (
    <Layer
      $active={active}
      $height={height}
      // У діалозі (fixed на весь екран) шар зсуваємо на прокрутку сторінки — координати лишаються сторінковими.
      style={dialog ? { top: -window.scrollY } : undefined}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      aria-label="Шар коментарів: клік — точка, протяжка — зона"
    >
      {dragBox && dragBox.width + dragBox.height > DRAG && <Area $draft style={dragBox} />}

      {visible.map((c, i) => {
        const p = toPx(c.spot);
        return (
          <div key={c.id}>
            {c.spot.w && <Area $open={open === c.id} style={p} />}
            <Pin
              type="button"
              $open={open === c.id}
              style={{ left: p.left, top: p.top }}
              aria-label={`Коментар ${i + 1}: ${c.author}`}
              aria-expanded={open === c.id}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                setDraft(null);
                setError('');
                setOpen(open === c.id ? null : c.id);
              }}
            >
              {i + 1}
            </Pin>
          </div>
        );
      })}

      {draft && (
        <>
          {draft.w && <Area $draft style={toPx(draft)} />}
          <Card style={place(draft)} role="dialog" aria-label="Новий коментар" onPointerDown={(e) => e.stopPropagation()}>
            {nameField}
            <Text ref={textRef} placeholder="Коментар" aria-label="Коментар" maxLength={LIMITS.text} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && void send()} />
            {error && <Meta role="alert">{error}</Meta>}
            <Row>
              <PillButton type="button" $variant="outline" onClick={() => setDraft(null)}>
                Скасувати
              </PillButton>
              <PillButton type="button" $variant="primary" disabled={!author.trim() || !text.trim() || busy} onClick={() => void send()}>
                {busy ? '…' : 'Надіслати'}
              </PillButton>
            </Row>
          </Card>
        </>
      )}

      {thread && (
        <Card style={place(thread.spot)} role="dialog" aria-label={`Коментар: ${thread.author}`} onPointerDown={(e) => e.stopPropagation()}>
          <Entry>
            <Meta>
              <b>{thread.author}</b> · {when(thread.at)}
            </Meta>
            <p>{thread.text}</p>
          </Entry>
          {thread.replies.length > 0 && (
            <Replies>
              {thread.replies.map((r) => (
                <Entry key={r.id}>
                  <Meta>
                    <b>{r.author}</b> · {when(r.at)}
                  </Meta>
                  <p>{r.text}</p>
                </Entry>
              ))}
            </Replies>
          )}
          {!author && nameField}
          <Text placeholder="Відповісти" aria-label="Відповідь" maxLength={LIMITS.text} value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === 'Enter' && void sendReply(thread.id)} />
          {error && <Meta role="alert">{error}</Meta>}
          <Row>
            <PillButton type="button" $variant="outline" disabled={busy} onClick={() => void resolve(thread.id)}>
              Вирішено
            </PillButton>
            <PillButton type="button" $variant="primary" disabled={!author.trim() || !reply.trim() || busy} onClick={() => void sendReply(thread.id)}>
              {busy ? '…' : 'Відповісти'}
            </PillButton>
          </Row>
        </Card>
      )}
    </Layer>
  );

  // У діалозі шар (на всю висоту сторінки) — в обрізці розміром з діалог: інакше він розтягує вміст діалогу,
  // діалог прокручується, і вікно (bottom sheet на mobile) з'їжджає вгору.
  return dialog ? createPortal(<DialogClip>{layer}</DialogClip>, dialog) : layer;
}
