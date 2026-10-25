'use client';

import { useEffect, useState, type HTMLAttributes } from 'react';
import styled from 'styled-components';

export type TimeBarDevice = 'desktop' | 'mobile';

export interface TimeBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma: device — mobile (горизонтальна смуга, відступ 8) чи desktop (вертикальна смуга біля лівого краю, час за 72 від низу). */
  device?: TimeBarDevice;
  /** Фіксований час (історії, тести); без нього — поточний час, щосекунди. */
  time?: Date;
}

/** Час у форматі продукту: 19:41:50. */
const format = (d: Date) => [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');

/**
 * Figma: time-bar (16707:692) — смуга 16 з поточним часом, caption/10 base, content/usual/regular.
 * Тло прозоре — годинник завжди збігається з тим, що під ним (шапка, Tab bar, сторінка).
 * Desktop — як у макетах (time-bar повернутий на 90°): вертикальна смуга, текст знизу вгору, за 72 від низу.
 * У Figma на mobile шрифт 8px — токена такого немає, тож caption/10, як на desktop.
 */
const Root = styled.div<{ $device: TimeBarDevice }>`
  display: flex;
  align-items: center;
  overflow: hidden;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.caption['10-base']};
  white-space: nowrap;
  ${({ $device, theme }) =>
    $device === 'desktop'
      ? `
    width: ${theme.size['16']};
    padding-top: calc(${theme.size['40']} + ${theme.size['32']});
    writing-mode: vertical-rl;
    transform: rotate(180deg);
  `
      : `
    height: ${theme.size['16']};
    padding-left: ${theme.size['8']};
  `}
`;

/** Поточний годинник: перший тік — після монтування, щоб сервер і клієнт не розходились. */
function useClock(fixed?: Date): Date | null {
  const [now, setNow] = useState<Date | null>(fixed ?? null);
  useEffect(() => {
    if (fixed) return;
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [fixed]);
  return fixed ?? now;
}

/**
 * Смуга з поточним часом гравця. Mobile — над мобільною шапкою вебу й під Tab bar застосунку; desktop — у кутку сторінки.
 * Годинник тихий для скринрідера: щосекундні оновлення не оголошуються.
 */
export function TimeBar({ device = 'mobile', time, ...rest }: TimeBarProps) {
  const now = useClock(time);
  return (
    <Root $device={device} {...rest}>
      {now && <time dateTime={now.toISOString()}>{format(now)}</time>}
    </Root>
  );
}
