'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FlowContext, type FlowApi } from '@/core/flow';
import { FlowProviders, flows } from '@/core/flows';
import { CommentsLayer } from './Comments';
import { Studio } from './Studio';

// Флоу прототипу: /core/<flow>?step=<id> — студія (навігація навколо екрана), сам екран — у кадрі /core/<flow>?step=<id>&frame=1.
// Кадр рендерить лише крок і обмінюється повідомленнями зі студією: про зміну кроку, перехід в інший флоу, стрілки;
// студія просить перейти на крок або почати спочатку. Розмір кадру (desktop або iPhone 16 — 393 × 852) задає студія — @media екранів працюють як у браузері.

/** Повідомлення між студією й кадром (одне походження). */
export type FrameMessage =
  | { source: 'gg-proto'; type: 'ready'; id: string }
  | { source: 'gg-proto'; type: 'step'; id: string }
  | { source: 'gg-proto'; type: 'goFlow'; flow: string; step?: string }
  | { source: 'gg-proto'; type: 'key'; key: 'ArrowLeft' | 'ArrowRight' }
  | { source: 'gg-proto'; type: 'go'; id: string }
  | { source: 'gg-proto'; type: 'restart' }
  // Коментарі: студія вмикає режим, кадр повідомляє кількість відкритих коментарів на кроці й вихід з режиму (Escape).
  | { source: 'gg-proto'; type: 'comments'; on: boolean }
  | { source: 'gg-proto'; type: 'comments-count'; count: number }
  | { source: 'gg-proto'; type: 'comments-exit' };

export const isFrameMessage = (data: unknown): data is FrameMessage => typeof data === 'object' && data !== null && (data as { source?: unknown }).source === 'gg-proto';

/** Стрілки листають кроки, якщо фокус не в полі вводу. */
export const isStepKey = (e: KeyboardEvent): e is KeyboardEvent & { key: 'ArrowLeft' | 'ArrowRight' } => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return false;
  const el = e.target instanceof Element ? e.target : null;
  return !el?.closest('input, textarea, select, [contenteditable="true"], [role="slider"], [role="tablist"], [role="radiogroup"]');
};

function Frame({ slug, initialStep, thumb }: { slug: string; initialStep?: string; thumb: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const flow = flows.find((f) => f.slug === slug)!;
  const requested = params.get('step') ?? params.get('state') ?? initialStep;
  const index = Math.max(
    0,
    flow.steps.findIndex((s) => s.id === requested),
  );
  const step = flow.steps[index]!;
  const [data, setDataState] = useState<Record<string, unknown>>({});
  const [commenting, setCommenting] = useState(false);
  const parent = typeof window !== 'undefined' && window.parent !== window ? window.parent : null;
  const tellStudio = useCallback((message: FrameMessage) => parent?.postMessage(message, window.location.origin), [parent]);
  const onCount = useCallback((count: number) => tellStudio({ source: 'gg-proto', type: 'comments-count', count }), [tellStudio]);
  const onExit = useCallback(() => tellStudio({ source: 'gg-proto', type: 'comments-exit' }), [tellStudio]);

  // Крок — у пошуковому параметрі: pushState синхронізується з роутером Next, «Назад» у браузері повертає крок.
  const go = useCallback((id: string) => {
    window.history.pushState(null, '', `?step=${id}&frame=1`);
  }, []);

  // Новий крок — згори сторінки. Прокрутка після рендеру нового кроку, до відмальовки: інакше стара сторінка спершу
  // стрибає вгору, а вже потім змінюється на нову — контент смикається.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [step.id]);

  // Смуга прокрутки — завжди (на короткій сторінці неактивна): коротка сторінка (кабінет на високому екрані) без смуги інакше ширша
  // за довгу (головну), і при переході між ними весь вміст стрибає вбік на ширину смуги. scrollbar-gutter на корені Chromium тут не враховує.
  useLayoutEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflowY;
    root.style.overflowY = 'scroll';
    return () => {
      root.style.overflowY = previous;
    };
  }, []);

  const api: FlowApi = useMemo(
    () => ({
      step: step.id,
      go,
      // Флоу задачі замкнений: кнопки не ведуть у флоу розділів — потрібні екрани додаються кроками самої задачі.
      goFlow: (other, target) => {
        if (flow.task) {
          if (other === flow.slug && target) go(target);
        } else if (parent) parent.postMessage({ source: 'gg-proto', type: 'goFlow', flow: other, step: target } satisfies FrameMessage, window.location.origin);
        else router.push(`/core/${other}${target ? `?step=${target}` : ''}`);
      },
      restart: () => {
        setDataState({});
        go(flow.steps[0]!.id);
      },
      data,
      setData: (key, value) => setDataState((prev) => ({ ...prev, [key]: value })),
    }),
    [step.id, go, router, flow, data, parent],
  );

  // Студія знає, який крок відкрито (мініатюри дошки мовчать): перший раз — ready (студія може попросити інший крок), далі — step.
  const ready = useRef(false);
  useEffect(() => {
    if (thumb || !parent) return;
    parent.postMessage({ source: 'gg-proto', type: ready.current ? 'step' : 'ready', id: step.id } satisfies FrameMessage, window.location.origin);
    ready.current = true;
  }, [step.id, thumb, parent]);

  // Вузький кадр — як телефон: смуга прокрутки не забирає ширину (393 лишається 393).
  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      root.style.scrollbarWidth = thumb || window.innerWidth < 768 ? 'none' : '';
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [thumb]);

  useEffect(() => {
    if (thumb) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || !isFrameMessage(e.data)) return;
      if (e.data.type === 'go') go(e.data.id);
      if (e.data.type === 'restart') api.restart();
      if (e.data.type === 'comments') setCommenting(e.data.on);
    };
    const onKey = (e: KeyboardEvent) => {
      if (isStepKey(e)) parent?.postMessage({ source: 'gg-proto', type: 'key', key: e.key } satisfies FrameMessage, window.location.origin);
    };
    window.addEventListener('message', onMessage);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('keydown', onKey);
    };
  }, [thumb, go, api, parent]);

  const View = step.Component;
  return (
    <FlowContext.Provider value={api}>
      <FlowProviders>
        <View key={step.id} />
        {/* Коментарі — лише в кадрі студії, не в мініатюрах дошки. */}
        {!thumb && parent && <CommentsLayer flow={slug} step={step.id} active={commenting} onCount={onCount} onExit={onExit} />}
      </FlowProviders>
    </FlowContext.Provider>
  );
}

export function FlowView({ slug, initialStep }: { slug: string; initialStep?: string }) {
  const params = useSearchParams();
  if (params.get('frame')) return <Frame slug={slug} initialStep={initialStep} thumb={params.get('thumb') === '1'} />;
  return <Studio slug={slug} initialStep={initialStep} />;
}
