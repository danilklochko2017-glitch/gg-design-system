'use client';

import { Button, Icons } from '@gg/ui';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState } from 'react';
import styled, { css } from 'styled-components';
import { FlowContext, type FlowApi } from '@/core/flow';
import { FlowProviders, flows, jiraUrl } from '@/core/flows';

const { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExternalLinkIcon, MenuIcon, RetryIcon } = Icons;

// Флоу прототипу: поточний крок на весь екран, знизу — панель флоу (крок N з M, назад / далі, спочатку, Figma),
// ліворуч за кнопкою ☰ — усі флоу з кроками. Кроки міняються кнопками самого екрана; панель — щоб перескочити.

const Bar = styled.nav`
  position: fixed;
  left: ${({ theme }) => theme.size['16']};
  bottom: ${({ theme }) => theme.size['16']};
  z-index: 2000;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  max-width: calc(100vw - ${({ theme }) => theme.size['32']});
  padding: ${({ theme }) => theme.size['4']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['raised-2']};
  box-shadow: ${({ theme }) => theme.shadow.floating};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Current = styled.button`
  display: grid;
  min-width: 0;
  max-width: calc(${({ theme }) => theme.size['40']} * 8);
  padding: 0 ${({ theme }) => theme.size['8']};
  border: 0;
  background: none;
  color: inherit;
  text-align: left;
  cursor: pointer;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span:first-child {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  span:last-child {
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    border-radius: ${({ theme }) => theme.rounded.s};
  }
`;

const Scrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: 2001;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  opacity: 0.6;
`;

const Drawer = styled.aside`
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 2002;
  display: flex;
  flex-direction: column;
  width: min(calc(${({ theme }) => theme.size['40']} * 9), 100vw);
  background: ${({ theme }) => theme.bg.surface['raised-1']};
  box-shadow: ${({ theme }) => theme.shadow.floating};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const DrawerHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: ${({ theme }) => theme.size['12']} ${({ theme }) => theme.size['16']};
  box-shadow: inset 0 -1px 0 ${({ theme }) => theme.border.usual['w-base']};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};

  a {
    color: inherit;
    text-decoration: none;
  }
`;

const DrawerBody = styled.div`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.size['16']};
  overflow-y: auto;
  padding: ${({ theme }) => theme.size['16']};
`;

const Group = styled.p`
  margin: 0 0 ${({ theme }) => theme.size['4']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  text-transform: uppercase;
`;

const item = css`
  display: block;
  width: 100%;
  padding: ${({ theme }) => theme.size['8']};
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: none;
  color: inherit;
  text-align: left;
  text-decoration: none;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.bg.surface['raised-2']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
  }
`;

const FlowLink = styled(Link)<{ $active: boolean }>`
  ${item};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  ${({ $active, theme }) => $active && `background: ${theme.bg.surface['raised-2']};`}
`;

const Steps = styled.ol`
  display: grid;
  gap: ${({ theme }) => theme.size['2']};
  margin: ${({ theme }) => theme.size['4']} 0 ${({ theme }) => theme.size['8']};
  padding: 0;
  list-style: none;
  counter-reset: step;
`;

const StepButton = styled.button<{ $active: boolean }>`
  ${item};
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  padding-left: ${({ theme }) => theme.size['16']};
  color: ${({ theme, $active }) => ($active ? theme.content.usual.brand : theme.content.usual.regular)};
  font: ${({ theme }) => theme.typography.text['m-14-base']};

  &::before {
    counter-increment: step;
    content: counter(step) '.';
    min-width: ${({ theme }) => theme.size['16']};
  }
`;

/** Екран продукту в кроках флоу задачі. */
const Section = styled.p`
  margin: ${({ theme }) => theme.size['8']} 0 ${({ theme }) => theme.size['2']};
  padding-left: ${({ theme }) => theme.size['16']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const Note = styled.p`
  margin: 0 0 ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => theme.size['8']} ${({ theme }) => theme.size['12']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['sunken-1']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  white-space: pre-line;
`;

const FigmaLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: 0 ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-decoration: none;
  white-space: nowrap;

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

const Show = styled.div`
  position: fixed;
  left: ${({ theme }) => theme.size['16']};
  bottom: ${({ theme }) => theme.size['16']};
  z-index: 2000;
  border-radius: ${({ theme }) => theme.rounded.m};
  box-shadow: ${({ theme }) => theme.shadow.floating};
`;

export function FlowView({ slug, initialStep }: { slug: string; initialStep?: string }) {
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
  const [drawer, setDrawer] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Крок — у пошуковому параметрі: pushState синхронізується з роутером Next, «Назад» у браузері повертає крок.
  const go = useCallback((id: string) => {
    window.history.pushState(null, '', `?step=${id}`);
    window.scrollTo(0, 0);
  }, []);

  const api: FlowApi = useMemo(
    () => ({
      step: step.id,
      go,
      goFlow: (other, target) => router.push(`/core/${other}${target ? `?step=${target}` : ''}`),
      restart: () => {
        setDataState({});
        go(flow.steps[0]!.id);
      },
      data,
      setData: (key, value) => setDataState((prev) => ({ ...prev, [key]: value })),
    }),
    [step.id, go, router, flow, data],
  );

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawer]);

  const View = step.Component;
  const groups = [...new Set(flows.map((f) => f.group))];

  return (
    <FlowContext.Provider value={api}>
      <FlowProviders>
        <View key={step.id} />
      </FlowProviders>

      {hidden ? (
        <Show>
          <Button variant="secondary" size="md" icon={<MenuIcon />} aria-label="Показати панель прототипу" onClick={() => setHidden(false)} />
        </Show>
      ) : (
        <Bar aria-label="Прототип">
          <Button variant="tertiary" size="md" icon={<MenuIcon />} aria-label="Усі флоу й кроки" aria-expanded={drawer} onClick={() => setDrawer(true)} />
          <Current type="button" onClick={() => setDrawer(true)}>
            <span>
              {flow.title} · крок {index + 1} з {flow.steps.length}
            </span>
            <span>{step.label}</span>
          </Current>
          <Button variant="tertiary" size="md" icon={<ChevronLeftIcon />} aria-label="Попередній крок" disabled={index === 0} onClick={() => go(flow.steps[index - 1]!.id)} />
          <Button
            variant="tertiary"
            size="md"
            icon={<ChevronRightIcon />}
            aria-label="Наступний крок"
            disabled={index === flow.steps.length - 1}
            onClick={() => go(flow.steps[index + 1]!.id)}
          />
          <Button variant="tertiary" size="md" icon={<RetryIcon />} aria-label="Почати флоу спочатку" onClick={api.restart} />
          {flow.task && (
            <FigmaLink href={jiraUrl(flow.task.key)} target="_blank" rel="noreferrer">
              Jira
              <ExternalLinkIcon aria-hidden />
            </FigmaLink>
          )}
          {flow.figma && (
            <FigmaLink href={flow.figma} target="_blank" rel="noreferrer">
              Figma
              <ExternalLinkIcon aria-hidden />
            </FigmaLink>
          )}
          <Button variant="tertiary" size="md" icon={<CloseIcon />} aria-label="Сховати панель прототипу" onClick={() => setHidden(true)} />
        </Bar>
      )}

      {drawer && (
        <>
          <Scrim onClick={() => setDrawer(false)} />
          <Drawer aria-label="Флоу">
            <DrawerHead>
              <Link href="/core">Прототипи Core</Link>
              <Button variant="tertiary" size="md" icon={<CloseIcon />} aria-label="Закрити" onClick={() => setDrawer(false)} />
            </DrawerHead>
            <DrawerBody>
              {groups.map((group) => (
                <section key={group}>
                  <Group>{group}</Group>
                  {flows
                    .filter((f) => f.group === group)
                    .map((f) => (
                      <div key={f.slug}>
                        <FlowLink href={`/core/${f.slug}`} $active={f.slug === slug} onClick={() => setDrawer(false)}>
                          {f.task ? `${f.task.key} · ${f.title}` : f.title}
                        </FlowLink>
                        {f.slug === slug && (
                          <Steps>
                            {f.steps.map((s, i) => (
                              <li key={s.id}>
                                {/* Екран продукту — над першим кроком групи; лічильник кроків наскрізний. */}
                                {s.section && s.section !== f.steps[i - 1]?.section && <Section>{s.section}</Section>}
                                <StepButton type="button" $active={s.id === step.id} aria-current={s.id === step.id ? 'step' : undefined} onClick={() => go(s.id)}>
                                  {s.label}
                                </StepButton>
                                {s.id === step.id && s.note && <Note>{s.note}</Note>}
                              </li>
                            ))}
                          </Steps>
                        )}
                      </div>
                    ))}
                </section>
              ))}
            </DrawerBody>
          </Drawer>
        </>
      )}
    </FlowContext.Provider>
  );
}
