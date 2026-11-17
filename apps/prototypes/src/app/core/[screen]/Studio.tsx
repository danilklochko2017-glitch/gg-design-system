'use client';

import { Icons } from '@gg/ui';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import styled, { css } from 'styled-components';
import { stepSections, type FlowStep } from '@/core/flow';
import { flows, jiraUrl, taskStatusLabel, type Flow, type TaskStatus } from '@/core/flows';
import { countComments, markSeen, seenAt } from '@/core/comments/seen';
import type { ProtoComment } from '@/core/comments/types';
import { useTaskStatuses } from '@/core/taskStatus/useTaskStatuses';
import { cardShadow, Dot, focus, geist, geistMono, IconButton, LOGO_SRC, Segmented, statusColor, ToolBadge, ToolButton, ToolDivider, ToolLink, ToolPocket, Toolbox, ui } from '../chrome';
import { isFrameMessage, isStepKey, type FrameMessage } from './FlowView';
import { DEVICE, IPhone16 } from './Phone';

const { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExternalLinkIcon, InfoIcon, MenuIcon, MessageIcon, RetryIcon } = Icons;

// Студія прототипів: ліворуч — задачі й розділи з кроками, згори — флоу, крок, ширина (Desktop / Mobile — симуляція iPhone 16) і режим задачі
// (Кроки / Дошка), посередині — екран у кадрі потрібної ширини, нічим не перекритий, знизу — нотатка кроку.
// Дошка задачі — усі кроки й платформи поруч мініатюрами, як сторінка Figma; клік відкриває крок.
// Оформлення студії — як в індексі (src/app/core/chrome.tsx): темний shadcn/ui, Geist, пігулки, акцент GGBET. Екран у кадрі — продукт на @gg/ui.

type Viewport = 'desktop' | 'mobile';
type Mode = 'steps' | 'board';

/** Кадри й мініатюри: desktop — 1440 завширшки; mobile і застосунок — симуляція iPhone 16 (393 × 852), вміст гортається всередині. */
const DESKTOP = 1440;
/** Мініатюра телефона — тієї ж висоти, що й desktop (900 × 0.25). */
const THUMB_PHONE_SCALE = (900 * 0.25) / DEVICE.height;

type CommentStats = ReturnType<typeof countComments>;
const noComments: CommentStats = { open: {}, fresh: {}, openTotal: 0, freshTotal: 0 };

const frameUrl = (slug: string, step: string, thumb = false) => `/core/${slug}?step=${step}&frame=1${thumb ? '&thumb=1' : ''}`;

/** Каркас студії: бічна колонка і робоча область. */
export const StudioRoot = styled.div<{ $collapsed: boolean }>`
  display: grid;
  grid-template-columns: ${({ $collapsed }) => ($collapsed ? 'minmax(0, 1fr)' : '320px minmax(0, 1fr)')};
  height: 100vh;
  overflow: hidden;
  background: ${ui.background};
  color: ${ui.foreground};
  font: 400 14px / 1.43 ${geist};
  font-feature-settings: 'ss01' on, 'cv11' on;
`;

const Sidebar = styled.aside`
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: ${ui.background};
  box-shadow: inset -1px 0 0 ${ui.border};
`;

/** Шапка колонки: лого GGBET (веде на індекс) і кнопка згортання; під нею — повернення до простору. */
const SidebarHead = styled.div`
  display: grid;
  gap: 12px;
  /* Усе в колонці — на одній лівій лінії 40 (24 колонки + 6 блоку + 10 рядка): лого, «Задачі», крапки флоу, сценарії, кроки. */
  padding: 20px 24px 16px 40px;

  & > div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  img {
    display: block;
    width: 82px;
    height: 32px;
  }
`;

const Back = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  justify-self: start;
  height: 28px;
  /* Шеврон — на спільній лівій лінії, підкладка при наведенні виступає ліворуч. */
  margin-left: -6px;
  padding: 0 10px 0 6px;
  border-radius: 14px;
  color: ${ui.mutedForeground};
  font: 500 13px / 1 ${geist};
  text-decoration: none;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: ${ui.muted};
    color: ${ui.foreground};
  }

  ${focus};

  svg {
    width: 16px;
    height: 16px;
  }
`;

const SidebarBody = styled.nav`
  display: grid;
  align-content: start;
  gap: 20px;
  overflow-y: auto;
  padding: 16px 24px 24px;
