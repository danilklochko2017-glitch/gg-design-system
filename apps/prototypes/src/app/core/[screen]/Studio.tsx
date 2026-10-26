'use client';

import { Badge, Button, Icons, Tabs, Tooltip, type BadgeVariant } from '@gg/ui';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from 'react';
import styled, { css } from 'styled-components';
import { stepSections, type FlowStep } from '@/core/flow';
import { flows, jiraUrl, taskStatusLabel, type Flow, type TaskStatus } from '@/core/flows';
import type { ProtoComment } from '@/core/comments/types';
import { isFrameMessage, isStepKey, type FrameMessage } from './FlowView';
import { DEVICE, IPhone16 } from './Phone';

const { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExternalLinkIcon, InfoIcon, MenuIcon, MessageIcon, RetryIcon } = Icons;

// Студія прототипів: ліворуч — задачі й розділи з кроками, згори — флоу, крок, ширина (Desktop / Mobile — симуляція iPhone 16) і режим задачі
// (Кроки / Дошка), посередині — екран у кадрі потрібної ширини, нічим не перекритий, знизу — нотатка кроку.
// Дошка задачі — усі кроки й платформи поруч мініатюрами, як сторінка Figma; клік відкриває крок.

type Viewport = 'desktop' | 'mobile';
type Mode = 'steps' | 'board';

const statusBadge: Record<TaskStatus, BadgeVariant> = { 'in-progress': 'warning', review: 'info', done: 'success' };

/** Кадри й мініатюри: desktop — 1440 завширшки; mobile і застосунок — симуляція iPhone 16 (393 × 852), вміст гортається всередині. */
const DESKTOP = 1440;
/** Мініатюра телефона — тієї ж висоти, що й desktop (900 × 0.25). */
const THUMB_PHONE_SCALE = (900 * 0.25) / DEVICE.height;

const frameUrl = (slug: string, step: string, thumb = false) => `/core/${slug}?step=${step}&frame=1${thumb ? '&thumb=1' : ''}`;

/** Каркас студії й індексу: бічна колонка і робоча область. */
export const StudioRoot = styled.div<{ $collapsed: boolean }>`
  display: grid;
  grid-template-columns: ${({ $collapsed, theme }) => ($collapsed ? 'minmax(0, 1fr)' : `calc(${theme.size['40']} * 7) minmax(0, 1fr)`)};
  height: 100vh;
  overflow: hidden;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Sidebar = styled.aside`
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: ${({ theme }) => theme.bg.surface['raised-1']};
  box-shadow: inset -1px 0 0 ${({ theme }) => theme.border.usual['w-base']};
`;

const SidebarHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['32']});
  padding: 0 ${({ theme }) => theme.size['12']} 0 ${({ theme }) => theme.size['24']};
  box-shadow: inset 0 -1px 0 ${({ theme }) => theme.border.usual['w-base']};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};

  a {
    color: inherit;
    text-decoration: none;
  }
`;

const SidebarBody = styled.nav`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.size['16']};
  overflow-y: auto;
  padding: ${({ theme }) => theme.size['12']};
`;

const Group = styled.p`
  margin: 0 0 ${({ theme }) => theme.size['4']};
  padding: 0 ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const item = css`
  display: block;
  width: 100%;
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['12']}`};
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: none;
  color: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: ${({ theme }) => theme.bg.action['w-active']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
  }
`;

/** Вибраний флоу — помаранчеве тло 16% і смуга бренду ліворуч; текст відступає від смуги на 16. */
const selected = css`
  background: ${({ theme }) => theme.bg.action['o-active']};
  box-shadow: inset 3px 0 0 ${({ theme }) => theme.border.usual.brand};

  &:hover {
    background: ${({ theme }) => theme.bg.action['o-active']};
  }
`;

const FlowLink = styled(Link)<{ $active: boolean }>`
  ${item};
  padding-left: ${({ theme }) => theme.size['16']};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  ${({ $active }) => $active && selected}

  small {
    display: block;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }
`;

const Steps = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.size['2']};
  margin: ${({ theme }) => theme.size['4']} 0 ${({ theme }) => theme.size['8']};
  padding: 0;
  list-style: none;
