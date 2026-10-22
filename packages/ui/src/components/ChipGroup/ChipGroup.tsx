'use client';

import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { ListIcon } from '../../icons/icons.generated';
import { Chip } from '../Chip/Chip';

export interface ChipGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Чипи: <Chip />, <SplitChip />. */
  children: ReactNode;
  /** Figma: type=fill — чипи ділять ширину порівну, без прокрутки й кнопки «ще». Лише mobile. */
  fill?: boolean;
  /** Figma: `👀 button-more` — кнопка зі списком праворуч (відкриває всі фільтри). З'являється, коли передано обробник. */
  onMore?: () => void;
  /** Назва кнопки «ще» для скрінрідера. */
  moreLabel?: string;
}

/** Figma: type=short — між чипами й кнопкою «ще» 4px; scroll-* — без відступу, кнопку відділяє лінія. */
const Root = styled.div<{ $scrolling: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ $scrolling, theme }) => ($scrolling ? '0' : theme.size['4'])};
  min-width: 0;
`;

/** Figma: type=scroll-left / scroll-right / scroll-both — 16px затухання з боку, де є приховані чипи. */
const Track = styled.div<{ $fadeStart: boolean; $fadeEnd: boolean; $fill: boolean }>`
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
  overscroll-behavior-x: contain;

  &::-webkit-scrollbar {
    display: none;
  }

  & > * {
    flex: ${({ $fill }) => ($fill ? '1 0 0' : '0 0 auto')};
  }

  ${({ $fadeStart, $fadeEnd, theme }) =>
    ($fadeStart || $fadeEnd) &&
    css`
      mask-image: linear-gradient(
        to right,
        ${$fadeStart ? 'transparent' : '#000'},
        #000 ${$fadeStart ? theme.size['16'] : '0'},
        #000 calc(100% - ${$fadeEnd ? theme.size['16'] : '0px'}),
        ${$fadeEnd ? 'transparent' : '#000'}
      );
    `}
`;

/** Figma: box-more — коли ряд прокручується, кнопку відділяє лінія 1px bg/surface/base і відступ 8px. */
const More = styled.div<{ $divider: boolean }>`
  display: flex;
  flex-shrink: 0;
  ${({ $divider, theme }) =>
    $divider &&
    css`
      padding-left: ${theme.size['8']};
      border-left: 1px solid ${theme.bg.surface.base};
    `}
`;

/**
 * Ряд чипів. Figma: «🧩 Components» → chipgroup/desktop (15151:16498) і chipgroup/mobile (15151:16566).
 * type з Figma визначається сам: short — усе вміщається; scroll-* — ряд прокручується, затухання з того боку, де ще є чипи.
 */
export function ChipGroup({ children, fill = false, onMore, moreLabel = 'Усі фільтри', ...rest }: ChipGroupProps) {
  // Елемент у стані, а не в ref, — так ефект підписується, щойно він з'явиться (правила React Compiler).
  const [track, setTrack] = useState<HTMLDivElement | null>(null);
  const [scroll, setScroll] = useState({ start: false, end: false });

  useEffect(() => {
    if (!track || fill) return;
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      // Допуск 1px: дробові ширини після масштабування.
      setScroll({ start: track.scrollLeft > 1, end: track.scrollLeft < max - 1 });
    };
    update();
    track.addEventListener('scroll', update, { passive: true });
    // jsdom і старі браузери без ResizeObserver — лише прокрутка.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(track);
    for (const child of track.children) observer?.observe(child);
    return () => {
      track.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [track, fill, children]);

  const scrolling = !fill && (scroll.start || scroll.end);

  return (
    <Root role="group" $scrolling={scrolling} {...rest}>
      <Track ref={setTrack} $fill={fill} $fadeStart={!fill && scroll.start} $fadeEnd={!fill && scroll.end}>
        {children}
      </Track>
      {onMore && !fill && (
        <More $divider={scrolling}>
          <Chip aria-label={moreLabel} aria-pressed={undefined} icon={<ListIcon />} onClick={onMore} />
        </More>
      )}
    </Root>
  );
}
