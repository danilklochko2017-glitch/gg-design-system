'use client';

import { ContextMenu, Icons } from '@gg/ui';
import Link from 'next/link';
import { Suspense, useEffect, useState, type DragEvent, type KeyboardEvent } from 'react';
import styled, { createGlobalStyle } from 'styled-components';
import { cardShadow, Count, dotColor, Dot, focus, geist, geistMono, LOGO_SRC, NewDot, OutLink, statusColor, Tab, TabsList, ui } from './chrome';
import { countComments, seenAt } from '@/core/comments/seen';
import type { ProtoComment } from '@/core/comments/types';
import { flows, jiraUrl, taskStatusLabel, type Flow, type TaskStatus } from '@/core/flows';
import { useTaskStatuses } from '@/core/taskStatus/useTaskStatuses';

const { ArrowMiniRightIcon, ExternalLinkIcon, MessageIcon, MoreHorizontalIcon, SearchIcon } = Icons;

// Індекс прототипів Core — дві вкладки: «Задачі» (канбан флоу задач Jira за станом) і «Прототипи продукту» (флоу розділів —
// еталон продукту). Відкривається завжди на задачах.
// Задачу перетягують між колонками (з клавіатури — меню ⋯ на картці); стан зберігається для всіх (/api/task-status).
// Картка й рядок відкривають флоу в студії; при пошуку під ними — кроки, що збіглися, одразу посиланнями.
//
// Оформлення — оточення за DESIGN.md дизайнера (shadcn/ui) у темному режимі: ахроматичні поверхні, тонкі контури,
// «пігулки» 18 для кнопок, полів і бейджів, 24 — для карток. Акцент — помаранчевий GGBET (токен бренду); семантичні кольори —
// лише для платформ і станів колонок (токени маркерів).
// Це не дизайн-система продукту: нейтральні відтінки нижче — палітра оточення, зібрана в одному місці.

type Space = 'tasks' | 'product';

const statusOrder: TaskStatus[] = ['in-progress', 'review', 'paused', 'done'];

/** Місце під смугу прокрутки — завжди, щоб вміст не смикався, коли довга вкладка її вмикає. */
const StableScroll = createGlobalStyle`
  html {
    scrollbar-gutter: stable;
  }
`;

const Page = styled.main`
  min-height: 100vh;
  background: ${ui.background};
  color: ${ui.foreground};
  font: 400 14px / 1.43 ${geist};
  font-feature-settings: 'ss01' on, 'cv11' on;
`;

const Column = styled.div`
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 24px;
`;

/** Шапка: назва й опис ліворуч, пошук праворуч; під ними — вкладки-пігулки. */
const Head = styled(Column)`
  display: grid;
  gap: 24px;
  padding-top: 48px;
  padding-bottom: 32px;
`;

/** Вкладки ліворуч, пошук праворуч — в одному рядку. */
const HeadRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
`;

const Heading = styled.div`
  display: grid;
  gap: 8px;

  h1 {
    margin: 0;
    font: 600 48px / 1.1 ${geist};
    letter-spacing: -0.05em;
  }

  p {
    margin: 0;
    color: ${ui.mutedForeground};
    font: 400 16px / 1.5 ${geist};
  }
`;

/** Лого GGBET над назвою (див. LOGO_SRC у chrome.tsx). */
const Logo = styled.img`
  display: block;
  width: 82px;
  height: 32px;
  margin-bottom: 8px;
`;

/** Пошук: сіра пігулка завширшки з колонку канбану (4 колонки з проміжками 16, не вужча за 280); у фокусі — тонке помаранчеве кільце. */
const SearchBox = styled.label`
  display: flex;
  flex: 0 0 max(280px, calc((100% - 48px) / 4));
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 14px;
  border-radius: 18px;
  background: ${ui.muted};
  box-shadow: inset 0 0 0 1px transparent;
  color: ${ui.mutedForeground};
  transition: box-shadow 0.15s;

  &:focus-within {
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual.brand};
  }

  svg {
    flex: none;
    width: 16px;
    height: 16px;
  }

  input {
    flex: 1;
    min-width: 0;
    border: 0;
    outline: 0;
    background: none;
    color: ${ui.foreground};
    font: 400 14px / 1.43 ${geist};
  }

  input::placeholder {
    color: ${ui.mutedForeground};
  }

