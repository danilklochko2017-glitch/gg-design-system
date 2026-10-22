'use client';

import type { CSSProperties } from 'react';
import styled, { keyframes } from 'styled-components';

export type SkeletonRadius = 'xs' | 's' | 'm' | 'l' | 'xl' | 'full';

export interface SkeletonProps {
  /** Ширина заглушки — будь-яке CSS-значення. Без неї заповнює доступне місце. */
  width?: CSSProperties['width'];
  /** Висота заглушки — будь-яке CSS-значення. */
  height?: CSSProperties['height'];
  /** Заокруглення з токенів rounded; full — коло або «пігулка». Figma: 8px (m). */
  radius?: SkeletonRadius;
  className?: string;
}

/** Figma: Animation state-1 → state-2 — смуга проходить зліва направо (left -100% → 100%). */
const shimmer = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
`;

const Root = styled.span<{ $radius: SkeletonRadius; $fill: boolean }>`
  position: relative;
  display: block;
  /* Без width заповнює рядок (і у flex теж), із заданою шириною — не стискається. */
  flex: ${({ $fill }) => ($fill ? '1 1 auto' : '0 0 auto')};
  overflow: hidden;
  border-radius: ${({ theme, $radius }) => ($radius === 'full' ? '9999px' : theme.rounded[$radius])};
  background: ${({ theme }) => theme.bg.surface['w-base']};

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent, ${({ theme }) => theme.bg.surface['b-base']} 50%, transparent);
    transform: translateX(-100%);
    animation: ${shimmer} 1.5s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after {
      animation: none;
      display: none;
    }
  }
`;

/**
 * Заглушка контенту, що завантажується. Figma: «🧩 Components» → skeleton-frame (27838:34136).
 * Декоративна (aria-hidden): стан завантаження оголошує контейнер через aria-busy.
 */
export function Skeleton({ width, height, radius = 'm', className }: SkeletonProps) {
  return <Root aria-hidden $radius={radius} $fill={width === undefined} className={className} style={{ width, height }} />;
}
