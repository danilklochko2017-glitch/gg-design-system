'use client';

import { Icons } from '@gg/ui';
import { useId, useState, type ReactNode } from 'react';
import styled from 'styled-components';

const { ChevronBottomIcon } = Icons;

type TimeKey = 'day' | 'week' | 'month';

export const PERIOD_NAME: Record<TimeKey, string> = { day: 'Day', week: 'Week', month: 'Month' };
/** Коли ліміт оновлюється (тексти з коментарів у Figma, 06.11.2026); у дня — перенос після «day» (лише desktop). */
export const PERIOD_END: Record<TimeKey, string> = {
  day: 'The limit resets every day\nat midnight.',
  week: 'The limit resets every Monday at midnight.',
  month: 'The limit resets at midnight on the 1st of every month.',
};

// Figma «profile-info-saved» (5652:12627, блок команди, у «🧩 Components» немає): картка sunken-1 з іконкою в колі 48,
// заголовком і описом; уміст під лінією — колонки день / тиждень / місяць, розділені лініями. Шеврон — помаранчевий при наведенні.
const Card = styled.section`
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['sunken-1']};
`;

const CardHead = styled.button`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};
  width: 100%;
  padding: ${({ theme }) => theme.size['16']};
  border: 0;
  background: none;
  color: inherit;
  text-align: start;
  cursor: pointer;

  &:hover [data-chevron] {
    color: ${({ theme }) => theme.content.usual.brand};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }
`;

const IconCircle = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  /* Figma: коло 48 (40 + 8 — токена 48 немає). */
  width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.action['raised-3']};

  svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

const CardText = styled.span`
  display: grid;
  flex: 1;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
`;

export const Strong = styled.span`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

export const Muted = styled.span`
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.regular};
  /* Явні переноси в тексті (\n) — як у Figma, лише на desktop; на mobile текст іде суцільно. */
  white-space: pre-line;

  @media (max-width: 47.99em) {
    white-space: normal;
  }
`;

const Chevron = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* Figma: button/default 32×32. */
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  color: ${({ theme }) => theme.content.usual.accent};

  svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }
`;

const CardRow = styled.div`
  padding: ${({ theme }) => theme.size['16']};
  border-top: 1px solid ${({ theme }) => theme.border.usual['raised-1']};
`;

const Columns = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  padding: 0 ${({ theme }) => theme.size['16']};
  border-top: 1px solid ${({ theme }) => theme.border.usual['raised-1']};

  @media (max-width: 47.99em) {
    grid-template-columns: 1fr;
  }
`;

const Column = styled.div`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => theme.size['16']};

  &:first-child {
    padding-inline-start: 0;
  }

  &:last-child {
    padding-inline-end: 0;
  }

  & + & {
    border-inline-start: 1px solid ${({ theme }) => theme.border.usual['raised-1']};
  }

  /* Mobile: колонки стають рядками — лінія між ними горизонтальна, без бічних відступів. */
  @media (max-width: 47.99em) {
    padding-inline: 0;

    & + & {
      border-inline-start: 0;
      border-top: 1px solid ${({ theme }) => theme.border.usual['raised-1']};
    }
  }
`;

/** Картка встановлених лімітів: заголовок розгортає й згортає вміст. */
export function LimitCard({
  icon,
  title,
  description,
  extra,
  items,
  defaultOpen = true,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  extra?: ReactNode;
  items: { title: string; note: string }[];
  /** false — картка спершу згорнута (GGPROD-14448: огляд встановлених лімітів). */
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <Card>
      <CardHead type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <IconCircle aria-hidden>{icon}</IconCircle>
        <CardText>
          <Strong as="h3">{title}</Strong>
          <Muted>{description}</Muted>
        </CardText>
        <Chevron data-chevron aria-hidden>
          <ChevronBottomIcon />
        </Chevron>
      </CardHead>
      {open && (
        <div id={id}>
          {extra && <CardRow>{extra}</CardRow>}
          <Columns>
            {items.map((it) => (
              <Column key={it.title}>
                <Strong>{it.title}</Strong>
                <Muted>{it.note}</Muted>
              </Column>
            ))}
          </Columns>
        </div>
      )}
    </Card>
  );
}