`;

const StepButton = styled.button<{ $active: boolean }>`
  ${item};
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  padding-left: ${({ theme }) => theme.size['24']};
  color: ${({ theme, $active }) => ($active ? theme.content.usual.accent : theme.content.usual.regular)};
  font: ${({ theme }) => theme.typography.text['m-14-base']};

  /* Крок усередині вибраної задачі — сірим: світліше тло, текст білий. */
  &:hover {
    background: ${({ theme }) => theme.bg.action['w-base']};
    color: ${({ theme }) => theme.content.usual.accent};
  }

  ${({ $active, theme }) =>
    $active &&
    `
    &, &:hover {
      background: ${theme.bg.action['w-active']};
    }
  `}

  span:first-child {
    min-width: ${({ theme }) => theme.size['16']};
  }
`;

/** Відкриті коментарі на кроці (усіх ширин): іконка повідомлення й кількість, брендовим кольором — праворуч у рядку кроку. */
const CommentMark = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${({ theme }) => theme.size['2']};
  margin-left: auto;
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Екран продукту (чи платформа) над групою кроків. */
const Section = styled.p`
  margin: ${({ theme }) => theme.size['12']} 0 ${({ theme }) => theme.size['4']};
  padding-left: ${({ theme }) => theme.size['24']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const Main = styled.main`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  min-width: 0;
  min-height: 0;
`;

/** Верхня строка робочої області (студія й індекс). */
export const Toolbar = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']} ${({ theme }) => theme.size['32']};
  min-height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['32']});
  padding: ${({ theme }) => theme.size['12']} ${({ theme }) => theme.size['24']};
  background: ${({ theme }) => theme.bg.surface['raised-1']};
  box-shadow: inset 0 -1px 0 ${({ theme }) => theme.border.usual['w-base']};
`;

/** Ключ задачі зі статусом і назва кроку. Лише прямі нащадки — стилі не чіпають текст бейджа. */
const Title = styled.div`
  display: grid;
  flex: 1 1 calc(${({ theme }) => theme.size['40']} * 5);
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;

  & > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  & > span:first-child {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['8']};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  & > span:last-child {
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }
`;

const Cluster = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Перемикач із двох режимів: ширина, щоб підписи не обрізались. */
const Segment = styled.div`
  width: calc(${({ theme }) => theme.size['40']} * 5);
`;

const Fixed = styled.span`
  padding: 0 ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const OutLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => theme.size['4']} ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.s};
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  text-decoration: none;
  white-space: nowrap;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
  }

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Полотно: кадр desktop — на всю площу, mobile — iPhone 16 по центру, вписаний у висоту полотна. */
const Canvas = styled.div<{ $mobile: boolean }>`
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: 0;
  overflow: auto;
  padding: ${({ $mobile, theme }) => ($mobile ? theme.size['24'] : 0)};

  & > iframe {
    display: block;
    flex: none;
    width: 100%;
    height: 100%;
    border: 0;
    background: ${({ theme }) => theme.bg.surface['sunken-2']};
  }
`;

/** Нотатка кроку; ✕ праворуч ховає її (для всіх флоу, як і кнопка «i» в панелі). */
const NoteBar = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['16']};
  margin: 0;
  padding: ${({ theme }) => `${theme.size['16']} ${theme.size['16']} ${theme.size['16']} ${theme.size['24']}`};
  background: ${({ theme }) => theme.bg.surface['raised-1']};
  box-shadow: inset 0 1px 0 ${({ theme }) => theme.border.usual['w-base']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  white-space: pre-line;

  p {
    max-width: calc(${({ theme }) => theme.size['40']} * 24);
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-base']};
  }

`;

const BoardRoot = styled.div`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.size['32']};
  overflow: auto;
  padding: ${({ theme }) => theme.size['24']};
`;

const BoardSection = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.size['12']};

  h2 {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }
`;

const BoardRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.size['16']};
`;

const Card = styled.button`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => theme.size['12']};
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['raised-1']};
  color: inherit;
  text-align: left;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.bg.surface['raised-2']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
  }

  & > span {
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
  }

  small {
    max-width: calc(${({ theme }) => theme.size['40']} * 13);
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }
`;

const Thumbs = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['12']};
`;

