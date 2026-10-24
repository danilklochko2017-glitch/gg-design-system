'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { Skeleton } from '../Skeleton/Skeleton';

export interface ProviderCardProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Логотип провайдера (Figma: _provider-logo, 96×64). */
  logo: string;
  /** Назва провайдера — підпис для скринрідера й alt. */
  name: string;
  /** Figma: State=Selected — провайдер у фільтрі. */
  selected?: boolean;
  /** Figma: State=Disabled — без посилання, прозорість 50%. */
  disabled?: boolean;
  /** Figma: State=Loading — скелетон. */
  loading?: boolean;
  /** Figma: badge — бейдж у куті (кількість ігор, New). */
  badge?: ReactNode;
}

// Figma: 120×64, радіус 6 (у шкалі немає — між S і M), відступи 0 / 12. Фон — bg/action/base, як у продукті (ggbet.ua); у Figma surface/base.
const Root = styled.a<{ $selected: boolean; $disabled: boolean }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: calc(${({ theme }) => theme.size['40']} * 3);
  height: calc(${({ theme }) => theme.size['32']} * 2);
  padding: 0 ${({ theme }) => theme.size['12']};
  border-radius: calc(${({ theme }) => theme.rounded.s} + ${({ theme }) => theme.size['2']});
  background: ${({ theme }) => theme.bg.action.base};
  box-shadow: ${({ theme, $selected }) => ($selected ? `inset 0 0 0 1px ${theme.border.usual.brand}` : 'none')};
  opacity: ${({ $disabled }) => ($disabled ? 0.5 : 1)};
  pointer-events: ${({ $disabled }) => ($disabled ? 'none' : 'auto')};
  transition: background-color 0.15s ease;

  &:hover {
    background: ${({ theme }) => theme.bg.action['raised-1']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
`;

const Badge = styled.span`
  position: absolute;
  top: ${({ theme }) => theme.size['4']};
  right: ${({ theme }) => theme.size['4']};
`;

/** Картка провайдера казино з логотипом. Figma: «🧩 Components» → Lobby card providers → provider-card (25187:7595). */
export function ProviderCard({ logo, name, selected = false, disabled = false, loading = false, badge, href, ...rest }: ProviderCardProps) {
  if (loading) return <Skeleton width="calc(var(--size-40) * 3)" height="calc(var(--size-32) * 2)" radius="s" />;
  return (
    <Root
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      aria-current={selected || undefined}
      aria-label={name}
      $selected={selected}
      $disabled={disabled}
      {...rest}
    >
      <img src={logo} alt="" />
      {badge && <Badge>{badge}</Badge>}
    </Root>
  );
}
