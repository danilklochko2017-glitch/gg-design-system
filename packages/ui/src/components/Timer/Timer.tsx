'use client';

import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { CalendarIcon, TimerIcon } from '../../icons/icons.generated';
import { Badge } from '../Badge/Badge';

// ——— Зворотний відлік ———

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Час вийшов. */
  expired: boolean;
}

const split = (ms: number): CountdownParts => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
    expired: total === 0,
  };
};

/** Зворотний відлік до endsAt, оновлюється щосекунди; onExpire — один раз, коли час вийшов. */
export function useCountdown(endsAt: Date | number, onExpire?: () => void): CountdownParts {
  const end = typeof endsAt === 'number' ? endsAt : endsAt.getTime();
  const [parts, setParts] = useState(() => split(end - Date.now()));

  useEffect(() => {
    const tick = () => {
      const next = split(end - Date.now());
      setParts(next);
      if (next.expired) {
        clearInterval(id);
        onExpire?.();
      }
    };
    const id = setInterval(tick, 1000);
    tick();
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [end]);

  return parts;
}

const pad = (n: number) => String(n).padStart(2, '0');

type Unit = 'days' | 'hours' | 'minutes' | 'seconds';
const UNITS: Unit[] = ['days', 'hours', 'minutes', 'seconds'];

// ——— TimerBig (timer/timer-big) ———

export interface TimerBigProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Момент завершення. */
  endsAt: Date | number;
  /** Figma: `👀 title` — підпис над таймером. */
  title?: ReactNode;
  /** Figma: color — gray (сірі комірки) або brand (брендові). */
  color?: 'gray' | 'brand';
  /** Figma: days / hours / minutes / seconds — які частини показувати. */
  units?: Unit[];
  /** Figma: `👀 subtitles` — підписи під комірками. */
  subtitles?: boolean;
  /** Тексти підписів під комірками. */
  labels?: Record<Unit, string>;
  onExpire?: () => void;
}

const Big = styled.div`
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

const BigTitle = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};
  text-align: center;
`;

const Row = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['8']};
`;

const UnitBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['2']};
`;

const Digits = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['2']};
`;

/** Figma: _time cell — відступи 4/8, заокруглення 2px, цифра text/L-16 strong. gray — raised-4, brand — o-active і брендова цифра. */
const Cell = styled.span<{ $brand: boolean }>`
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['8']}`};
  border-radius: ${({ theme }) => theme.rounded.xs};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  font-variant-numeric: tabular-nums;
  text-align: center;
  ${({ $brand, theme }) =>
    $brand
      ? css`
          background: ${theme.bg.action['o-active']};
          color: ${theme.content.usual.brand};
        `
      : css`
          background: ${theme.bg.action['raised-4']};
          color: ${theme.content.usual.accent};
        `}
`;