/** Мініатюра: справжній кадр потрібної ширини, зменшений; клік бере картка. */
const Thumb = styled.div<{ $w: number; $h: number; $scale: number }>`
  position: relative;
  flex: none;
  width: ${({ $w, $scale }) => $w * $scale}px;
  height: ${({ $h, $scale }) => $h * $scale}px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  box-shadow: 0 0 0 1px ${({ theme }) => theme.border.usual['w-base']};

  iframe {
    width: ${({ $w }) => $w}px;
    height: ${({ $h }) => $h}px;
    border: 0;
    transform: scale(${({ $scale }) => $scale});
    transform-origin: 0 0;
    pointer-events: none;
  }

  figcaption {
    position: absolute;
    left: ${({ theme }) => theme.size['4']};
    bottom: ${({ theme }) => theme.size['4']};
    padding: 0 ${({ theme }) => theme.size['4']};
    border-radius: ${({ theme }) => theme.rounded.s};
    background: ${({ theme }) => theme.bg.surface['raised-2']};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
  }
`;

/** Мініатюра iPhone 16 з підписом. */
const PhoneThumb = styled.figure`
  position: relative;
  margin: 0;

  figcaption {
    position: absolute;
    left: 50%;
    bottom: ${({ theme }) => theme.size['12']};
    padding: 0 ${({ theme }) => theme.size['4']};
    border-radius: ${({ theme }) => theme.rounded.s};
    background: ${({ theme }) => theme.bg.surface['raised-2']};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
    transform: translateX(-50%);
  }
`;

function Thumbnail({ slug, step, width, height, scale, caption }: { slug: string; step: string; width: number; height: number; scale: number; caption: string }) {
  return (
    <Thumb as="figure" $w={width} $h={height} $scale={scale} style={{ margin: 0 }}>
      <iframe src={frameUrl(slug, step, true)} title={caption} loading="lazy" tabIndex={-1} aria-hidden />
      <figcaption>{caption}</figcaption>
    </Thumb>
  );
}

/** Дошка задачі: кроки за екранами (секціями), у кожного — мініатюри платформ. */
function Board({ flow, onOpen }: { flow: Flow; onOpen: (step: FlowStep) => void }) {
  return (
    <BoardRoot>
      {stepSections(flow.steps).map((group) => (
        <BoardSection key={group.section ?? group.start}>
          {group.section && <h2>{group.section}</h2>}
          <BoardRow>
            {group.steps.map((s, i) => (
              <Card key={s.id} type="button" onClick={() => onOpen(s)} aria-label={`Відкрити крок «${s.label}»`}>
                <span>
                  {group.start + i}. {s.label}
                </span>
                <Thumbs>
                  {s.platform !== 'app' && <Thumbnail slug={flow.slug} step={s.id} width={DESKTOP} height={900} scale={0.25} caption="Desktop" />}
                  <PhoneThumb>
                    <IPhone16 src={frameUrl(flow.slug, s.id, true)} title={s.platform === 'app' ? 'App' : 'Mobile'} scale={THUMB_PHONE_SCALE} thumb />
                    <figcaption>{s.platform === 'app' ? 'App' : 'Mobile'}</figcaption>
                  </PhoneThumb>
                </Thumbs>
                {s.note && <small>{s.note}</small>}
              </Card>
            ))}
          </BoardRow>
        </BoardSection>
      ))}
    </BoardRoot>
  );
}

const readLocal = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeLocal = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* приватне вікно — запам'ятовувати не обов'язково */
  }
};

const noop = () => () => {};

const readCollapsed = () => {
  const saved = readLocal('gg-studio-collapsed');
  return saved ? saved === '1' : window.innerWidth < 1024;
};

/** Згорнута бічна колонка: збережений вибір, інакше — згорнута на вузькому вікні. */
export function useSidebar(): [boolean, () => void] {
  const preferred = useSyncExternalStore(noop, readCollapsed, () => false);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const collapsed = toggled ?? preferred;
  const toggle = () => {
    writeLocal('gg-studio-collapsed', collapsed ? '0' : '1');
    setToggled(!collapsed);
  };
  return [collapsed, toggle];
}

const readNotesHidden = () => readLocal('gg-studio-notes') === '0';

/** Нотатки кроків: показані, доки їх не сховали; вибір запам'ятовується для всіх флоу. */
export function useNotes(): [boolean, () => void] {
  const preferred = useSyncExternalStore(noop, () => !readNotesHidden(), () => true);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const shown = toggled ?? preferred;
  const toggle = () => {
    writeLocal('gg-studio-notes', shown ? '0' : '1');
    setToggled(!shown);
  };
  return [shown, toggle];
}

/**
 * Бічна колонка — лише простір відкритого флоу: у задачі — задачі, у флоу розділу — прототипи продукту за розділами;
 * у відкритого флоу — кроки за екранами. Шапка веде назад на індекс, у ту саму вкладку.
 */