`;

/** Флоу в колонці. Відкритий флоу разом зі своїми кроками — одна картка (так видно, що кроки належать йому); інші — рядки. */
const FlowBlock = styled.div<{ $open: boolean }>`
  /* Відступи однакові для всіх флоу — при переході між задачами назви не зсуваються; відкритому додається лише підкладка. */
  padding: 6px;
  border-radius: 16px;
  box-shadow: inset 0 0 0 1px transparent;

  & + & {
    margin-top: 4px;
  }

  ${({ $open }) =>
    $open &&
    css`
      background: ${ui.card};
      box-shadow: inset 0 0 0 1px ${ui.border};
    `}
`;

const Group = styled.p`
  margin: 0 0 4px;
  /* На спільній лівій лінії: поза блоком флоу, тож 6 + 10. */
  padding: 0 16px;
  color: ${ui.mutedForeground};
  font: 500 12px / 1.33 ${geist};
  letter-spacing: 0.05em;
  text-transform: uppercase;
`;

const item = css`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 14px;
  background: none;
  color: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: ${ui.card};
  }

  ${focus};
`;

/** Вибраний флоу — картка з тонким контуром; у задачі — крапка її стану перед назвою. */
const FlowLink = styled(Link)<{ $active: boolean }>`
  ${item};
  align-items: flex-start;
  color: ${({ $active }) => ($active ? ui.foreground : ui.mutedForeground)};
  font: 500 14px / 1.35 ${geist};

  ${({ $active }) =>
    $active &&
    css`
      &,
      &:hover {
        background: transparent;
        cursor: default;
      }
    `}

  & > ${Dot} {
    margin-top: 6px;
  }

  small {
    display: block;
    color: ${ui.mutedForeground};
    font: 400 12px / 1.4 ${geistMono};
  }
`;

const Steps = styled.ol`
  display: grid;
  /* Без проміжків: напрямна сценарію суцільна, повітря — у самих рядках. */
  gap: 0;
  margin: 12px 0 8px;
  padding: 0;
  list-style: none;
`;

const StepButton = styled.button<{ $active: boolean }>`
  ${item};
  padding: 8px 10px;
  color: ${({ $active }) => ($active ? ui.foreground : ui.mutedForeground)};
  font: 400 13px / 1.4 ${geist};

  &:hover {
    color: ${ui.foreground};
  }

  ${({ $active, theme }) =>
    $active &&
    css`
      &,
      &:hover {
        background: ${ui.muted};
      }

      &::before,
      & > span:first-child {
        color: ${theme.content.usual.brand};
      }
    `}

  /* Маркер пункту. */
  &::before {
    content: '▶';
    flex: none;
    color: ${ui.mutedForeground};
    font-size: 8px;
    line-height: 18px;
  }

  & > span:first-child {
    flex: none;
    min-width: 18px;
    color: ${ui.mutedForeground};
    font: 400 12px / 1.4 ${geistMono};
  }
`;

/** Відкриті коментарі на кроці — пігулка з кількістю праворуч у рядку кроку: прозора помаранчева, а є нові — суцільна помаранчева. */
const CommentMark = styled.span<{ $fresh: boolean }>`
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 2px;
  margin-left: auto;
  padding: 0 6px;
  height: 20px;
  border-radius: 10px;
  background: ${({ theme, $fresh }) => ($fresh ? theme.bg.action.brand : theme.bg.action['o-active'])};
  color: ${({ theme, $fresh }) => ($fresh ? ui.foreground : theme.content.usual.brand)};
  font: 500 12px / 1 ${geist};

  svg {
    width: 14px;
    height: 14px;
  }
`;

/** Екран продукту (чи платформа) над групою кроків. */
const Section = styled.p`
  margin: 20px 0 8px;
  padding-left: 10px;
  color: ${ui.foreground};
  font: 500 11px / 1.33 ${geist};
  letter-spacing: 0.05em;
  text-transform: uppercase;

  li:first-child > & {
    margin-top: 4px;
  }
`;

const Main = styled.main`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  min-width: 0;
  min-height: 0;
`;

/** Сцена: кадр чи дошка на всю площу, поверх неї знизу по центру — док з описом кроку й панеллю керування, як у Figma. */
const Stage = styled.div`
  position: relative;
  display: grid;
  min-width: 0;
  min-height: 0;
`;

/** Док над прототипом: опис кроку, під ним — панель. Порожні місця доку пропускають кліки до прототипу. */
const Dock = styled.div`
  position: absolute;
  left: 50%;
  bottom: 16px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  width: min(880px, calc(100% - 32px));
  transform: translateX(-50%);
  pointer-events: none;

  & > * {
    pointer-events: auto;
  }
