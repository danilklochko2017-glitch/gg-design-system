'use client';

import { Badge, Icons, SearchInput } from '@gg/ui';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import styled from 'styled-components';
import { flows, jiraUrl, taskStatusLabel, type Flow, type TaskStatus } from '@/core/flows';

const { ChevronRightIcon, ExternalLinkIcon } = Icons;

// Індекс прототипів Core — два простори: «Задачі» (флоу задач Jira за станом) і «Прототипи продукту» (флоу розділів —
// еталон продукту). Вкладка — у адресі (?tab=tasks | product), щоб студія вела назад у свій простір.
// Рядок відкриває флоу в студії; при пошуку під рядком — кроки, що збіглися, одразу посиланнями.

type Space = 'tasks' | 'product';

const statusOrder: TaskStatus[] = ['in-progress', 'review', 'done'];

const Page = styled.main`
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Шапка: назва, пошук і великі перемикачі просторів. */
const Head = styled.header`
  padding: ${({ theme }) => `calc(${theme.size['40']} + ${theme.size['8']}) ${theme.size['24']} ${theme.size['32']}`};
  background: ${({ theme }) => theme.bg.surface['raised-1']};
  box-shadow: inset 0 -1px 0 ${({ theme }) => theme.border.usual['w-base']};
`;

/** Простори — дві великі картки-вкладки: назва, що всередині, і кількість флоу. */
const Spaces = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(calc(${({ theme }) => theme.size['40']} * 7), 1fr));
  gap: ${({ theme }) => theme.size['12']};
`;

const SpaceTab = styled.button<{ $active: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']} ${({ theme }) => theme.size['16']};
  padding: ${({ theme }) => `${theme.size['20']} ${theme.size['24']}`};
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.l};
  background: ${({ theme, $active }) => ($active ? theme.bg.action['o-active'] : theme.bg.surface['raised-2'])};
  box-shadow: inset 0 0 0 ${({ $active }) => ($active ? '2px' : '1px')} ${({ theme, $active }) => ($active ? theme.border.usual.brand : theme.border.usual['w-base'])};
  color: ${({ theme }) => theme.content.usual.accent};
  text-align: left;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: ${({ theme, $active }) => ($active ? theme.bg.action['o-active'] : theme.bg.action['w-active'])};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  strong {
    font: ${({ theme }) => theme.typography.headline.h3};
  }

  span {
    grid-column: 1;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['m-14-base']};
  }

  b {
    grid-row: 1 / span 2;
    grid-column: 2;
    color: ${({ theme, $active }) => ($active ? theme.content.usual.brand : theme.content.usual.regular)};
    font: ${({ theme }) => theme.typography.headline.h2};
  }
`;

/** Колонка по центру — однакова для шапки й списку. */
const Column = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['24']};
  max-width: calc(${({ theme }) => theme.size['40']} * 26);
  margin: 0 auto;
`;

const HeadRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => `${theme.size['16']} ${theme.size['32']}`};
`;

const Heading = styled.h1`
  display: grid;
  flex: 1 1 calc(${({ theme }) => theme.size['40']} * 6);
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
  margin: 0;
  font: ${({ theme }) => theme.typography.headline.h1};

  small {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['l-16-base']};
  }
`;

const Search = styled.div`
  flex: 0 1 calc(${({ theme }) => theme.size['40']} * 9);
`;

const Content = styled.div`
  padding: ${({ theme }) => `${theme.size['32']} ${theme.size['24']}`};

  & > div {
    gap: ${({ theme }) => theme.size['32']};
  }
`;

/** Підказка, що в сусідньому просторі теж є збіги. */
const Elsewhere = styled.button`
  justify-self: start;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
  }
`;

const Group = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.size['12']};

  h2 {
    display: flex;
    align-items: baseline;
    gap: ${({ theme }) => theme.size['8']};
    margin: 0;
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }

  h2 small {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }
`;

