'use client';

import { Badge, Button, Icons, PageHeader, SectionHeader, type BadgeVariant } from '@gg/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { stepSections } from '@/core/flow';
import { flows, jiraUrl, taskStatusLabel, type TaskStatus } from '@/core/flows';

/** Стан задачі — семантичний колір бейджа: у роботі — warning, на рев'ю — info, готово — success. */
const statusBadge: Record<TaskStatus, BadgeVariant> = { 'in-progress': 'warning', review: 'info', done: 'success' };

/** Ключ задачі й стан над назвою картки. */
const TaskMeta = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

/** Екран продукту над його кроками у флоу задачі. */
const SectionName = styled.p`
  margin: 0 0 ${({ theme }) => theme.size['4']};
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const Links = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['12']};
`;

// Індекс прототипів Core: флоу за групами — опис, кроки (можна відкрити будь-який) і «Почати флоу».

const Main = styled.main`
  display: grid;
  gap: ${({ theme }) => theme.size['32']};
  max-width: calc(${({ theme }) => theme.size['40']} * 24);
  margin: 0 auto;
  padding: ${({ theme }) => theme.size['32']} ${({ theme }) => theme.size['16']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(calc(${({ theme }) => theme.size['40']} * 9), 1fr));
  gap: ${({ theme }) => theme.size['16']};
`;

const Card = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};
`;

const Title = styled.h3`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

const Text = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Steps = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.size['4']};
  margin: 0;
  padding-left: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  a {
    color: inherit;
    text-decoration: none;
  }

  a:hover {
    color: ${({ theme }) => theme.content.usual.brand};
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
  margin-top: auto;

  a {
    color: ${({ theme }) => theme.content.usual.brand};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    text-decoration: none;
  }
`;

export default function CoreIndex() {
  const router = useRouter();
  const groups = [...new Set(flows.map((f) => f.group))];
  return (
    <Main>
      <PageHeader title="Прототипи Core" layout="desktop" />
      <Text>
        Кожен флоу клікабельний: кнопки на екрані ведуть на наступний крок, поля перевіряються, як у продукті. Панель унизу показує поточний крок,
        перемикає кроки й починає флоу спочатку; ☰ відкриває всі флоу. Екрани продукту — англійською, як у продукті.
      </Text>
      {groups.map((group) => (
        <section key={group} style={{ display: 'grid', gap: 'var(--size-12)' }}>
          <SectionHeader title={group} />
          <Grid>
            {flows
              .filter((f) => f.group === group)
              .map((f) => (
                <Card key={f.slug}>
                  {f.task && (
                    <TaskMeta>
                      <span>{f.task.key}</span>
                      <Badge size="xxs" variant={statusBadge[f.task.status]}>
                        {taskStatusLabel[f.task.status]}
                      </Badge>
                    </TaskMeta>
                  )}
                  <Title>{f.title}</Title>
                  <Text>{f.description}</Text>
                  {/* Кроки за екранами продукту (section), нумерація наскрізна. */}
                  {stepSections(f.steps).map((g) => (
                    <div key={g.start}>
                      {g.section && <SectionName>{g.section}</SectionName>}
                      <Steps start={g.start}>
                        {g.steps.map((s) => (
                          <li key={s.id}>
                            <Link href={`/core/${f.slug}?step=${s.id}`}>{s.label}</Link>
                          </li>
                        ))}
                      </Steps>
                    </div>
                  ))}
                  <Actions>
                    <Button variant="primary" size="md" trailingIcon={<Icons.ChevronRightIcon />} onClick={() => router.push(`/core/${f.slug}`)}>
                      Почати флоу
                    </Button>
                    <Links>
                      {f.task && (
                        <a href={jiraUrl(f.task.key)} target="_blank" rel="noreferrer">
                          Jira ↗
                        </a>
                      )}
                      {f.figma && (
                        <a href={f.figma} target="_blank" rel="noreferrer">
                          Figma ↗
                        </a>
                      )}
                    </Links>
                  </Actions>
                </Card>
              ))}
          </Grid>
        </section>
      ))}
    </Main>
  );
}