`;

/** Верхня смуга робочої області: назва кроку ліворуч, перемикачі й дії праворуч. */
export const Toolbar = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 20px;
  min-height: 80px;
  padding: 16px 16px 16px 24px;
  background: ${ui.background};
  box-shadow: inset 0 -1px 0 ${ui.border};
`;

/** Ключ задачі зі станом і назва кроку. */
const Title = styled.div`
  display: grid;
  flex: 1 1 220px;
  gap: 2px;
  min-width: 0;

  & > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  & > span:first-child {
    display: flex;
    align-items: center;
    gap: 8px;
    color: ${ui.mutedForeground};
    font: 400 12px / 1.4 ${geistMono};
  }

  & > span:last-child {
    font: 600 16px / 1.4 ${geist};
    letter-spacing: -0.01em;
  }
`;

/** Стан задачі — пігулка з крапкою кольору стану. */
const Status = styled.span<{ $status: TaskStatus }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
  height: 20px;
  border-radius: 10px;
  background: ${ui.muted};
  color: ${({ theme, $status }) => statusColor(theme, $status)};
  font: 500 12px / 1 ${geist};
`;


const Fixed = styled.span`
  padding: 0 8px;
  color: ${ui.mutedForeground};
  font: 500 13px / 1 ${geist};
`;

/** Полотно: кадр desktop — на всю площу, mobile — iPhone 16 по центру, вписаний у висоту полотна. */
const Canvas = styled.div<{ $mobile: boolean }>`
  display: flex;
  align-items: flex-start;
  justify-content: center;
  min-height: 0;
  overflow: auto;
  /* Знизу — місце під плаваючу панель керування, щоб телефон не ховався під нею. */
  padding: ${({ $mobile }) => ($mobile ? '24px 24px 80px' : 0)};
  background: ${ui.background};

  & > iframe {
    display: block;
    flex: none;
    width: 100%;
    height: 100%;
    border: 0;
    background: ${ui.background};
  }
`;

/**
 * Кадр Desktop. Крок із фіксованою шириною (FlowStep.width, наприклад 1920) — кадр такої ширини, зменшений під полотно;
 * від'ємні поля стискають місце, яке займає зменшений кадр, до розміру полотна.
 */
const DesktopFrame = styled.iframe<{ $width?: number; $scale: number; $height: number }>`
  ${({ $width, $scale, $height }) =>
    $width &&
    css`
      && {
        width: ${$width}px;
        height: ${$height / $scale}px;
        margin: 0 ${$width * ($scale - 1)}px ${($height / $scale) * ($scale - 1)}px 0;
        transform: scale(${$scale});
        transform-origin: top left;
      }
    `}
`;

/** Нотатка кроку — картка внизу; ✕ праворуч ховає її (для всіх флоу, як і кнопка «i» в панелі). */
const NoteBar = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  width: 100%;
  padding: 12px 8px 12px 20px;
  border-radius: 16px;
  background: ${ui.card};
  box-shadow:
    inset 0 0 0 1px ${ui.borderStrong},
    0 12px 32px rgba(0, 0, 0, 0.6),
    0 2px 6px rgba(0, 0, 0, 0.4);
  color: ${ui.mutedForeground};
  white-space: pre-line;

  p {
    max-width: 960px;
    margin: 0;
    padding-top: 6px;
    font: 400 14px / 1.5 ${geist};
  }
`;

const BoardRoot = styled.div`
  display: grid;
  align-content: start;
  gap: 40px;
  overflow: auto;
  padding: 24px 24px 88px;
  background: ${ui.background};
`;

const BoardSection = styled.section`
  display: grid;
  gap: 12px;

  h2 {
    margin: 0;
    font: 600 18px / 1.4 ${geist};
    letter-spacing: -0.01em;
  }
`;

const BoardRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
`;

const Card = styled.button`
  display: grid;
  gap: 12px;
  padding: 16px;
  border: 0;
  border-radius: 24px;
  background: ${ui.card};
  box-shadow: inset 0 0 0 1px ${ui.border}, ${cardShadow};
  color: ${ui.foreground};
  text-align: left;
  cursor: pointer;
  transition: box-shadow 0.15s;

  &:hover {
    box-shadow: inset 0 0 0 1px ${ui.borderStrong}, ${cardShadow};
  }

  ${focus};

  & > span {
    font: 600 14px / 1.4 ${geist};
  }

  & > span b {
    margin-right: 6px;
    color: ${ui.mutedForeground};
    font: 400 12px / 1.4 ${geistMono};
  }

  small {
    max-width: 520px;
    color: ${ui.mutedForeground};
    font: 400 13px / 1.45 ${geist};
  }
