'use client';

import { Button, Icons, PageHeader, SectionHeader } from '@gg/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styled from 'styled-components';
import { flows } from '@/core/flows';

// Індекс прототипів Core: флоу за групами — опис, кроки (можна відкрити будь-який) і «Start flow».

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
      <PageHeader title="Core — prototypes" layout="desktop" />
      <Text>
        Each flow is clickable: buttons on the screen move you to the next step, inputs are validated like in the product. The panel at the bottom shows the current step,
        jumps between steps and restarts the flow; ☰ opens all flows.
      </Text>
      {groups.map((group) => (
        <section key={group} style={{ display: 'grid', gap: 'var(--size-12)' }}>
          <SectionHeader title={group} />
          <Grid>
            {flows
              .filter((f) => f.group === group)
              .map((f) => (
                <Card key={f.slug}>
                  <Title>{f.title}</Title>
                  <Text>{f.description}</Text>
                  <Steps>
                    {f.steps.map((s) => (
                      <li key={s.id}>
                        <Link href={`/core/${f.slug}?step=${s.id}`}>{s.label}</Link>
                      </li>
                    ))}
                  </Steps>
                  <Actions>
                    <Button variant="primary" size="md" trailingIcon={<Icons.ChevronRightIcon />} onClick={() => router.push(`/core/${f.slug}`)}>
                      Start flow
                    </Button>
                    <a href={f.figma} target="_blank" rel="noreferrer">
                      Figma ↗
                    </a>
                  </Actions>
                </Card>
              ))}
          </Grid>
        </section>
      ))}
    </Main>
  );
}