export function StudioSidebar({
  slug,
  current,
  onStep,
  onCollapse,
  commentCounts = {},
}: {
  slug: string;
  current?: string;
  onStep?: (step: FlowStep) => void;
  onCollapse: () => void;
  /** Відкриті коментарі за кроками відкритого флоу. */
  commentCounts?: Record<string, number>;
}) {
  const task = Boolean(flows.find((f) => f.slug === slug)?.task);
  const space = flows.filter((f) => Boolean(f.task) === task);
  const groups = [...new Set(space.map((f) => f.group))];
  return (
    <Sidebar aria-label={task ? 'Задачі' : 'Прототипи продукту'}>
      <SidebarHead>
        <Link href={`/core?tab=${task ? 'tasks' : 'product'}`}>← {task ? 'Задачі' : 'Прототипи продукту'}</Link>
        <Button variant="tertiary" size="md" icon={<MenuIcon />} aria-label="Сховати панель" onClick={onCollapse} />
      </SidebarHead>
      <SidebarBody aria-label="Флоу й кроки">
        {groups.map((group) => (
          <section key={group}>
            {!task && <Group>{group}</Group>}
            {space
              .filter((f) => f.group === group)
              .map((f) => (
                <div key={f.slug}>
                  <FlowLink href={`/core/${f.slug}`} $active={f.slug === slug} aria-current={f.slug === slug ? 'page' : undefined}>
                    {f.task && <small>{f.task.key}</small>}
                    {f.title}
                  </FlowLink>
                  {f.slug === slug && onStep && (
                    <Steps>
                      {f.steps.map((s, i) => (
                        <li key={s.id}>
                          {s.section && s.section !== f.steps[i - 1]?.section && <Section>{s.section}</Section>}
                          <StepButton type="button" $active={s.id === current} aria-current={s.id === current ? 'step' : undefined} onClick={() => onStep(s)}>
                            <span>{i + 1}.</span>
                            <span>{s.label}</span>
                            {commentCounts[s.id] ? (
                              <CommentMark aria-label={`Коментарів: ${commentCounts[s.id]}`}>
                                <MessageIcon aria-hidden />
                                {commentCounts[s.id]}
                              </CommentMark>
                            ) : null}
                          </StepButton>
                        </li>
                      ))}
                    </Steps>
                  )}
                </div>
              ))}
          </section>
        ))}
      </SidebarBody>
    </Sidebar>
  );
}