`;

const Thumbs = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
`;

const thumbCaption = css`
  padding: 2px 8px;
  border-radius: 10px;
  background: ${ui.muted};
  color: ${ui.foreground};
  font: 500 11px / 1.33 ${geist};
`;

/** Мініатюра: справжній кадр потрібної ширини, зменшений; клік бере картка. */
const Thumb = styled.div<{ $w: number; $h: number; $scale: number }>`
  position: relative;
  flex: none;
  width: ${({ $w, $scale }) => $w * $scale}px;
  height: ${({ $h, $scale }) => $h * $scale}px;
  overflow: hidden;
  border-radius: 12px;
  background: ${ui.background};
  box-shadow: 0 0 0 1px ${ui.border};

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
    left: 6px;
    bottom: 6px;
    ${thumbCaption};
  }
`;

/** Мініатюра iPhone 16 з підписом. */
const PhoneThumb = styled.figure`
  position: relative;
  margin: 0;

  figcaption {
    position: absolute;
    left: 50%;
    bottom: 12px;
    ${thumbCaption};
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
                  <b>{String(group.start + i).padStart(2, '0')}</b>
                  {s.label}
                </span>
                <Thumbs>
                  {s.platform !== 'app' && <Thumbnail slug={flow.slug} step={s.id} width={s.width ?? DESKTOP} height={(900 * (s.width ?? DESKTOP)) / DESKTOP} scale={0.25 * (DESKTOP / (s.width ?? DESKTOP))} caption="Desktop" />}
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

const SIDEBAR_SCROLL = 'gg-studio-sidebar-scroll';

const readSession = (key: string) => {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeSession = (key: string, value: string) => {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    /* приватне вікно — прокрутку не запам'ятаємо */
  }
};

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
  freshCounts = {},
}: {
  slug: string;
  current?: string;
  onStep?: (step: FlowStep) => void;
  onCollapse: () => void;
  /** Відкриті коментарі за кроками відкритого флоу. */
  commentCounts?: Record<string, number>;
  /** Нові для глядача коментарі за кроками. */
  freshCounts?: Record<string, number>;
}) {
  const task = Boolean(flows.find((f) => f.slug === slug)?.task);
  const { statusOf, ready } = useTaskStatuses();
  const space = flows.filter((f) => Boolean(f.task) === task);
  const groups = [...new Set(space.map((f) => f.group))];
  // Перехід на інший флоу — нова сторінка: прокрутку списку зберігаємо на вкладку браузера й повертаємо до відмальовки.
  const body = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const saved = readSession(SIDEBAR_SCROLL);
    if (body.current && saved) body.current.scrollTop = Number(saved);
  }, []);
  return (
    <Sidebar aria-label={task ? 'Задачі' : 'Прототипи продукту'}>
      <SidebarHead>
        <div>
          <Link href="/core" aria-label="GGBET — до всіх прототипів">
            <img src={LOGO_SRC} alt="" />
          </Link>
          <IconButton icon={<MenuIcon />} label="Сховати панель" onClick={onCollapse} />
        </div>
        <Back href="/core">
          <ChevronLeftIcon aria-hidden />
          {task ? 'Задачі' : 'Прототипи продукту'}
        </Back>
      </SidebarHead>
      <SidebarBody ref={body} aria-label="Флоу й кроки" onScroll={(e) => writeSession(SIDEBAR_SCROLL, String(e.currentTarget.scrollTop))}>
        {groups.map((group) => (
          <section key={group}>
            {!task && <Group>{group}</Group>}
            {space
              .filter((f) => f.group === group)
              .map((f) => (
                <FlowBlock key={f.slug} $open={f.slug === slug && Boolean(onStep)}>
                  <FlowLink href={`/core/${f.slug}`} $active={f.slug === slug} aria-current={f.slug === slug ? 'page' : undefined}>
                    {/* Поки стани не прочитані — крапка прозора (місце лишається), щоб колір не змінювався на очах. */}
                    {f.task && <Dot $status={statusOf(f) ?? f.task.status} style={ready ? undefined : { visibility: 'hidden' }} aria-hidden />}
                    <span>
                      {f.task && <small>{f.task.key}</small>}
                      {f.title}
                    </span>
                  </FlowLink>
                  {f.slug === slug && onStep && (
                    <Steps>
                      {f.steps.map((s, i) => (
                        <li key={s.id}>
                          {s.section && s.section !== f.steps[i - 1]?.section && <Section>{s.section}</Section>}
                          <StepButton type="button" $active={s.id === current} aria-current={s.id === current ? 'step' : undefined} onClick={() => onStep(s)}>
                            <span>{String(i + 1).padStart(2, '0')}</span>
                            <span>{s.label}</span>
                            {commentCounts[s.id] ? (
                              <CommentMark $fresh={Boolean(freshCounts[s.id])} aria-label={`Коментарів: ${commentCounts[s.id]}${freshCounts[s.id] ? `, нових ${freshCounts[s.id]}` : ''}`}>
                                <MessageIcon aria-hidden />
                                {commentCounts[s.id]}
                              </CommentMark>
                            ) : null}
                          </StepButton>
                        </li>
                      ))}
                    </Steps>
                  )}
                </FlowBlock>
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
  // Стан задачі — з індексу, якщо його там змінили, інакше з коду флоу.
  const statuses = useTaskStatuses();
  const taskStatus = statuses.statusOf(flow);
  const first = params.get('step') ?? params.get('state') ?? initialStep;
  const [current, setCurrent] = useState(flow.steps.some((s) => s.id === first) ? first! : flow.steps[0]!.id);
  const [viewport, setViewport] = useState<Viewport>(params.get('vp') === 'mobile' ? 'mobile' : 'desktop');
  const [mode, setMode] = useState<Mode>(flow.task && params.get('view') === 'board' ? 'board' : 'steps');
  const [collapsed, toggleSidebar] = useSidebar();
  const [notesShown, toggleNotes] = useNotes();
  // Режим коментарів (як у Figma): клік у кадрі — точка, протяжка — зона.
  const [commenting, setCommenting] = useState(false);
  // Відкриті коментарі за кроками — для позначок у списку кроків. Кадр повідомляє кількість після кожної зміни — тоді перечитуємо.
  const [comments, setComments] = useState<CommentStats>(noComments);
  const [commentsRev, setCommentsRev] = useState(0);
  useEffect(() => {
    let alive = true;
    fetch(`/api/comments?flow=${encodeURIComponent(slug)}`, { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<ProtoComment[]>) : null))
      .then((list) => {
        if (!alive || !list) return;
        setComments(countComments(list, seenAt(slug)));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug, commentsRev]);
  const frame = useRef<HTMLIFrameElement>(null);
  // Телефон вписуємо у висоту полотна (з відступами 24), щоб iPhone було видно цілком; більше справжнього розміру — ні.
  // Полотно — через callback ref: воно з'являється не з першого рендера (дошка, завантаження), а міряти треба щойно з'явилось.
  const [canvas, setCanvas] = useState<HTMLDivElement | null>(null);
  const [canvasHeight, setCanvasHeight] = useState(0);
  const [canvasWidth, setCanvasWidth] = useState(0);
  useEffect(() => {
    const el = canvas;
    if (!el) return;
    // Міряємо одразу й на зміну розміру: ResizeObserver може не спрацювати, поки вкладка у фоні.
    const measure = () => {
      const style = getComputedStyle(el);
      setCanvasHeight(el.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
      setCanvasWidth(el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
    };
    measure();
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    observer?.observe(el);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [canvas]);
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

  // Відкрили чи закрили режим коментарів — усе, що є у флоу, переглянуто: нові гаснуть.
  const toggleComments = (on: boolean) => {
    markSeen(slug);
    setCommentsRev((rev) => rev + 1);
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
      // Поки режим коментарів відкритий, свої й побачені коментарі не рахуємо новими.
      if (commenting) markSeen(slug);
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
          commentCounts={comments.open}
          freshCounts={comments.fresh}
        />
      )}

      <Main>
        <Toolbar>
          {collapsed && <IconButton icon={<MenuIcon />} label="Показати панель" onClick={toggleSidebar} />}
          <Title>
            <span>
              {flow.task && (
                <>
                  {flow.task.key}
                  <Status $status={taskStatus ?? flow.task.status} style={statuses.ready ? undefined : { visibility: 'hidden' }}>
                    <Dot $status={taskStatus ?? flow.task.status} aria-hidden />
                    {taskStatusLabel[taskStatus ?? flow.task.status]}
                  </Status>
                </>
              )}
              {!flow.task && flow.group}
            </span>
            <span>{mode === 'board' ? flow.title : `${index + 1}. ${step.section ? `${step.section} · ` : ''}${step.label}`}</span>
          </Title>
          {flow.task && (
            <Segmented
              label="Вигляд задачі"
              value={mode}
              onChange={switchMode}
              items={[
                { value: 'steps', label: 'Кроки' },
                { value: 'board', label: 'Дошка' },
              ]}
            />
          )}
          {mode === 'steps' && (
            <>
              {app ? (
                <Fixed>Застосунок · Mobile</Fixed>
              ) : (
                <Segmented
                  label="Ширина екрана"
                  value={viewport}
                  onChange={changeViewport}
                  items={[
                    { value: 'desktop', label: 'Desktop' },
                    { value: 'mobile', label: 'Mobile' },
                  ]}
                />
              )}
            </>
          )}
        </Toolbar>

        <Stage>
          {mode === 'board' ? (
            <Board flow={flow} onOpen={openFromBoard} />
          ) : (
            <Canvas $mobile={mobile} ref={setCanvas}>
              {mobile ? (
                <IPhone16 src={frameUrl(slug, frameStep)} title={`${flow.title}: ${step.label}`} frameRef={frame} scale={phoneScale} />
              ) : (
                <DesktopFrame
                  ref={frame}
                  src={frameUrl(slug, frameStep)}
                  title={`${flow.title}: ${step.label}`}
                  $width={step.width && canvasWidth ? step.width : undefined}
                  // Один масштаб на всі кроки флоу з фіксованою шириною — за найширшим: при перемиканні 1440 ↔ 1920 вміст не стрибає, змінюються лише боки.
                  $scale={step.width && canvasWidth ? Math.min(1, canvasWidth / Math.max(...flow.steps.map((s) => s.width ?? 0))) : 1}
                  $height={canvasHeight}
                />
              )}
            </Canvas>
          )}
          <Dock>
            {mode === 'steps' && notesShown && step.note && (
              <NoteBar>
                <p>{step.note}</p>
                <IconButton icon={<CloseIcon />} label="Сховати опис кроків" onClick={toggleNotes} />
              </NoteBar>
            )}
            <Toolbox role="toolbar" aria-label="Керування прототипом">
              {mode === 'steps' && (
                <>
                  <ToolButton type="button" aria-label="Попередній крок" title="Попередній крок" disabled={index === 0} onClick={prev}>
                    <ChevronLeftIcon aria-hidden />
                  </ToolButton>
                  <ToolButton type="button" aria-label="Наступний крок" title="Наступний крок" disabled={index === flow.steps.length - 1} onClick={next}>
                    <ChevronRightIcon aria-hidden />
                  </ToolButton>
                  <ToolButton type="button" aria-label="Почати флоу спочатку" title="Почати флоу спочатку" onClick={() => send({ source: 'gg-proto', type: 'restart' })}>
                    <RetryIcon aria-hidden />
                  </ToolButton>
                  <ToolDivider aria-hidden />
                  <ToolButton type="button" $on={notesShown} aria-label="Опис кроку" title="Опис та інформація стосовно цієї сторінки" aria-pressed={notesShown} onClick={toggleNotes}>
                    <InfoIcon aria-hidden />
                  </ToolButton>
                  <ToolButton
                    type="button"
                    $on={commenting}
                    title="Коментарі: клік на екрані — точка, протяжка — зона. Escape — вийти"
                    aria-label={`Коментарі${comments.openTotal ? `: ${comments.openTotal}` : ''}${comments.freshTotal ? `, нових ${comments.freshTotal}` : ''}`}
                    aria-pressed={commenting}
                    onClick={() => toggleComments(!commenting)}
                  >
                    <MessageIcon aria-hidden />
                    {comments.openTotal > 0 && (
                    <ToolBadge $fresh={comments.freshTotal > 0} aria-hidden>
                      {comments.openTotal}
                    </ToolBadge>
                  )}
                  </ToolButton>
                </>
              )}
              {(flow.task || flow.figma) && (
                <ToolPocket>
                  {flow.task && (
                    <ToolLink href={jiraUrl(flow.task.key)} target="_blank" rel="noreferrer">
                      Jira
                      <ExternalLinkIcon aria-hidden />
                    </ToolLink>
                  )}
                  {flow.figma && (
                    <ToolLink href={flow.figma} target="_blank" rel="noreferrer">
                      Figma
                      <ExternalLinkIcon aria-hidden />
                    </ToolLink>
                  )}
                </ToolPocket>
              )}
            </Toolbox>
          </Dock>
        </Stage>

      </Main>
    </StudioRoot>
  );
}
