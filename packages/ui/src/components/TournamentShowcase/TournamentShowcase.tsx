'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { ArrowMiniRightIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';

export interface TournamentShowcaseProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Фото на тлі (стадіон), знизу затемнюється до чорного. */
  background: string;
  /** Заголовок над перемикачем; у продукті (ggbet.ua) його немає — лише чипи турнірів. */
  title?: ReactNode;
  /** Перемикач турнірів — Tabs variant="segment". */
  tabs?: ReactNode;
  /** Картки подій — EventCard, до трьох у ряд. */
  children: ReactNode;
  actionLabel?: ReactNode;
  /** Вигляд кнопки: у Figma primary, у продукті (ggbet.ua) — secondary на всю ширину 240. */
  actionVariant?: 'primary' | 'secondary';
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void;
}

// Figma «Main Page» → Top Tournaments (12381:182905): фото + градієнт до чорного, rounded M, 16; заголовок 20/28 (h3),
// картки 320 по центру з відступом 16, під ними «Join tournament» (Button primary md зі стрілкою).
const Root = styled.section<{ $bg: string }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};
  padding: ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background:
    linear-gradient(180deg, transparent 40%, ${({ theme }) => theme.bg.surface['sunken-2']} 100%),
    url(${({ $bg }) => $bg}) center / cover no-repeat;
  color: ${({ theme }) => theme.content.usual.accent};

  & > h3 {
    margin: 0;
    font: ${({ theme }) => theme.typography.headline.h3};
    text-align: center;
  }
`;

// Як у продукті (ggbet.ua): картки 400 у ряд з гортанням, по центру, коли вміщаються.
const Cards = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: min(calc(${({ theme }) => theme.size['40']} * 10), 100%);
  justify-content: safe center;
  gap: ${({ theme }) => theme.size['16']};
  width: 100%;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  & > * {
    scroll-snap-align: start;
  }

  /* Картки на фото — напівпрозорі з розмиттям, як у макеті (surface/base 80%). */
  & > * {
    background: color-mix(in srgb, ${({ theme }) => theme.bg.surface.base} 80%, transparent);
    backdrop-filter: blur(${({ theme }) => theme.blur['element-on-image']});
  }
`;

/** Вітрина топ-турнірів: фото, заголовок, перемикач турнірів, картки подій і кнопка участі. */
export function TournamentShowcase({ background, title, tabs, children, actionLabel, actionVariant = 'primary', onAction, ...rest }: TournamentShowcaseProps) {
  return (
    <Root $bg={background} {...rest}>
      {title && <h3>{title}</h3>}
      {tabs}
      <Cards>{children}</Cards>
      {actionLabel && (
        <Button variant={actionVariant} size="md" trailingIcon={actionVariant === 'primary' ? <ArrowMiniRightIcon /> : undefined} onClick={onAction} style={actionVariant === 'secondary' ? { minWidth: 'calc(var(--size-40) * 6)' } : undefined}>
          {actionLabel}
        </Button>
      )}
    </Root>
  );
}
