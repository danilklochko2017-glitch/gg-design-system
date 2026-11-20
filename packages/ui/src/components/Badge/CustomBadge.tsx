'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled, { css, type DefaultTheme } from 'styled-components';
import { assets } from '../../assets/assets.generated';
import {
  CoreMainNavigationTournamentsIcon,
  FireRegularIcon,
  NewSlotsIcon,
  PopularIcon,
  PreRelease2Icon,
  PreReleaseIcon,
  TagLiveCasinoIcon,
  TagLiveCasinoNumberOfSeatsIcon,
  WarningIcon,
  WinningIcon,
} from '../../icons/icons.generated';

export type CustomBadgeVariant = 'live-casino' | 'new' | 'tournament' | 'exclusive' | 'pre-release' | 'early-payout' | 'hot' | 'bonus' | 'vip';

export interface CustomBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma: type. */
  variant: CustomBadgeVariant;
  /** Текст бейджа: назва (New, Hot…), сума бонусу або для live-casino — ціна ставки («від 5 ₴»). */
  children: ReactNode;
  /** Figma: `👀 icon-new` — іконка перед текстом. */
  showIcon?: boolean;
  /** Лише live-casino: кількість вільних місць за столом. */
  seats?: ReactNode;
}

// Градієнтна плашка: заливка 90% (Figma: opacity 0.9) і обводка 1px усередину — другим шаром фону під прозорою рамкою.
const gradient = (fill: [string, string], stroke: [string, string], angle = '90deg') => css`
  border: 1px solid transparent;
  background:
    linear-gradient(${angle}, color-mix(in srgb, ${fill[0]} 90%, transparent), color-mix(in srgb, ${fill[1]} 90%, transparent)) padding-box,
    linear-gradient(${angle}, ${stroke[0]}, ${stroke[1]}) border-box;
`;

type Look = (theme: DefaultTheme) => ReturnType<typeof css>;
const r = (t: DefaultTheme) => t.rainbow;

const looks: Record<CustomBadgeVariant, Look> = {
  'live-casino': (t) => css`
    background: ${t.bg.marker.feedback['neutral-subtle']};
  `,
  new: (t) => gradient([r(t).turquoise['700'], r(t).khaki['700']], [r(t).turquoise['500'], r(t).khaki['100']]),
  tournament: (t) => gradient([r(t).yellow['900'], r(t).crimson['700']], [r(t).yellow['700'], r(t).crimson['500']]),
  // Figma: градієнт по діагоналі (≈97°); верхня з двох обводок повністю перекриває нижню, тож лишаємо одну.
  exclusive: (t) => gradient([r(t).blue['900'], r(t).blue['500']], [r(t).blue['700'], r(t).blue['300']], '97deg'),
  'pre-release': (t) => gradient([r(t).red['700'], r(t).yellow['700']], [r(t).red['500'], r(t).yellow['500']]),
  'early-payout': (t) => gradient([r(t).turquoise['700'], r(t).violet['700']], [r(t).turquoise['500'], r(t).violet['500']]),
  // ⚠ У Figma кінцеві кольори hot не прив'язані до токенів (#d40e00, #eaa22c, #e51102) — лишаємо як у макеті до рішення дизайнера.
  hot: (t) => gradient([r(t).yellow['900'], '#d40e00'], ['#eaa22c', '#e51102']),
  // Figma: без розмиття; два вертикальні шари — помаранчевий відблиск 20% зверху й ледь світліший низ, обводка 0.5px.
  // Рівень VIP гравця (GGPROD-10119, макет команди 8a0Bjtsbu6tWIuzVFdtm4Y, 6193:7810): сірий градієнт 90% і обводка grey/400.
  // У «🧩 Components» такого type немає — у макеті перевизначена заливка badge/custom; див. INVENTORY.
  vip: (t) => gradient([t.color.palette.grey['400'], t.color.palette.grey['650']], [t.color.palette.grey['400'], t.color.palette.grey['400']]),
  bonus: (t) => css`
    background:
      linear-gradient(180deg, color-mix(in srgb, ${t.border.usual.brand} 20%, transparent), transparent),
      linear-gradient(180deg, transparent, color-mix(in srgb, ${t.content.usual.accent} 4%, transparent));
    box-shadow: inset 0 0 0 0.5px ${t.border.usual.brand};
  `,
};

const Root = styled.span<{ $variant: CustomBadgeVariant }>`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: ${({ theme, $variant }) => ($variant === 'live-casino' ? theme.size['4'] : theme.size['2'])};
  height: ${({ theme }) => theme.size['16']};
  padding: 0 ${({ theme }) => theme.size['4']};
  border-radius: ${({ theme }) => theme.rounded.s};
  font: ${({ theme }) => theme.typography.caption['10-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
  white-space: nowrap;
  /* Figma: background blur 8 — бейдж лежить на картці гри. */
  backdrop-filter: ${({ $variant, theme }) => ($variant === 'bonus' ? 'none' : `blur(${theme.blur['element-on-image']})`)};
  ${({ $variant, theme }) => looks[$variant](theme)}

  /* Рамка градієнтних бейджів займає 1px — компенсуємо відступ, щоб вміст стояв, як у Figma, за 4px від краю. */
  ${({ $variant, theme }) =>
    !['live-casino', 'bonus'].includes($variant) &&
    css`
      padding: 0 calc(${theme.size['4']} - 1px);
    `}
`;

const Icon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['12']};
  height: ${({ theme }) => theme.size['12']};

  svg,
  img {
    width: 100%;
    height: 100%;
  }
`;

const Group = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['2']};
`;

const Divider = styled.span`
  width: 1px;
  height: ${({ theme }) => theme.size['8']};
  background: ${({ theme }) => theme.border.usual['w-base']};
`;

const leading: Record<Exclude<CustomBadgeVariant, 'live-casino'>, ReactNode> = {
  new: <NewSlotsIcon />,
  tournament: <CoreMainNavigationTournamentsIcon />,
  exclusive: <PreReleaseIcon />,
  'pre-release': <PreRelease2Icon />,
  'early-payout': <WinningIcon />,
  hot: <FireRegularIcon />,
  // Figma: gift-graphic-icon — растрова ілюстрація, тому картинка, а не SVG-іконка.
  bonus: <img src={assets['badge/gift-graphic']} alt="" />,
  vip: <PopularIcon />,
};

/**
 * Промо-бейдж для карток ігор і подій. Figma: «🧩 Components» → badge/custom (8384:596).
 * Кожен type має свій фон (градієнт з 🌈 rainbow) і іконку; текст — проп, бо він локалізується.
 */
export function CustomBadge({ variant, children, showIcon = true, seats, ...rest }: CustomBadgeProps) {
  if (variant === 'live-casino') {
    return (
      <Root $variant={variant} {...rest}>
        <Group>
          {showIcon && (
            <Icon aria-hidden>
              <TagLiveCasinoIcon />
            </Icon>
          )}
          {children}
        </Group>
        {seats !== undefined && (
          <>
            <Divider aria-hidden />
            <Group>
              <Icon aria-hidden>
                <TagLiveCasinoNumberOfSeatsIcon />
              </Icon>
              {seats}
            </Group>
          </>
        )}
      </Root>
    );
  }
  return (
    <Root $variant={variant} {...rest}>
      {showIcon && <Icon aria-hidden>{leading[variant]}</Icon>}
      {children}
      {variant === 'early-payout' && (
        <Icon aria-hidden>
          <WarningIcon />
        </Icon>
      )}
    </Root>
  );
}