export function Studio({ slug, initialStep }: { slug: string; initialStep?: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const flow = flows.find((f) => f.slug === slug)!;
  const first = params.get('step') ?? params.get('state') ?? initialStep;
  const [current, setCurrent] = useState(flow.steps.some((s) => s.id === first) ? first! : flow.steps[0]!.id);
  const [viewport, setViewport] = useState<Viewport>(params.get('vp') === 'mobile' ? 'mobile' : 'desktop');
  const [mode, setMode] = useState<Mode>(flow.task && params.get('view') === 'board' ? 'board' : 'steps');
  const [collapsed, toggleSidebar] = useSidebar();
  const [notesShown, toggleNotes] = useNotes();
  // Режим коментарів (як у Figma): клік у кадрі — точка, протяжка — зона. Кількість — відкриті коментарі на кроці й ширині.
  const [commenting, setCommenting] = useState(false);
  const [commentCount, setCommentCount] = useState(0);
  // Відкриті коментарі за кроками — для позначок у списку кроків. Кадр повідомляє кількість після кожної зміни — тоді перечитуємо.
  const [commentCounts, setCommentCounts] = useState<Record<string, number>>({});
  const [commentsRev, setCommentsRev] = useState(0);
  useEffect(() => {
    let alive = true;
    fetch(`/api/comments?flow=${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<ProtoComment[]>) : null))
      .then((list) => {
        if (!alive || !list) return;
        const counts: Record<string, number> = {};
        for (const c of list) if (!c.resolved) counts[c.step] = (counts[c.step] ?? 0) + 1;
        setCommentCounts(counts);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug, commentsRev]);
  const frame = useRef<HTMLIFrameElement>(null);
  // Телефон вписуємо у висоту полотна (з відступами 24), щоб iPhone було видно цілком; більше справжнього розміру — ні.
  const canvas = useRef<HTMLDivElement>(null);
  const [canvasHeight, setCanvasHeight] = useState(0);
  useEffect(() => {
    const el = canvas.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => setCanvasHeight(entry!.contentRect.height));
    observer.observe(el);
    return () => observer.disconnect();
  }, [mode]);
  const phoneScale = canvasHeight ? Math.min(1, canvasHeight / DEVICE.height) : 1;
  // Адреса кадру — з кроку на момент появи кадру; далі кроки міняє сам кадр (дані флоу живуть у ньому).
  const [frameStep, setFrameStep] = useState(current);

  const index = Math.max(
    0,
    flow.steps.findIndex((s) => s.id === current),
  );
  const step = flow.steps[index]!;
  const app = step.platform === 'app';
  const mobile = app || viewport === 'mobile';

  // Адреса студії відбиває крок, ширину й режим — посиланням можна поділитися.
  useEffect(() => {
    const q = new URLSearchParams({ step: current });
    if (mode === 'board') q.set('view', 'board');
    if (viewport === 'mobile') q.set('vp', 'mobile');
    window.history.replaceState(null, '', `?${q}`);
  }, [current, mode, viewport]);

  const send = (message: FrameMessage) => frame.current?.contentWindow?.postMessage(message, window.location.origin);

  // Крок у телефоні (застосунок чи Mobile) і на всю ширину — різні кадри. Коли перехід міняє кадр, новий кадр має одразу
  // завантажитися з цим кроком: інакше він стартує зі старого frameStep, повідомляє його студії й повертає її назад.
  const inPhone = (id: string, vp: Viewport = viewport) => flow.steps.find((s) => s.id === id)?.platform === 'app' || vp === 'mobile';
  const moveTo = (id: string) => {
    if (inPhone(id) !== mobile) setFrameStep(id);
    setCurrent(id);
  };

  const goStep = (id: string) => {
    moveTo(id);
    send({ source: 'gg-proto', type: 'go', id });
  };

  const changeViewport = (vp: Viewport) => {
    if (inPhone(current, vp) !== mobile) setFrameStep(current);
    setViewport(vp);
  };

  const toggleComments = (on: boolean) => {
    setCommenting(on);
    send({ source: 'gg-proto', type: 'comments', on });
  };

  const prev = () => index > 0 && goStep(flow.steps[index - 1]!.id);
  const next = () => index < flow.steps.length - 1 && goStep(flow.steps[index + 1]!.id);

  // Обробники бачать свіжий крок і режим, а підписка — одна на весь час життя студії.
  const onMessage = useEffectEvent((e: MessageEvent) => {
    if (e.origin !== window.location.origin || !isFrameMessage(e.data) || e.source !== frame.current?.contentWindow) return;
    if (e.data.type === 'step') moveTo(e.data.id);
    // Кадр щойно завантажився: поки вантажився, студія могла перейти на інший крок.
    if (e.data.type === 'ready' && e.data.id !== current) send({ source: 'gg-proto', type: 'go', id: current });
    // Новий кадр (інша ширина) не знає про режим коментарів — передаємо знову.
    if (e.data.type === 'ready' && commenting) send({ source: 'gg-proto', type: 'comments', on: true });
    if (e.data.type === 'comments-count') {
      setCommentCount(e.data.count);
      setCommentsRev((rev) => rev + 1);
    }
    if (e.data.type === 'comments-exit') toggleComments(false);
    if (e.data.type === 'goFlow') router.push(`/core/${e.data.flow}${e.data.step ? `?step=${e.data.step}` : ''}`);
    if (e.data.type === 'key') (e.data.key === 'ArrowLeft' ? prev : next)();
  });
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (mode === 'steps' && isStepKey(e)) (e.key === 'ArrowLeft' ? prev : next)();
  });

  useEffect(() => {
    const message = (e: MessageEvent) => onMessage(e);
    const key = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('message', message);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('message', message);
      window.removeEventListener('keydown', key);
    };
  }, []);

  const openFromBoard = (s: FlowStep) => {
    setCurrent(s.id);
    setFrameStep(s.id);
    if (s.platform !== 'app') setViewport('desktop');
    setMode('steps');
  };

  const switchMode = (value: string) => {
    if (value === 'steps') setFrameStep(current);
    setMode(value as Mode);
  };

  return (
    <StudioRoot $collapsed={collapsed}>
      {!collapsed && (
        <StudioSidebar
          slug={slug}
          current={current}
          onStep={(s) => (mode === 'board' ? openFromBoard(s) : goStep(s.id))}
          onCollapse={toggleSidebar}
          commentCounts={commentCounts}
        />
      )}

      <Main>
        <Toolbar>
          {collapsed && <Button variant="tertiary" size="md" icon={<MenuIcon />} aria-label="Показати панель" onClick={toggleSidebar} />}
          <Title>
            <span>
              {flow.task && (
                <>
                  {flow.task.key}
                  <Badge size="xxs" variant={statusBadge[flow.task.status]}>
                    {taskStatusLabel[flow.task.status]}
                  </Badge>
                </>
              )}
              {!flow.task && flow.group}
            </span>
            <span>{mode === 'board' ? flow.title : `${index + 1}. ${step.section ? `${step.section} · ` : ''}${step.label}`}</span>
          </Title>
          {flow.task && (
            <Segment>
            <Tabs
              variant="segment"
              aria-label="Вигляд задачі"
              value={mode}
              onChange={switchMode}
              items={[
                { value: 'steps', label: 'Кроки' },
                { value: 'board', label: 'Дошка' },
              ]}
            />
            </Segment>
          )}
          {mode === 'steps' && (
            <>
              {app ? (
                <Fixed>Застосунок · Mobile</Fixed>
              ) : (
                <Segment>
                <Tabs
                  variant="segment"
                  aria-label="Ширина екрана"
                  value={viewport}
                  onChange={(v) => changeViewport(v as Viewport)}
                  items={[
                    { value: 'desktop', label: 'Desktop' },
                    { value: 'mobile', label: 'Mobile' },
                  ]}
                />
                </Segment>
              )}
              <Cluster>
                <Button variant="tertiary" size="md" icon={<ChevronLeftIcon />} aria-label="Попередній крок" disabled={index === 0} onClick={prev} />
                <Button variant="tertiary" size="md" icon={<ChevronRightIcon />} aria-label="Наступний крок" disabled={index === flow.steps.length - 1} onClick={next} />
                <Button variant="tertiary" size="md" icon={<RetryIcon />} aria-label="Почати флоу спочатку" onClick={() => send({ source: 'gg-proto', type: 'restart' })} />
                <Tooltip content="Опис та інформація стосовно цієї сторінки" side="bottom" closeLabel="Закрити">
                  <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label="Опис кроку" aria-pressed={notesShown} onClick={toggleNotes} />
                </Tooltip>
                <Tooltip content="Коментарі: клік на екрані — точка, протяжка — зона. Escape — вийти" side="bottom" closeLabel="Закрити">
                  <Button
                    variant={commenting ? 'primary' : 'tertiary'}
                    size="md"
                    leadingIcon={<MessageIcon />}
                    aria-label={`Коментарі${commentCount ? `: ${commentCount}` : ''}`}
                    aria-pressed={commenting}
                    onClick={() => toggleComments(!commenting)}
                  >
                    {commentCount || undefined}
                  </Button>
                </Tooltip>
              </Cluster>
            </>
          )}
          <Cluster>
            {flow.task && (
              <OutLink href={jiraUrl(flow.task.key)} target="_blank" rel="noreferrer">
                Jira
                <ExternalLinkIcon aria-hidden />
              </OutLink>
            )}
            {flow.figma && (
              <OutLink href={flow.figma} target="_blank" rel="noreferrer">
                Figma
                <ExternalLinkIcon aria-hidden />
              </OutLink>
            )}
          </Cluster>
        </Toolbar>

        {mode === 'board' ? (
          <Board flow={flow} onOpen={openFromBoard} />
        ) : (
          <Canvas $mobile={mobile} ref={canvas}>
            {mobile ? (
              <IPhone16 src={frameUrl(slug, frameStep)} title={`${flow.title}: ${step.label}`} frameRef={frame} scale={phoneScale} />
            ) : (
              <iframe ref={frame} src={frameUrl(slug, frameStep)} title={`${flow.title}: ${step.label}`} />
            )}
          </Canvas>
        )}

        {mode === 'steps' && notesShown && step.note && (
          <NoteBar>
            <p>{step.note}</p>
            <Button variant="tertiary" size="md" icon={<CloseIcon />} aria-label="Сховати опис кроків" onClick={toggleNotes} />
          </NoteBar>
        )}
      </Main>
    </StudioRoot>
  );
}
