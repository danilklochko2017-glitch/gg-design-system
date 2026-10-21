'use client';

import type { HTMLAttributes } from 'react';
import styled, { css } from 'styled-components';

export type CounterSize = 'xxs' | 'xs';
export type CounterVariant = 'light' | 'dark' | 'ghost';

export interface CounterProps extends HTMLAttributes<HTMLSpanElement> {
  value: number | string;
  /** Figma: size (xxs-16 / xs-20). */
  size?: CounterSize;
  /** Figma: state (light / dark / ghost). */
  variant?: CounterVariant;
}

const variants = {
  light: css`
    background: ${({ theme }) => theme.bg.action['w-base']};
    color: ${({ theme }) => theme.content.usual.accent};
  `,
  dark: css`
    background: ${({ theme }) => theme.bg.action['sunken-3']};
    color: ${({ theme }) => theme.content.usual.accent};
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.content.usual.regular};
  `,
};

const Root = styled.span<{ $size: CounterSize; $variant: CounterVariant }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  min-width: ${({ $size, theme }) => ($size === 'xs' ? theme.size['20'] : theme.size['16'])};
  height: ${({ $size, theme }) => ($size === 'xs' ? theme.size['20'] : theme.size['16'])};
  padding: 0 ${({ theme }) => theme.size['4']};
  /* Figma: r24 — повністю заокруглена «таблетка». */
  border-radius: ${({ theme }) => theme.size['24']};
  font: ${({ $size, theme }) => ($size === 'xs' ? theme.typography.text['s-12-strong'] : theme.typography.caption['10-base'])};
  ${({ $variant }) => variants[$variant]}
`;

/** Лічильник-«таблетка». Figma: «🧩 Components» → Counter (15866:2512). */
export function Counter({ value, size = 'xxs', variant = 'light', ...rest }: CounterProps) {
  return (
    <Root $size={size} $variant={variant} {...rest}>
      {value}
    </Root>
  );
}