`;

const Content = styled(Column)`
  display: grid;
  gap: 48px;
  padding-bottom: 80px;
`;

const Note = styled.p`
  margin: 0;
  color: ${ui.mutedForeground};
`;

/** Підказка, що в сусідньому просторі теж є збіги. */
const Elsewhere = styled.button`
  justify-self: start;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.content.usual.brand};
  font: 500 14px / 1.43 ${geist};
  cursor: pointer;

  ${focus};
`;

/* ——— Спільне для карток і рядків ——— */

/** Посилання на флоу на всю площу картки чи рядка (розтягнуте посилання назви). */
const FlowTitle = styled(Link)`
  color: ${ui.foreground};
  font: 600 16px / 1.4 ${geist};
  letter-spacing: -0.01em;
  text-decoration: none;

  &:focus-visible {
    outline: none;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
  }
`;

const Description = styled.p`
  display: -webkit-box;
  overflow: hidden;
  margin: 0;
  color: ${ui.mutedForeground};
  font: 400 14px / 1.43 ${geist};
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

/** Ключ задачі — моноширинним, як технічний ідентифікатор. */
const Key = styled.span`
  color: ${ui.mutedForeground};
  font: 400 12px / 1.33 ${geistMono};
`;

/** Бейдж soft — пігулка без контуру: сіра, а для платформи — підкладка її кольору (веб — info, застосунок — success). */
const Tag = styled.span<{ $platform?: 'web' | 'app' }>`
  padding: 2px 8px;
  border-radius: 18px;
  background: ${({ theme, $platform }) => ($platform ? theme.bg.marker.feedback[$platform === 'app' ? 'success-subtle' : 'info-subtle'] : ui.muted)};
  color: ${({ theme, $platform }) => ($platform ? theme.bg.marker.feedback[$platform === 'app' ? 'success' : 'info'] : ui.foreground)};
  font: 500 12px / 1.33 ${geist};
  white-space: nowrap;
`;