/** Рядки групи через 2px, спільне заокруглення. */
const List = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.size['2']};
  margin: 0;
  padding: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  list-style: none;
`;

/** Рядок флоу: уся площа — посилання на флоу (розтягнуте посилання назви), Jira / Figma — поверх нього. */
const Row = styled.li`
  position: relative;
  display: grid;
  /* Колонки платформ і посилань — однакової ширини в усіх рядках, щоб стояли рівно. */
  grid-template-columns: minmax(0, 1fr) calc(${({ theme }) => theme.size['40']} * 5) calc(${({ theme }) => theme.size['40']} * 3) auto;
  align-items: center;
  gap: ${({ theme }) => theme.size['24']};
  padding: ${({ theme }) => `${theme.size['16']} ${theme.size['16']} ${theme.size['16']} ${theme.size['20']}`};
  background: ${({ theme }) => theme.bg.surface.base};

  transition: background 0.15s, box-shadow 0.15s;

  &:hover {
    background: ${({ theme }) => theme.bg.surface['raised-2']};
    box-shadow: inset 3px 0 0 ${({ theme }) => theme.border.usual.brand};
  }

  &:hover > svg {
    color: ${({ theme }) => theme.content.usual.brand};
  }

  &:focus-within {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  & > svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
    color: ${({ theme }) => theme.content.usual.regular};
  }

  @media (max-width: 47.99em) {
    grid-template-columns: minmax(0, 1fr) auto;

    & > [data-meta],
    & > [data-links] {
      grid-column: 1;
    }
  }
`;

const RowMain = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
`;

const Key = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const FlowTitle = styled(Link)`
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  text-decoration: none;

  &:focus-visible {
    outline: none;
  }

  /* Розтягнуте посилання — клік по всьому рядку. */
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
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
`;

const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  white-space: nowrap;
`;

const Links = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.size['4']};
`;

const OutLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['8']}`};
  border-radius: ${({ theme }) => theme.rounded.s};
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.bg.surface['raised-2']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
  }

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Кроки, що збіглися з пошуком, — посиланнями просто на крок. */
const Matches = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => `${theme.size['4']} ${theme.size['12']}`};
  margin-top: ${({ theme }) => theme.size['4']};

  a {
    color: ${({ theme }) => theme.content.usual.brand};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }
`;

const Empty = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const plural = (n: number, one: string, few: string, many: string) => {
  const d = n % 10;
  const h = n % 100;
  return `${n} ${d === 1 && h !== 11 ? one : d >= 2 && d <= 4 && (h < 12 || h > 14) ? few : many}`;
};

/** Платформи флоу: веб — кроки без platform чи web, застосунок — platform: 'app'. */
const platforms = (f: Flow) => [...(f.steps.some((s) => s.platform !== 'app') ? ['Веб'] : []), ...(f.steps.some((s) => s.platform === 'app') ? ['Застосунок'] : [])];

const includes = (text: string | undefined, q: string) => Boolean(text?.toLowerCase().includes(q));

const matches = (f: Flow, q: string) =>
  !q || [f.title, f.description, f.task?.key, f.group].some((t) => includes(t, q)) || f.steps.some((s) => includes(s.label, q) || includes(s.section, q));

const spaceOf = (f: Flow): Space => (f.task ? 'tasks' : 'product');

const spaceLabel: Record<Space, string> = { tasks: 'Задачі', product: 'Прототипи продукту' };

const spaceHint: Record<Space, string> = { tasks: "Флоу задач Jira — у роботі, на рев'ю й готові", product: 'Еталонні флоу продукту за розділами' };

