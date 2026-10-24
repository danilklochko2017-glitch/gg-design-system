'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { LeaguesIcon } from '../../icons/icons.generated';

export type LeagueProgressSize = 'sm' | 'md';

export interface LeagueProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max: number;
  /** Figma: size — sm-24 (картка GG League) чи md-32. */
  size?: LeagueProgressSize;
  /** Текст по центру; типово «value / max». */
  label?: ReactNode;
  /** Назва для скринрідера: «League points». */
  'aria-label'?: string;
}

// Figma: обводка border/usual/brand, rounded XS, відступ 4; заповнення — скошені сегменти brand 75% з просвітом 1px;
// по центру корона (icon/core/main-navigation/leagues) і число: caption 10 strong (sm) або L-16 strong (md).
const Root = styled.div<{ $size: LeagueProgressSize }>`
  position: relative;
  display: flex;
  align-items: stretch;
  height: ${({ theme, $size }) => ($size === 'md' ? theme.size['32'] : theme.size['24'])};
  padding: ${({ theme }) => theme.size['4']};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.xs};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual.brand};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Track = styled.div`
  position: relative;
  flex: 1;
  overflow: hidden;
`;

const Fill = styled.div<{ $size: LeagueProgressSize }>`
  height: 100%;
  background: repeating-linear-gradient(
    105deg,
    color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 75%, transparent) 0 ${({ $size }) => ($size === 'md' ? '9px' : '8px')},
    transparent ${({ $size }) => ($size === 'md' ? '9px' : '8px')} ${({ $size }) => ($size === 'md' ? '11px' : '10px')}
  );
  transition: width 0.3s ease;
`;

const Label = styled.span<{ $size: LeagueProgressSize }>`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  font: ${({ theme, $size }) => ($size === 'md' ? theme.typography.text['l-16-strong'] : theme.typography.caption['10-strong'])};
  white-space: nowrap;

  svg {
    width: ${({ theme, $size }) => ($size === 'md' ? theme.size['20'] : theme.size['14'])};
    height: ${({ theme, $size }) => ($size === 'md' ? theme.size['20'] : theme.size['14'])};
  }
`;

/** Прогрес ліги в геймифікації: очки до наступної ліги. Figma: «🧩 Components» → 👾 GAMIFICATION → progress-bar (26388:2972). */
export function LeagueProgress({ value, max, size = 'sm', label, 'aria-label': ariaLabel = 'League points', ...rest }: LeagueProgressProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <Root
      $size={size}
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuetext={`${value} / ${max}`}
      {...rest}
    >
      <Track>
        <Fill $size={size} style={{ width: `${percent}%` }} />
      </Track>
      <Label $size={size} aria-hidden>
        <LeaguesIcon />
        {label ?? `${value} / ${max}`}
      </Label>
    </Root>
  );
}
