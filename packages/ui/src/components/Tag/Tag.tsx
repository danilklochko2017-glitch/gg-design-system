'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';

/** Figma: tag — default (обводка), live (червоний, триває матч), live-sport (зелений, хвилина матчу). */
export type TagVariant = 'default' | 'live' | 'live-sport';

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: TagVariant;
  /** Іконка 12px замість тексту: трансляція, бетбілдер, картки. Без тексту обов'язковий aria-label. */
  icon?: ReactNode;
  /** Частини тексту через «•»: ['1st map', '29:19'] або ['Tomorrow', '22:00']. */
  children?: ReactNode | ReactNode[];
}

// Кольори live з Figma (tag Variant5 / Variant7) не прив'язані до токенів — літерали, рядок в INVENTORY.
const looks = {
  default: css`
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual['w-base']};
  `,
  live: css`
    background: #3e2121;
    box-shadow: inset 0 0 0 1px #782b2b;
    --tag-dot: #912b2b;
  `,
  'live-sport': css`
    background: #1a432d;
    box-shadow: inset 0 0 0 1px #226e45;
    color: #2cdc73;
    --tag-dot: #2cdc73;
  `,
};

const Root = styled.span<{ $variant: TagVariant; $icon: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  height: ${({ theme }) => theme.size['20']};
  min-width: ${({ theme }) => theme.size['20']};
  padding: 0 ${({ theme, $icon }) => ($icon ? theme.size['4'] : theme.size['8'])};
  border-radius: ${({ theme }) => theme.rounded.xl};
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.caption['10-base']};
  white-space: nowrap;
  ${({ $variant }) => looks[$variant]}

  svg {
    width: ${({ theme }) => theme.size['12']};
    height: ${({ theme }) => theme.size['12']};
  }
`;

const Dot = styled.span`
  width: ${({ theme }) => theme.size['8']};
  height: ${({ theme }) => theme.size['8']};
  border-radius: 50%;
  background: var(--tag-dot);
`;

/**
 * Тег події: стан матчу, час початку, формат (BO3) чи значок можливості (трансляція, бетбілдер).
 * Figma: «🧩 Components» → Event → tag (27382:6137).
 */
export function Tag({ variant = 'default', icon, children, ...rest }: TagProps) {
  const parts = Array.isArray(children) ? children.filter((p) => p !== null && p !== undefined && p !== '') : children ? [children] : [];
  return (
    <Root $variant={variant} $icon={Boolean(icon) && parts.length === 0} {...rest}>
      {variant !== 'default' && <Dot aria-hidden />}
      {icon}
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <span aria-hidden>• </span>}
          {part}
        </span>
      ))}
    </Root>
  );
}
