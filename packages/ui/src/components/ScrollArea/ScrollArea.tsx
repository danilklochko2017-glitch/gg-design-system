'use client';

import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons/icons.generated';
import { RoundedIconButton } from '../RoundedButton/RoundedButton';

export type ScrollFade = 'none' | 's' | 'l' | 'step';

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma: mask-slot direction — у який бік гортається вміст. */
  direction?: 'horizontal' | 'vertical';
  /** Figma: mask-gradient size — S-24, L-64 або step-56 (для рядків кроків). Затухання лише з боку, де ще є вміст. */
  fade?: ScrollFade;
  /** Figma: arrows — круглі кнопки ‹ › по краях (лише horizontal), видно, коли є куди гортати. */
  arrows?: boolean;
  prevLabel?: string;
  nextLabel?: string;
  children: ReactNode;
}

const FADE: Record<Exclude<ScrollFade, 'none'>, string> = { s: '24px', l: '64px', step: '56px' };

const Root = styled.div`
  position: relative;
  min-width: 0;
  min-height: 0;
`;

/**
 * Figma: scroll — повзунок 4px, w-active, заокруглення 4px, відступ від краю 4px.
 * Нативна прокрутка (палець, колесо, клавіатура) — лише вигляд повзунка з Figma.
 */
const Viewport = styled.div<{ $horizontal: boolean; $start: boolean; $end: boolean; $fade: ScrollFade }>`
  ${({ $horizontal }) =>
    $horizontal
      ? css`
          overflow-x: auto;
          overflow-y: hidden;
          /* Figma: у горизонтальних рядах (чипи, категорії) повзунка немає — гортання пальцем, колесом і стрілками. */
          && {
            scrollbar-width: none;
          }

          &&::-webkit-scrollbar {
            display: none;
          }
        `
      : css`
          overflow-x: hidden;
          overflow-y: auto;
          max-height: inherit;
        `}
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => theme.bg.action['w-active']} transparent;

  &::-webkit-scrollbar {
    width: 12px;
    height: 12px;
  }

  &::-webkit-scrollbar-thumb {
    border: 4px solid transparent;
    border-radius: 6px;
    background: ${({ theme }) => theme.bg.action['w-active']} padding-box;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  ${({ $fade, $start, $end, $horizontal }) =>
    $fade !== 'none' &&
    ($start || $end) &&
    css`
      mask-image: linear-gradient(
        ${$horizontal ? 'to right' : 'to bottom'},
        ${$start ? 'transparent' : '#000'},
        #000 ${$start ? FADE[$fade] : '0px'},
        #000 calc(100% - ${$end ? FADE[$fade] : '0px'}),
        ${$end ? 'transparent' : '#000'}
      );
    `}
`;

/** Figma: arrows — touch-zone на всю висоту, кнопка rounded-secondary 24px по центру. */
const Arrow = styled.div<{ $side: 'start' | 'end' }>`
  position: absolute;
  top: 0;
  bottom: 0;
  ${({ $side }) => ($side === 'start' ? 'left: 0;' : 'right: 0;')}
  display: flex;
  align-items: center;
  pointer-events: none;

  & > button {
    pointer-events: auto;
  }
`;

/**
 * Область прокрутки з повзунком, затуханням і стрілками. Figma: «🧩 Components» → scroll (30329:24408),
 * mask-gradient/horizontal (22743:3445) і vertical (23532:23862), mask-slot (25343:1514), arrows (24242:1926).
 */
export function ScrollArea({
  direction = 'horizontal',
  fade = 's',
  arrows = false,
  prevLabel = 'Гортати назад',
  nextLabel = 'Гортати далі',
  children,
  ...rest
}: ScrollAreaProps) {
  const horizontal = direction === 'horizontal';
  // Елемент у стані, а не в ref, — так ефект підписується, щойно він з'явиться (правила React Compiler).
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    if (!viewport) return;
    const update = () => {
      const pos = horizontal ? viewport.scrollLeft : viewport.scrollTop;
      const max = horizontal ? viewport.scrollWidth - viewport.clientWidth : viewport.scrollHeight - viewport.clientHeight;
      // Допуск 1px: дробові розміри після масштабування.
      setEdges({ start: pos > 1, end: pos < max - 1 });
    };
    update();
    viewport.addEventListener('scroll', update, { passive: true });
    // jsdom і старі браузери без ResizeObserver — лише прокрутка.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(viewport);
    return () => {
      viewport.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [viewport, horizontal, children]);

  const scrollBy = (dir: 1 | -1) => viewport?.scrollBy({ left: dir * viewport.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <Root {...rest}>
      <Viewport ref={setViewport} $horizontal={horizontal} $fade={fade} $start={edges.start} $end={edges.end}>
        {children}
      </Viewport>
      {arrows && horizontal && edges.start && (
        <Arrow $side="start">
          <RoundedIconButton icon={<ChevronLeftIcon />} aria-label={prevLabel} onClick={() => scrollBy(-1)} />
        </Arrow>
      )}
      {arrows && horizontal && edges.end && (
        <Arrow $side="end">
          <RoundedIconButton icon={<ChevronRightIcon />} aria-label={nextLabel} onClick={() => scrollBy(1)} />
        </Arrow>
      )}
    </Root>
  );
}
