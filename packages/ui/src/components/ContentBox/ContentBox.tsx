'use client';

import { useId, useLayoutEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { RoundedButton } from '../RoundedButton/RoundedButton';

export interface ContentBoxProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Figma: _block-title — заголовок блоку. */
  title: ReactNode;
  /** Figma: іконка 24px перед заголовком. */
  icon?: ReactNode;
  /** Figma: button/rounded «All» — перехід до всього списку. З'являється, коли передано обробник. */
  onShowAll?: () => void;
  showAllLabel?: string;
  /** Елементи в шапці перед «All»: фільтри-чипи (Figma «Main Page» → Promotions: Casino / Sports). */
  actions?: ReactNode;
  /** Figma: `👀 pagination-bottom` — стрілки й позиція під каруселлю. */
  pagination?: boolean;
  /** Figma: width=fill — вміст на всю ширину, заголовок і пагінація з відступом 8px (мобільний). */
  fill?: boolean;
  /** Рівень заголовка в структурі сторінки. */
  headingLevel?: 2 | 3 | 4;
  prevLabel?: string;
  nextLabel?: string;
  /** Figma: slot — картки каруселі (ігри, події, банери). */
  children: ReactNode;
}

const Root = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
`;

/** Figma: _block-title — 32px, між частинами 12px; у width=fill — відступ 8px з боків. */
const Header = styled.div<{ $fill: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  min-height: ${({ theme }) => theme.size['32']};
  ${({ $fill, theme }) => $fill && css`padding: 0 ${theme.size['8']};`}
`;

const Heading = styled.h2`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  color: ${({ theme }) => theme.content.usual.accent};

  [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
    /* Figma: іконка заголовка брендова. */
    color: ${({ theme }) => theme.content.usual.brand};
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }

  [data-text] {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
`;

// Figma: mask-gradient — 64px затухання з боку, де ще є картки.
const FADE = 64;

const Track = styled.div<{ $fadeStart: boolean; $fadeEnd: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;
  overscroll-behavior-x: contain;

  &::-webkit-scrollbar {
    display: none;
  }

  & > * {
    flex-shrink: 0;
    scroll-snap-align: start;
  }

  ${({ $fadeStart, $fadeEnd }) =>
    ($fadeStart || $fadeEnd) &&
    css`
      mask-image: linear-gradient(
        to right,
        ${$fadeStart ? 'transparent' : '#000'},
        #000 ${$fadeStart ? FADE : 0}px,
        #000 calc(100% - ${$fadeEnd ? FADE : 0}px),
        ${$fadeEnd ? 'transparent' : '#000'}
      );
    `}

  @media (prefers-reduced-motion: reduce) {
    scroll-behavior: auto;
  }
`;

/** Figma: pagination — 32px, стрілки по краях, позиція по центру; у width=fill — відступ 8px з боків. */
const Pagination = styled.div<{ $fill: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  ${({ $fill, theme }) => $fill && css`padding: 0 ${theme.size['8']};`}
`;

const Dots = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Figma: slider-position — поточна 48×6 brand, інші 16×6 w-base. */
const Dot = styled.span<{ $active: boolean }>`
  width: ${({ theme, $active }) => ($active ? `calc(${theme.size['40']} + ${theme.size['8']})` : theme.size['16'])};
  height: 6px;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme, $active }) => ($active ? theme.bg.action.brand : theme.bg.action['w-base'])};
  transition: width 0.2s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/**
 * Блок-карусель із заголовком: «Популярні ігри», «Топ-події». Figma: «🧩 Components» → content-box (21617:11802).
 * Картки гортаються пальцем, колесом, Tab і стрілками під блоком; затухання — з того боку, де ще є картки.
 */
export function ContentBox({
  title,
  icon,
  onShowAll,
  showAllLabel = 'Усі',
  actions,
  pagination = true,
  fill = false,
  headingLevel = 2,
  prevLabel = 'Попередні',
  nextLabel = 'Наступні',
  children,
  ...rest
}: ContentBoxProps) {
  const headingId = useId();
  // Елемент у стані, а не в ref, — так ефект підписується, щойно він з'явиться (правила React Compiler).
  const [track, setTrack] = useState<HTMLDivElement | null>(null);
  const [state, setState] = useState({ page: 0, pages: 1, start: false, end: false });

  // Міряємо до відмальовування: інакше перший кадр — без рядка пагінації, і все нижче блоку підстрибує, коли він з'являється.
  useLayoutEffect(() => {
    if (!track) return;
    const update = () => {
      const width = track.clientWidth || 1;
      const max = track.scrollWidth - width;
      setState({
        pages: Math.max(1, Math.ceil(track.scrollWidth / width - 0.01)),
        page: max <= 0 ? 0 : Math.round((track.scrollLeft / max) * (Math.ceil(track.scrollWidth / width - 0.01) - 1)),
        // Допуск 1px: дробові ширини після масштабування.
        start: track.scrollLeft > 1,
        end: track.scrollLeft < max - 1,
      });
    };
    update();
    track.addEventListener('scroll', update, { passive: true });
    // jsdom і старі браузери без ResizeObserver — лише прокрутка.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(track);
    return () => {
      track.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [track, children]);

  const scrollPage = (direction: 1 | -1) => track?.scrollBy({ left: direction * track.clientWidth, behavior: 'smooth' });

  return (
    <Root aria-labelledby={headingId} {...rest}>
      <Header $fill={fill}>
        <Heading as={`h${headingLevel}`} id={headingId}>
          {icon && (
            <span data-icon aria-hidden>
              {icon}
            </span>
          )}
          <span data-text>{title}</span>
        </Heading>
        {actions}
        {onShowAll && <RoundedButton onClick={onShowAll}>{showAllLabel}</RoundedButton>}
      </Header>
      <Track ref={setTrack} $fadeStart={state.start} $fadeEnd={state.end}>
        {children}
      </Track>
      {pagination && state.pages > 1 && (
        <Pagination $fill={fill}>
          <Button variant="tertiary" size="md" icon={<ChevronLeftIcon />} aria-label={prevLabel} disabled={!state.start} onClick={() => scrollPage(-1)} />
          <Dots aria-hidden>
            {Array.from({ length: state.pages }, (_, i) => (
              <Dot key={i} $active={i === state.page} />
            ))}
          </Dots>
          <Button variant="tertiary" size="md" icon={<ChevronRightIcon />} aria-label={nextLabel} disabled={!state.end} onClick={() => scrollPage(1)} />
        </Pagination>
      )}
    </Root>
  );
}
