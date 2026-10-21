'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled, { css, type DefaultTheme } from 'styled-components';

export type BadgeSize = 'xxs' | 'sm';
export type BadgeVariant = 'info' | 'success' | 'warning' | 'brand' | 'neutral' | 'error' | 'dark';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma: label. Без тексту — бейдж лише з іконкою (Figma: `👀 label` = off), тоді потрібен aria-label. */
  children?: ReactNode;
  /** Figma: size (xxs-16 / sm-24). */
  size?: BadgeSize;
  /** Figma: type. */
  variant?: BadgeVariant;
  /** Figma: low-contrast — приглушений фон і текст у колір типу. У dark є лише приглушений вигляд, тому для нього ігнорується. */
  lowContrast?: boolean;
  /** Figma: `👀 leading-icon` — іконка 12px ліворуч. */
  leadingIcon?: ReactNode;
}

type Colors = (theme: DefaultTheme) => { bg: string; fg: string };

// Figma: badge/default — фон і колір тексту (іконка того ж кольору) для кожного type × low-contrast.
const solid: Record<Exclude<BadgeVariant, 'dark'>, Colors> = {
  info: (t) => ({ bg: t.bg.marker.feedback.info, fg: t.content.usual.accent }),
  success: (t) => ({ bg: t.bg.marker.feedback.success, fg: t.content.usual['on-light'] }),
  warning: (t) => ({ bg: t.bg.marker.feedback.warning, fg: t.content.usual['on-light'] }),
  brand: (t) => ({ bg: t.bg.marker.feedback.brand, fg: t.content.usual['on-light'] }),
  neutral: (t) => ({ bg: t.bg.marker.feedback.neutral, fg: t.content.usual['on-light'] }),
  error: (t) => ({ bg: t.bg.marker.feedback.error, fg: t.content.usual.accent }),
};

const subtle: Record<BadgeVariant, Colors> = {
  info: (t) => ({ bg: t.bg.marker.feedback['info-subtle'], fg: t.content.marker.feedback.info }),
  success: (t) => ({ bg: t.bg.marker.feedback['success-subtle'], fg: t.content.marker.feedback.success }),
  warning: (t) => ({ bg: t.bg.marker.feedback['warning-subtle'], fg: t.content.marker.feedback.warning }),
  brand: (t) => ({ bg: t.bg.marker.feedback['brand-subtle'], fg: t.content.usual.brand }),
  neutral: (t) => ({ bg: t.bg.marker.feedback['neutral-subtle'], fg: t.content.usual.accent }),
  error: (t) => ({ bg: t.bg.marker.feedback['error-subtle'], fg: t.content.marker.feedback.error }),
  dark: (t) => ({ bg: t.bg.surface['b-raised'], fg: t.content.usual.accent }),
};

const Icon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['12']};
  height: ${({ theme }) => theme.size['12']};

  svg {
    width: 100%;
    height: 100%;
  }
`;

const Root = styled.span<{ $size: BadgeSize; $colors: Colors }>`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.size['2']};
  height: ${({ $size, theme }) => ($size === 'sm' ? theme.size['24'] : theme.size['16'])};
  padding: 0 ${({ $size, theme }) => ($size === 'sm' ? theme.size['8'] : theme.size['4'])};
  border-radius: ${({ theme }) => theme.rounded.s};
  font: ${({ theme }) => theme.typography.caption['10-strong']};
  white-space: nowrap;
  ${({ $colors, theme }) => {
    const { bg, fg } = $colors(theme);
    return css`
      background: ${bg};
      color: ${fg};
    `;
  }}
`;

/**
 * Бейдж — коротка позначка стану чи категорії. Figma: «🧩 Components» → badge/default (13811:4818).
 * Не інтерактивний: для дій — Button або Chips.
 */
export function Badge({ size = 'xxs', variant = 'info', lowContrast = false, leadingIcon, children, ...rest }: BadgeProps) {
  const colors = variant === 'dark' || lowContrast ? subtle[variant] : solid[variant];
  return (
    <Root $size={size} $colors={colors} {...rest}>
      {leadingIcon && <Icon aria-hidden>{leadingIcon}</Icon>}
      {children}
    </Root>
  );
}
