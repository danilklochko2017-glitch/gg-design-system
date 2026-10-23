'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';

// ——— NavTile (tile/global-navigation) ———

export interface NavTileProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Figma: icon — 34px (md) або 24px (sm). */
  icon: ReactNode;
  /** Figma: text. */
  label: ReactNode;
  /** Figma: device — md (desktop) або sm (mobile). */
  size?: 'md' | 'sm';
  /** Figma: `👀 tag` — бейдж над правим верхнім кутом, зазвичай <Badge variant="success" />. */
  tag?: ReactNode;
}

/**
 * Figma: плитка sunken-3 з градієнтною обводкою, заокруглення 8px, відступ 8px.
 * md — 96–120px, іконка 34px, S-12, проміжок 8px; sm — 76–104px × 60px, іконка 24px, caption 10, проміжок 4px.
 * hover (лише desktop) — біла риска 48×2 знизу з м'яким світінням.
 */
const Nav = styled.a<{ $size: 'md' | 'sm' }>`
  position: relative;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action['sunken-3']};
  color: ${({ theme }) => theme.content.usual.accent};
  text-decoration: none;
  ${({ $size, theme }) =>
    $size === 'md'
      ? css`
          gap: ${theme.size['8']};
          min-width: calc(${theme.size['40']} * 2 + ${theme.size['16']});
          max-width: calc(${theme.size['40']} * 3);
          font: ${theme.typography.text['s-12-base']};
        `
      : css`
          /* Figma: 60px заввишки при відступах 8 і проміжку 8 — 64px вмісту, підпис вилазить. Проміжок 4px — усе вміщається в 60. */
          gap: ${theme.size['4']};
          min-width: calc(${theme.size['40']} * 2 - ${theme.size['4']});
          max-width: calc(${theme.size['40']} * 2 + ${theme.size['24']});
          min-height: calc(${theme.size['40']} + ${theme.size['20']});
          font: ${theme.typography.caption['10-base']};
        `}

  /* Figma: обводка 1px усередину — градієнт згори вниз від border/usual/accent до прозорого, непрозорість 60%. */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: linear-gradient(to bottom, ${({ theme }) => theme.border.usual.accent}, transparent);
    opacity: 0.6;
    pointer-events: none;
    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
  }

  [data-icon] {
    display: inline-flex;
    width: ${({ $size, theme }) => ($size === 'md' ? `calc(${theme.size['32']} + ${theme.size['2']})` : theme.size['24'])};
    height: ${({ $size, theme }) => ($size === 'md' ? `calc(${theme.size['32']} + ${theme.size['2']})` : theme.size['24'])};
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }

  [data-label] {
    max-width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  [data-tag] {
    position: absolute;
    top: -9px;
    right: 3px;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 50%;
    width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
    height: ${({ theme }) => theme.size['2']};
    border-radius: ${({ theme }) => theme.rounded.xs};
    background: ${({ theme }) => theme.border.usual.accent};
    box-shadow: 0 0 ${({ theme }) => theme.size['12']} ${({ theme }) => theme.size['4']} ${({ theme }) => theme.border.usual['w-raised-2']};
    opacity: 0;
    transform: translateX(-50%);
    transition: opacity 0.2s ease;
  }

  ${({ $size }) =>
    $size === 'md' &&
    css`
      &:hover::after {
        opacity: 1;
      }
    `}

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/** Плитка головної навігації (Спорт, Казино, Live). Figma: «🧩 Components» → tile/global-navigation (15232:2036). */
export function NavTile({ icon, label, size = 'md', tag, ...rest }: NavTileProps) {
  return (
    <Nav $size={size} {...rest}>
      <span data-icon aria-hidden>
        {icon}
      </span>
      <span data-label>{label}</span>
      {tag && <span data-tag>{tag}</span>}
    </Nav>
  );
}

// ——— QuickNavTile (tile/quick-navigation) ———

export interface QuickNavTileProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  icon: ReactNode;
  label: ReactNode;
  /** Figma: state=disable — розділ недоступний; посилання вимикається (aria-disabled). */
  disabled?: boolean;
}

/** Figma: sunken-1, заокруглення 8px, відступ 8px, від 80px; іконка 24px над підписом S-12 сірим; disable — sunken-2 і приглушені. */
const Quick = styled.a<{ $disabled: boolean }>`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  min-width: calc(${({ theme }) => theme.size['40']} * 2);
  padding: ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme, $disabled }) => ($disabled ? theme.bg.action['sunken-2'] : theme.bg.action['sunken-1'])};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-decoration: none;
  ${({ $disabled }) => $disabled && 'cursor: not-allowed;'}

  [data-icon] {
    display: inline-flex;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }

  [data-label] {
    color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.regular)};
    white-space: nowrap;
  }

  &:hover:not([aria-disabled]) {
    background: ${({ theme }) => theme.bg.action['raised-3']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/** Плитка швидкого переходу (Історія ставок, Бонуси). Figma: «🧩 Components» → tile/quick-navigation (16392:2325). */
export function QuickNavTile({ icon, label, disabled = false, href, ...rest }: QuickNavTileProps) {
  return (
    <Quick href={disabled ? undefined : href} aria-disabled={disabled || undefined} $disabled={disabled} {...rest}>
      <span data-icon aria-hidden>
        {icon}
      </span>
      <span data-label>{label}</span>
    </Quick>
  );
}