/** Кроки, що збіглися з пошуком, — посиланнями просто на крок. */
const Matches = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;

  a {
    color: ${({ theme }) => theme.content.usual.brand};
    font: 400 13px / 1.43 ${geist};
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
`;

const plural = (n: number, one: string, few: string, many: string) => {
  const d = n % 10;
  const h = n % 100;
  return `${n} ${d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many}`;
};

/** Платформи флоу: веб — кроки без platform чи web, застосунок — platform: 'app'. */
const platforms = (f: Flow) => [...(f.steps.some((s) => s.platform !== 'app') ? ['Веб'] : []), ...(f.steps.some((s) => s.platform === 'app') ? ['Застосунок'] : [])];

const includes = (value: string | undefined, q: string) => Boolean(value?.toLowerCase().includes(q));

const matches = (f: Flow, q: string) =>
  !q || [f.title, f.description, f.task?.key, f.group].some((t) => includes(t, q)) || f.steps.some((s) => includes(s.label, q) || includes(s.section, q));

const spaceOf = (f: Flow): Space => (f.task ? 'tasks' : 'product');

const spaceLabel: Record<Space, string> = { tasks: 'Задачі', product: 'Прототипи продукту' };

function StepMatches({ flow, query }: { flow: Flow; query: string }) {
  const steps = query ? flow.steps.filter((s) => includes(s.label, query) || includes(s.section, query)) : [];
  if (!steps.length) return null;
  return (
    <Matches>
      {steps.map((s) => (
        <Link key={s.id} href={`/core/${flow.slug}?step=${s.id}`} draggable={false}>
          {flow.steps.indexOf(s) + 1}. {s.section ? `${s.section} · ` : ''}
          {s.label}
        </Link>
      ))}
    </Matches>
  );
}

/** Коментарі задач для картки: відкриті й нові для глядача (див. comments/seen.ts). Окремий запит на флоу, як у студії. */
interface CommentTally {
  open: number;
  fresh: number;
}

function useCommentCounts(list: Flow[]) {
  const [counts, setCounts] = useState<Record<string, CommentTally>>({});
  const slugs = list.map((f) => f.slug).join(',');
  useEffect(() => {
    let alive = true;
    for (const slug of slugs.split(',').filter(Boolean)) {
      fetch(`/api/comments?flow=${encodeURIComponent(slug)}`, { cache: 'no-store' })
        .then((res) => (res.ok ? (res.json() as Promise<ProtoComment[]>) : null))
        .then((items) => {
          if (!alive || !items) return;
          const { openTotal, freshTotal } = countComments(items, seenAt(slug));
          setCounts((c) => ({ ...c, [slug]: { open: openTotal, fresh: freshTotal } }));
        })
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [slugs]);
  return counts;
}

/* ——— Канбан ——— */

const Board = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(280px, 1fr);
  gap: 16px;
  /* Колонки однакової висоти — кинути картку можна будь-де по колонці. */
  align-items: stretch;
  overflow-x: auto;
  padding-bottom: 8px;
`;

/** Колонка стану — картка 24 з тонким контуром; над нею картка, що перетягується, — помаранчеве кільце. */
const BoardColumn = styled.section<{ $over: boolean; $status: TaskStatus }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 12px;
  min-height: 360px;
  padding: 12px;
  border-radius: 24px;
  /* Ледь помітне світіння кольору стану згори колонки — підказка, де який стан, без кольорової заливки. */
  background:
    /* Вертикальний градієнт із плавним згасанням (без межі овалу): колір угорі тане до ~45% висоти. */
    linear-gradient(
      180deg,
      color-mix(in srgb, ${({ theme, $status }) => theme.bg.marker.feedback[`${dotColor[$status]}-subtle`]} 70%, transparent) 0%,
      color-mix(in srgb, ${({ theme, $status }) => theme.bg.marker.feedback[`${dotColor[$status]}-subtle`]} 35%, transparent) 15%,
      color-mix(in srgb, ${({ theme, $status }) => theme.bg.marker.feedback[`${dotColor[$status]}-subtle`]} 12%, transparent) 30%,
      transparent 45%
    ),
    ${ui.card};
  /* Колонка, над якою тримають картку, — контур кольору її стану (як крапка в заголовку). */
  box-shadow: inset 0 0 0 ${({ $over }) => ($over ? '2px' : '1px')} ${({ theme, $over, $status }) => ($over ? statusColor(theme, $status) : ui.border)};
  transition: box-shadow 0.15s;
`;

const ColumnHead = styled.h2`
  display: flex;
  align-items: center;
  gap: 8px;
  gap: 8px;
  margin: 0;
  padding: 8px 8px 4px;
  font: 600 14px / 1.43 ${geist};

  small {
    margin-left: auto;
    color: ${ui.mutedForeground};
    font: 500 12px / 1.33 ${geist};
  }
`;

const Cards = styled.ul`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

/** Картка задачі: бейджі, ключ і назва, опис, низ із посиланнями й коментарями. */
const Card = styled.li<{ $dragging: boolean }>`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 8px;
  padding: 16px;
  border-radius: 18px;
  background: ${ui.background};
  box-shadow: inset 0 0 0 1px ${ui.border}, ${cardShadow};
  opacity: ${({ $dragging }) => ($dragging ? 0.4 : 1)};
  /* Наведення — рука з пальцем (картка відкриває флоу); «хапання» — лише коли картку затиснули, щоб перетягнути. */
  cursor: pointer;
  transition: box-shadow 0.15s;

  &:hover {
    box-shadow: inset 0 0 0 1px ${ui.borderStrong}, ${cardShadow};
  }

  &:active {
    cursor: grabbing;
  }

  &:has(:focus-visible) {
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.border.usual.brand}, ${cardShadow};
  }

  ${FlowTitle} {
    cursor: inherit;
  }
`;

const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`;

/** Низ картки: посилання ліворуч, коментарі й меню праворуч — над розтягнутим посиланням. */
const CardFoot = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  color: ${ui.mutedForeground};
  font: 500 13px / 1 ${geist};
`;

/** Коментарі на картці: кількість відкритих; є нові — помаранчева крапка й помаранчеве число. */
const Comments = styled.span<{ $fresh: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
  color: ${({ theme, $fresh }) => ($fresh ? theme.content.usual.brand : 'inherit')};
  pointer-events: none;

  svg {
    width: 16px;
    height: 16px;
  }
`;

/** Кнопка меню ⋯ — ghost-пігулка. */
const MenuButton = styled.button`
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 14px;
  background: none;
  color: ${ui.mutedForeground};
  cursor: pointer;
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: ${ui.muted};
    color: ${ui.foreground};
  }

  ${focus};

  svg {
    width: 18px;
    height: 18px;
  }
`;

interface TaskCardProps {
  flow: Flow;
  query: string;
  status: TaskStatus;
  comments: CommentTally;
  dragging: boolean;
  onMove: (status: TaskStatus) => void;
  onDrag: (slug: string | null) => void;
}

function TaskCard({ flow, query, status, comments, dragging, onMove, onDrag }: TaskCardProps) {
  const key = flow.task!.key;
  const start = (e: DragEvent) => {
    e.dataTransfer.setData('text/plain', flow.slug);
    e.dataTransfer.effectAllowed = 'move';
    onDrag(flow.slug);
  };
  return (
    <Card draggable $dragging={dragging} onDragStart={start} onDragEnd={() => onDrag(null)}>
      <Tags>
        {platforms(flow).map((p) => (
          <Tag key={p} $platform={p === 'Застосунок' ? 'app' : 'web'}>
            {p}
          </Tag>
        ))}
        <Tag>{plural(flow.steps.length, 'крок', 'кроки', 'кроків')}</Tag>
      </Tags>
      <Key>{key}</Key>
      <FlowTitle href={`/core/${flow.slug}`} draggable={false}>
        {flow.title}
      </FlowTitle>
      <Description>{flow.description}</Description>
      <StepMatches flow={flow} query={query} />
      <CardFoot>
        <OutLink href={jiraUrl(key)} target="_blank" rel="noreferrer" draggable={false}>
          Jira
          <ExternalLinkIcon aria-hidden />
        </OutLink>
        {flow.figma && (
          <OutLink href={flow.figma} target="_blank" rel="noreferrer" draggable={false}>
            Figma
            <ExternalLinkIcon aria-hidden />
          </OutLink>
        )}
        <Comments $fresh={comments.fresh > 0} aria-label={`Відкритих коментарів: ${comments.open}${comments.fresh ? `, нових ${comments.fresh}` : ''}`}>
          {comments.fresh > 0 && <NewDot aria-hidden />}
          <MessageIcon aria-hidden />
          {comments.open}
        </Comments>
        {/* Меню — для клавіатури й скринрідера: перетягування мишею їм недоступне. */}
        <ContextMenu
          aria-label={`Перемістити ${key}`}
          placement="bottom-end"
          items={statusOrder.map((s) => ({ label: taskStatusLabel[s], selected: s === status, disabled: s === status, onSelect: () => onMove(s) }))}
        >
          <MenuButton type="button" aria-label={`Перемістити ${key}`}>
            <MoreHorizontalIcon aria-hidden />
          </MenuButton>
        </ContextMenu>
      </CardFoot>
    </Card>
  );
}

interface TaskBoardProps {
  list: Flow[];
  query: string;
  comments: Record<string, CommentTally>;
  statusOf: (f: Flow) => TaskStatus | undefined;
  onMove: (flow: Flow, status: TaskStatus) => void;
  /** Стани вже прочитані з сервера — до цього колонки порожні, щоб картки не перескакували. */
  ready: boolean;
}

function TaskBoard({ list, query, comments, statusOf, onMove, ready }: TaskBoardProps) {
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState<TaskStatus | null>(null);

  const drop = (status: TaskStatus) => (e: DragEvent) => {
    e.preventDefault();
    const flow = list.find((f) => f.slug === e.dataTransfer.getData('text/plain'));
    if (flow && statusOf(flow) !== status) onMove(flow, status);
    setOver(null);
    setDragged(null);
  };

  return (
    <Board>
      {statusOrder.map((status) => {
        const cards = ready ? list.filter((f) => statusOf(f) === status) : [];
        return (
          <BoardColumn
            key={status}
            aria-labelledby={`col-${status}`}
            $over={over === status}
            $status={status}
            onDragOver={(e) => {
              if (!dragged) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              if (over !== status) setOver(status);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(null);
            }}
            onDrop={drop(status)}
          >
            <ColumnHead id={`col-${status}`}>
              <Dot $status={status} aria-hidden />
              {taskStatusLabel[status]}
              {/* Поки стани не прочитані — без числа, щоб не показувати «0 задач» і не стрибати. */}
              <small>{ready ? plural(cards.length, 'задача', 'задачі', 'задач') : ' '}</small>
            </ColumnHead>
            <Cards>
              {cards.map((f) => (
                <TaskCard
                  key={f.slug}
                  flow={f}
                  query={query}
                  status={status}
                  comments={comments[f.slug] ?? { open: 0, fresh: 0 }}
                  dragging={dragged === f.slug}
                  onMove={(s) => onMove(f, s)}
                  onDrag={setDragged}
                />
              ))}
            </Cards>
          </BoardColumn>
        );
      })}
    </Board>
  );
}

/* ——— Прототипи продукту: розділи рядками ——— */

const Group = styled.section`
  display: grid;
  gap: 12px;

  h2 {
    display: flex;
    align-items: center;
    gap: 10px;
    margin: 0;
    font: 600 24px / 1.33 ${geist};
    letter-spacing: -0.025em;
  }
`;

/** Рядки розділу — одна картка 24 з контуром, рядки розділені лінією. */
const List = styled.ul`
  display: grid;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border-radius: 24px;
  background: ${ui.card};
  box-shadow: inset 0 0 0 1px ${ui.border}, ${cardShadow};
  list-style: none;
`;

const Row = styled.li`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 220px 120px 20px;
  align-items: center;
  gap: 24px;
  padding: 16px 20px;
  transition: background 0.15s;

  & + & {
    box-shadow: inset 0 1px 0 ${ui.border};
  }

  &:hover {
    background: ${ui.muted};
  }

  &:hover > svg {
    color: ${ui.foreground};
  }

  &:focus-within {
    outline: 2px solid ${({ theme }) => theme.content.usual.brand};
    outline-offset: -2px;
  }

  & > svg {
    width: 20px;
    height: 20px;
    color: ${ui.mutedForeground};
    transition: color 0.15s;
  }

  ${FlowTitle} {
    font-size: 14px;
  }

  @media (max-width: 47.99em) {
    grid-template-columns: minmax(0, 1fr) 20px;

    & > [data-meta],
    & > [data-links] {
      grid-column: 1;
    }
  }
`;

const RowMain = styled.div`
  display: grid;
  gap: 2px;
  min-width: 0;
`;

const Links = styled.div`
  display: flex;
  justify-content: flex-end;
`;

function FlowRow({ flow, query }: { flow: Flow; query: string }) {
  return (
    <Row>
      <RowMain>
        <FlowTitle href={`/core/${flow.slug}`}>{flow.title}</FlowTitle>
        <Description>{flow.description}</Description>
        <StepMatches flow={flow} query={query} />
      </RowMain>
      <Tags data-meta>
        {platforms(flow).map((p) => (
          <Tag key={p} $platform={p === 'Застосунок' ? 'app' : 'web'}>
            {p}
          </Tag>
        ))}
        <Tag>{plural(flow.steps.length, 'крок', 'кроки', 'кроків')}</Tag>
      </Tags>
      <Links data-links>
        {flow.figma && (
          <OutLink href={flow.figma} target="_blank" rel="noreferrer">
            Figma
            <ExternalLinkIcon aria-hidden />
          </OutLink>
        )}
      </Links>
      <ArrowMiniRightIcon aria-hidden />
    </Row>
  );
}

/** Групи прототипів продукту — за розділами. */
function groupsOf(list: Flow[]): { title: string; flows: Flow[] }[] {
  return [...new Set(list.map((f) => f.group))].map((g) => ({ title: g, flows: list.filter((f) => f.group === g) }));
}

const headCopy: Record<Space, string> = {
  tasks: "Флоу задач Jira. Перетягніть картку, щоб змінити стан: у роботі, на рев'ю, на паузі чи готово.",
  product: 'Еталонні флоу продукту за розділами: як кожен екран працює зараз.',
};

function Index() {
  // Індекс завжди відкривається на задачах — зокрема й при поверненні зі студії.
  const [space, setSpace] = useState<Space>('tasks');
  const [search, setSearch] = useState('');
  const { statusOf, move, ready } = useTaskStatuses();
  const query = search.trim().toLowerCase();
  const other: Space = space === 'tasks' ? 'product' : 'tasks';
  const inSpace = (s: Space) => flows.filter((f) => spaceOf(f) === s);
  const comments = useCommentCounts(inSpace('tasks'));
  const shown = inSpace(space).filter((f) => matches(f, query));
  const elsewhere = query ? inSpace(other).filter((f) => matches(f, query)).length : 0;

  // Стрілки ліво / право перемикають простори й переводять на них фокус (WAI-ARIA tabs).
  const onTabsKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    setSpace(other);
    e.currentTarget.querySelector<HTMLElement>(`[data-space="${other}"]`)?.focus();
  };

  return (
    <Page>
      <StableScroll />
      <Head as="header">
        <Heading>
          <Logo src={LOGO_SRC} alt="GGBET" />
          <h1>Core Team Designs</h1>
          <p>{headCopy[space]}</p>
        </Heading>
        <HeadRow>
          <TabsList role="tablist" aria-label="Простір" onKeyDown={onTabsKey}>
            {(['tasks', 'product'] as Space[]).map((sp) => (
              <Tab
                key={sp}
                type="button"
                role="tab"
                data-space={sp}
                aria-selected={sp === space}
                tabIndex={sp === space ? 0 : -1}
                $active={sp === space}
                onClick={() => setSpace(sp)}
              >
                {spaceLabel[sp]}
                <Count $active={sp === space}>{inSpace(sp).length}</Count>
              </Tab>
            ))}
          </TabsList>
          <SearchBox>
            <SearchIcon aria-hidden />
            <input type="search" placeholder="Пошук флоу, задачі чи кроку" aria-label="Пошук флоу, задачі чи кроку" value={search} onChange={(e) => setSearch(e.target.value)} />
          </SearchBox>
        </HeadRow>
      </Head>

      <Content>
        {shown.length === 0 && space === 'product' && <Note>{query ? 'Тут нічого не знайдено.' : 'Поки порожньо.'}</Note>}
        {elsewhere > 0 && (
          <Elsewhere type="button" onClick={() => setSpace(other)}>
            Ще {plural(elsewhere, 'збіг', 'збіги', 'збігів')} у «{spaceLabel[other]}» →
          </Elsewhere>
        )}
        {space === 'tasks' && <TaskBoard list={shown} query={query} comments={comments} statusOf={statusOf} onMove={move} ready={ready} />}
        {space === 'product' &&
          groupsOf(shown).map((group) => (
            <Group key={group.title} aria-labelledby={`group-${group.title}`}>
              <h2 id={`group-${group.title}`}>
                {group.title}
              </h2>
              <List>
                {group.flows.map((f) => (
                  <FlowRow key={f.slug} flow={f} query={query} />
                ))}
              </List>
            </Group>
          ))}
      </Content>
    </Page>
  );
}

export default function CoreIndex() {
  return (
    <Suspense>
      <Index />
    </Suspense>
  );
}