function FlowRow({ flow, query }: { flow: Flow; query: string }) {
  const steps = query ? flow.steps.filter((s) => includes(s.label, query) || includes(s.section, query)) : [];
  return (
    <Row>
      <RowMain>
        {/* Стан задачі — у назві групи, тож у рядку лише ключ. */}
        {flow.task && <Key>{flow.task.key}</Key>}
        <FlowTitle href={`/core/${flow.slug}`}>{flow.title}</FlowTitle>
        <Description>{flow.description}</Description>
        {steps.length > 0 && (
          <Matches>
            {steps.map((s) => (
              <Link key={s.id} href={`/core/${flow.slug}?step=${s.id}`}>
                {flow.steps.indexOf(s) + 1}. {s.section ? `${s.section} · ` : ''}
                {s.label}
              </Link>
            ))}
          </Matches>
        )}
      </RowMain>
      <Meta data-meta>
        {platforms(flow).map((p) => (
          <Badge key={p} size="sm" variant="neutral" lowContrast>
            {p}
          </Badge>
        ))}
        <span>{plural(flow.steps.length, 'крок', 'кроки', 'кроків')}</span>
      </Meta>
      <Links data-links>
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
      </Links>
      <ChevronRightIcon aria-hidden />
    </Row>
  );
}

/** Групи простору: задачі — за станом (у роботі → на рев'ю → готово), прототипи продукту — за розділами. */
function groupsOf(space: Space, list: Flow[]): { title: string; flows: Flow[] }[] {
  if (space === 'tasks') return statusOrder.map((s) => ({ title: taskStatusLabel[s], flows: list.filter((f) => f.task?.status === s) })).filter((g) => g.flows.length);
  return [...new Set(list.map((f) => f.group))].map((g) => ({ title: g, flows: list.filter((f) => f.group === g) }));
}

function Index() {
  const params = useSearchParams();
  const [space, setSpace] = useState<Space>(params.get('tab') === 'product' ? 'product' : 'tasks');
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const other: Space = space === 'tasks' ? 'product' : 'tasks';
  const inSpace = (s: Space) => flows.filter((f) => spaceOf(f) === s);
  const shown = inSpace(space).filter((f) => matches(f, query));
  const elsewhere = query ? inSpace(other).filter((f) => matches(f, query)).length : 0;

  const switchSpace = (value: string) => {
    setSpace(value as Space);
    window.history.replaceState(null, '', `?tab=${value}`);
  };

  return (
    <Page>
      <Head>
        <Column>
          <HeadRow>
            <Heading>
              Core Team Designs
              <small>Прототипи продуктової команди</small>
            </Heading>
            <Search>
              <SearchInput placeholder="Пошук флоу, задачі чи кроку" aria-label="Пошук флоу, задачі чи кроку" value={search} onChange={(e) => setSearch(e.target.value)} />
            </Search>
          </HeadRow>
          <Spaces role="tablist" aria-label="Простір">
            {(['tasks', 'product'] as Space[]).map((sp) => (
              <SpaceTab key={sp} type="button" role="tab" aria-selected={sp === space} $active={sp === space} onClick={() => switchSpace(sp)}>
                <strong>{spaceLabel[sp]}</strong>
                <span>{spaceHint[sp]}</span>
                <b>{inSpace(sp).length}</b>
              </SpaceTab>
            ))}
          </Spaces>
        </Column>
      </Head>
      <Content>
        <Column>
          {shown.length === 0 && <Empty>{query ? 'Тут нічого не знайдено.' : 'Поки порожньо.'}</Empty>}
          {elsewhere > 0 && (
            <Elsewhere type="button" onClick={() => switchSpace(other)}>
              Ще {plural(elsewhere, 'збіг', 'збіги', 'збігів')} у «{spaceLabel[other]}» →
            </Elsewhere>
          )}
          {groupsOf(space, shown).map((group) => (
            <Group key={group.title} aria-labelledby={`group-${group.title}`}>
              <h2 id={`group-${group.title}`}>
                {group.title}
                <small>{group.flows.length}</small>
              </h2>
              <List>
                {group.flows.map((f) => (
                  <FlowRow key={f.slug} flow={f} query={query} />
                ))}
              </List>
            </Group>
          ))}
        </Column>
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
