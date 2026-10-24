'use client';

import type { HTMLAttributes } from 'react';
import styled from 'styled-components';

/** Розміри з Figma: 20 — рядок команди (vs live), 32 — передматчева картка, 40 — team-logo. */
export type TeamLogoSize = 'sm' | 'md' | 'lg';

export interface TeamLogoProps extends HTMLAttributes<HTMLSpanElement> {
  /** Логотип команди чи гравця. Без логотипа — перша літера назви. */
  src?: string;
  /** Назва команди: alt для логотипа й літера-заглушка. */
  name: string;
  size?: TeamLogoSize;
  /** Figma: team-logo → point — білий індикатор (подача, хід) у правому нижньому куті. */
  indicator?: boolean;
  /** Декоративний, коли назва написана поруч текстом (типово). */
  decorative?: boolean;
}

const SIZE = { sm: '20', md: '32', lg: '40' } as const;

const Root = styled.span<{ $size: TeamLogoSize }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme, $size }) => theme.size[SIZE[$size]]};
  height: ${({ theme, $size }) => theme.size[SIZE[$size]]};
  border-radius: 50%;
  background: ${({ theme, $size }) => ($size === 'sm' ? 'transparent' : theme.bg.action['w-base'])};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};

  img {
    width: ${({ $size }) => ($size === 'sm' ? '100%' : '70%')};
    height: ${({ $size }) => ($size === 'sm' ? '100%' : '70%')};
    object-fit: contain;
  }
`;

const Point = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  width: 20%;
  height: 20%;
  border-radius: 50%;
  background: ${({ theme }) => theme.content.usual.accent};
  box-shadow: 0 0 0 2px ${({ theme }) => theme.bg.surface.base};
`;

/** Логотип команди в колі. Figma: «🧩 Components» → ⚽ BETTING → team-logo (21272:955). */
export function TeamLogo({ src, name, size = 'lg', indicator, decorative = true, ...rest }: TeamLogoProps) {
  return (
    <Root $size={size} aria-hidden={decorative || undefined} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : name} {...rest}>
      {src ? <img src={src} alt="" /> : name.slice(0, 1).toUpperCase()}
      {indicator && <Point aria-hidden />}
    </Root>
  );
}
