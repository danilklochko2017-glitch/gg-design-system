'use client';

import { useEffect, useState, type HTMLAttributes } from 'react';
import styled from 'styled-components';

export type TimeBarDevice = 'desktop' | 'mobile';

export interface TimeBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma: device — mobile (відступ 8) чи desktop (відступ 72). */
  device?: TimeBarDevice;
  /** Фіксований час (історії, тести); без нього — поточний час, щосекунди. */
  time?: Date;
}

/** Час у форматі продукту: 19:41:50. */
const format = (d: Date) => [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':');

/**
 * Figma: time-bar (16707:692) — смуга 16 з поточним часом, caption/10 base, content/usual/regular.
 * Тло — як у шапки (layout/canvas), щоб годинник і шапка були однією смугою. У Figma на mobile шрифт 8px —
 * токена такого немає, тож caption/10, як на desktop.
 */
const Root = styled.div<{ $device: TimeBarDevice }>`
  display: flex;
  align-items: center;
  height: ${({ theme }) => theme.size['16']};
  padding-left: ${({ theme, $device }) => ($device === 'desktop' ? `calc(${theme.size['40']} + ${theme.size['32']})` : theme.size['8'])};
  overflow: hidden;
  background: ${({ theme }) => theme.layout.canvas};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.caption['10-base']};
  white-space: nowrap;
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