const UnitLabel = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Figma: двокрапка між комірками — S-12 strong сіра, відступ 6px згори (по центру комірки). */
const Colon = styled.span`
  padding: 6px 0;
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

const UK_LABELS: Record<Unit, string> = { days: 'Днів', hours: 'Годин', minutes: 'Хвилин', seconds: 'Секунд' };

/**
 * Великий таймер акції чи турніру. Figma: «🧩 Components» → timer/timer-big (21044:1162).
 * Коли час вийшов — нулі (state=expired). role="timer": скринрідер читає значення на запит, а не щосекунди.
 */
export function TimerBig({
  endsAt,
  title,
  color = 'gray',
  units = UNITS,
  subtitles = true,
  labels = UK_LABELS,
  onExpire,
  ...rest
}: TimerBigProps) {
  const parts = useCountdown(endsAt, onExpire);
  const shown = UNITS.filter((u) => units.includes(u));
  // «Днів: 1, годин: 12» — без узгодження числа зі словом («1 днів»).
  const summary = shown.map((u, i) => `${i === 0 ? labels[u] : labels[u].toLowerCase()}: ${parts[u]}`).join(', ');

  return (
    <Big {...rest}>
      {title && <BigTitle>{title}</BigTitle>}
      <Row role="timer" aria-label={summary}>
        {shown.map((unit, i) => (
          <Row key={unit} aria-hidden>
            {i > 0 && <Colon>:</Colon>}
            <UnitBox>
              <Digits>
                {pad(parts[unit])
                  .split('')
                  .map((digit, j) => (
                    <Cell key={j} $brand={color === 'brand'}>
                      {digit}
                    </Cell>
                  ))}
              </Digits>
              {subtitles && <UnitLabel>{labels[unit]}</UnitLabel>}
            </UnitBox>
          </Row>
        ))}
      </Row>
    </Big>
  );
}

// ——— TimerSmall (timer/timer-small) ———

export interface TimerSmallProps extends HTMLAttributes<HTMLDivElement> {
  endsAt: Date | number;
  /** Figma: color — white (фон surface/w-base) або dark (surface/b-raised, на картинках). */
  color?: 'white' | 'dark';
  /** Figma: `👀 text` — підпис перед часом: «До кінця:». */
  text?: ReactNode;
  units?: Unit[];
  /** Суфікси частин: у Figma «01d 23h 59m 59s». */
  suffixes?: Record<Unit, string>;
  onExpire?: () => void;
}

/** Figma: «пігулка» 16px, відступи 4/8, між іконкою й текстом 4px; текст S-12 strong; state=disable — приглушений. */
const Small = styled.div<{ $dark: boolean; $expired: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['8']}`};
  border-radius: ${({ theme }) => theme.rounded.xl};
  background: ${({ theme, $dark }) => ($dark ? theme.bg.surface['b-raised'] : theme.bg.surface['w-base'])};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  color: ${({ theme, $expired }) => ($expired ? theme.content.usual.disabled : theme.content.usual.accent)};

  & > svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Малий таймер на картці: «До кінця: 01d 23h 59m 59s». Figma: «🧩 Components» → timer/timer-small (22983:7158). */
export function TimerSmall({
  endsAt,
  color = 'white',
  text,
  units = UNITS,
  suffixes = { days: 'd', hours: 'h', minutes: 'm', seconds: 's' },
  onExpire,
  ...rest
}: TimerSmallProps) {
  const parts = useCountdown(endsAt, onExpire);
  const value = UNITS.filter((u) => units.includes(u))
    .map((u) => `${pad(parts[u])}${suffixes[u]}`)
    .join(' ');
  return (
    <Small role="timer" $dark={color === 'dark'} $expired={parts.expired} {...rest}>
      <TimerIcon aria-hidden />
      {text && <span>{text}</span>}
      <span>{value}</span>
    </Small>
  );
}

// ——— DateRange (timer/date-range) ———

export interface DateRangeProps extends HTMLAttributes<HTMLDivElement> {
  /** Текст періоду: «20.05 – 05.08» або «Період акції: 29.06.2026 – 06.07.2026». */
  children: ReactNode;
  /** Figma: type=full — повний текст сірим; preview — короткий білим. */
  full?: boolean;
  /** Figma: `👀 badge` — бейдж LIVE (лише у full). */
  live?: boolean;
  liveLabel?: string;
}

const Range = styled.div<{ $full: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme, $full }) => ($full ? theme.content.usual.regular : theme.content.usual.accent)};
`;

/** Figma: icon-box — коло raised-3 з відступом 4px, іконка календаря 16px. */
const CalendarBox = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  padding: ${({ theme }) => theme.size['4']};
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.action['raised-3']};
  color: ${({ theme }) => theme.content.usual.accent};

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Період дії акції. Figma: «🧩 Components» → timer/date-range (21046:1945). */
export function DateRange({ children, full = false, live = false, liveLabel = 'LIVE', ...rest }: DateRangeProps) {
  return (
    <Range $full={full} {...rest}>
      <CalendarBox aria-hidden>
        <CalendarIcon />
      </CalendarBox>
      <span>{children}</span>
      {full && live && (
        <Badge variant="error" size="xxs">
          {liveLabel}
        </Badge>
      )}
    </Range>
  );
}
