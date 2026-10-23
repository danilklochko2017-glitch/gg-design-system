'use client';

import { Children, useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons/icons.generated';

// ——— SliderDots (slider/slider-dots) ———

export interface SliderDotsProps extends HTMLAttributes<HTMLDivElement> {
  count: number;
  /** Індекс поточного слайда. */
  active: number;
}

/** Figma: slider-dots — крапки 4px через 4px; поточна біла, решта — w-active (білий 16%). */
const Dots = styled.div`
  display: inline-flex;
  gap: ${({ theme }) => theme.size['4']};
`;

const SmallDot = styled.span<{ $active: boolean }>`
  width: ${({ theme }) => theme.size['4']};
  height: ${({ theme }) => theme.size['4']};
  border-radius: 50%;
  background: ${({ theme, $active }) => ($active ? theme.color.white : theme.bg.action['w-active'])};
`;

/** Позиція в галереї картки (декоративна). Figma: «🧩 Components» → slider/slider-dots (23903:12355). */
export function SliderDots({ count, active, ...rest }: SliderDotsProps) {
  return (
    <Dots aria-hidden {...rest}>
      {Array.from({ length: count }, (_, i) => (
        <SmallDot key={i} $active={i === active} />
      ))}
    </Dots>
  );
}

// ——— Slider (slider/slider) ———

export interface SliderProps extends HTMLAttributes<HTMLElement> {
  /** Слайди — банери (картинки, посилання). */
  children: ReactNode;
  /** Назва каруселі для скринрідера: «Акції». */
  'aria-label': string;
  /** Автогортання, мс; 0 — вимкнено. Стоїть, поки курсор чи фокус на каруселі, і за prefers-reduced-motion. */
  autoplay?: number;
  /** Figma: `👀 chevron-icon-start / end` — стрілки по краях (з md). */
  arrows?: boolean;
  /** Figma: `👀 pagination` — позиція в правому нижньому куті. */
  pagination?: boolean;
  prevLabel?: string;
  nextLabel?: string;
}

/** Розміри рахуємо від ширини самої каруселі (container query): вузький банер на широкому екрані — мобільний вигляд, як у Figma. */
const Root = styled.section`
  position: relative;
  container-type: inline-size;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
`;

const Track = styled.div`
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  & > * {
    flex: 0 0 100%;
    scroll-snap-align: start;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (prefers-reduced-motion: reduce) {
    scroll-behavior: auto;
  }
`;

/** Figma: шеврон 24px білий, 12px від краю, по центру по висоті; у вузькій каруселі (mobile) немає. */
const ArrowButton = styled.button<{ $side: 'start' | 'end' }>`
  position: absolute;
  top: 50%;
  ${({ $side, theme }) => ($side === 'start' ? `left: ${theme.size['12']};` : `right: ${theme.size['12']};`)}
  display: none;
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.color.white};
  cursor: pointer;
  transform: translateY(-50%);

  svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
    /* Стрілка на фото — тінь, щоб було видно на світлих банерах. */
    filter: drop-shadow(0 0 2px rgb(0 0 0 / 48%));
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  @container (min-width: 48em) {
    display: block;
  }
`;

/** Figma: _slider/pagination-slider-mini — темна плашка surface/b-base, заокруглення 4px; desktop: відступ 12px, крапки 6px через 8px; mobile: 8px, 4px через 4px. */
const Mini = styled.div`
  position: absolute;
  right: ${({ theme }) => theme.size['8']};
  bottom: ${({ theme }) => theme.size['8']};
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['b-base']};
  --dot: ${({ theme }) => theme.size['4']};
  --bar: ${({ theme }) => theme.size['20']};

  @container (min-width: 48em) {
    right: ${({ theme }) => theme.size['12']};
    bottom: ${({ theme }) => theme.size['12']};
    gap: ${({ theme }) => theme.size['8']};
    --dot: 6px;
    --bar: ${({ theme }) => theme.size['32']};
  }
`;

/** Figma: поточна — 100%, далі від неї — прозоріші: 64%, 32%, 16%, 8%. */
const FADE = [1, 0.64, 0.32, 0.16, 0.08];

/**
 * Одна позиція: поточна — біла доріжка --bar, решта — крапки --dot.
 * Ті самі елементи лише змінюють ширину й прозорість (transition) — без стрибків при зміні слайда.
 */
const Dot = styled.span<{ $active: boolean; $distance: number }>`
  overflow: hidden;
  width: ${({ $active }) => ($active ? 'var(--bar)' : 'var(--dot)')};
  height: var(--dot);
  border-radius: 9999px;
  background: ${({ theme }) => theme.color.white};
  opacity: ${({ $distance }) => FADE[Math.min($distance, FADE.length - 1)]};
  transition:
    width 0.3s ease,
    opacity 0.3s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const fillUp = keyframes`
  from { width: 0; }
  to { width: 100%; }
`;

/** Figma: брендове заповнення поточної позиції (state=half). З автогортанням росте від 0 до 100% — це і є таймер слайда. */
const Fill = styled.span<{ $autoplay: number; $paused: boolean }>`
  display: block;
  width: 50%;
  height: 100%;
  border-radius: inherit;
  background: ${({ theme }) => theme.content.usual.brand};
  ${({ $autoplay, $paused }) =>
    $autoplay > 0 &&
    css`
      animation: ${fillUp} ${$autoplay}ms linear forwards;
      animation-play-state: ${$paused ? 'paused' : 'running'};
    `}

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

/**
 * Банер-карусель. Figma: «🧩 Components» → slider/slider (17048:1714).
 * Гортається пальцем, колесом, стрілками; автогортання стоїть під курсором, у фокусі й за prefers-reduced-motion (WCAG 2.2.2).
 * Шаблон WAI-ARIA carousel: секція з aria-roledescription, слайди — групи «N з M».
 */
export function Slider({
  children,
  autoplay = 0,
  arrows = true,
  pagination = true,
  prevLabel = 'Попередній слайд',
  nextLabel = 'Наступний слайд',
  ...rest
}: SliderProps) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [track, setTrack] = useState<HTMLDivElement | null>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Поточний слайд — за прокруткою (палець, колесо, Tab), але лише коли вона зупинилась:
  // під час плавного гортання (особливо з останнього на перший) індекс інакше проскакував би всі слайди між ними.
  useEffect(() => {
    if (!track) return;
    let timer = 0;
    const settle = () => setIndex(Math.round(track.scrollLeft / (track.clientWidth || 1)));
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(settle, 120);
    };
    track.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      track.removeEventListener('scroll', onScroll);
    };
  }, [track]);

  const go = (i: number) => {
    if (!track) return;
    const next = (i + count) % count;
    track.scrollTo({ left: next * track.clientWidth });
    setIndex(next);
  };

  // Автогортання веде сама анімація заповнення: коли вона дійшла до кінця — наступний слайд.
  // Пауза (курсор, фокус) зупиняє анімацію й таймер разом; за prefers-reduced-motion анімації немає — і автогортання теж.
  const autoplayOn = autoplay > 0 && count > 1;

  return (
    <Root
      aria-roledescription="карусель"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      {...rest}
    >
      <Track ref={setTrack} aria-live={autoplay && !paused ? 'off' : 'polite'}>
        {slides.map((slide, i) => (
          <div key={i} role="group" aria-roledescription="слайд" aria-label={`${i + 1} з ${count}`}>
            {slide}
          </div>
        ))}
      </Track>
      {arrows && count > 1 && (
        <>
          <ArrowButton type="button" $side="start" aria-label={prevLabel} onClick={() => go(index - 1)}>
            <ChevronLeftIcon aria-hidden />
          </ArrowButton>
          <ArrowButton type="button" $side="end" aria-label={nextLabel} onClick={() => go(index + 1)}>
            <ChevronRightIcon aria-hidden />
          </ArrowButton>
        </>
      )}
      {count > 1 && (pagination || autoplayOn) && (
        // Без пагінації позиція лише невидима: її анімація й далі відміряє автогортання (display: none зупинив би її).
        <Mini aria-hidden style={pagination ? undefined : { visibility: 'hidden' }}>
          {slides.map((_, i) => (
            <Dot key={i} $active={i === index} $distance={Math.abs(i - index)}>
              {i === index && (
                <Fill
                  // Новий ключ на кожен слайд — анімація заповнення починається з нуля.
                  key={index}
                  $autoplay={autoplayOn ? autoplay : 0}
                  $paused={paused}
                  onAnimationEnd={() => go(index + 1)}
                />
              )}
            </Dot>
          ))}
        </Mini>
      )}
    </Root>
  );
}
