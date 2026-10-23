'use client';

import { useId, type HTMLAttributes, type ReactNode } from 'react';
import styled from 'styled-components';

export type ProgressSize = 'md' | 'mini';

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma: progress-percentage — значення від 0 до max. У Figma кроки по 10%, у коді — будь-яке. */
  value: number;
  max?: number;
  /** Figma: progress-bar — 4px, світле заповнення; progress-mini — 2px, сіре заповнення. */
  size?: ProgressSize;
  /** Назва для скринрідера, якщо поруч немає підпису (у ProgressWidget — заголовок). */
  'aria-label'?: string;
}

/** Figma: доріжка bg/action/w-base, заокруглення 8px; заповнення — feedback/neutral (md) або palette grey/400 (mini). */
const Track = styled.div<{ $size: ProgressSize }>`
  overflow: hidden;
  height: ${({ theme, $size }) => ($size === 'mini' ? theme.size['2'] : theme.size['4'])};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action['w-base']};
`;

const Fill = styled.div<{ $size: ProgressSize }>`
  height: 100%;
  border-radius: ${({ theme, $size }) => ($size === 'mini' ? 0 : theme.rounded.m)};
  /* Figma progress-mini: «➕ request/elev/400» — у код не вивантажували, це палітра grey/400. */
  background: ${({ theme, $size }) => ($size === 'mini' ? theme.color.palette.grey['400'] : theme.bg.marker.feedback.neutral)};
  transition: width 0.3s ease;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

/**
 * Смуга прогресу. Figma: «🧩 Components» → progress-bar (9921:12820), progress-mini (23135:16555).
 * role="progressbar" з aria-valuenow / min / max.
 */
export function ProgressBar({ value, max = 100, size = 'md', ...rest }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max);
  return (
    <Track role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={clamped} $size={size} {...rest}>
      <Fill $size={size} style={{ width: `${(clamped / max) * 100}%` }} />
    </Track>
  );
}

export interface ProgressWidgetProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: title — назва прогресу: «Відіграш бонусу». */
  title: ReactNode;
  /** Figma: trailing-value — значення праворуч: «750 / 1000 ₴». */
  trailingValue?: ReactNode;
  /** Figma: `👀 description`. */
  description?: ReactNode;
  value: number;
  max?: number;
}

const Widget = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['4']};
`;

const Head = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};

  [data-value] {
    flex-shrink: 0;
    color: ${({ theme }) => theme.content.usual.regular};
    text-align: right;
  }
`;

const Description = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.caption['10-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/**
 * Прогрес із підписами: відіграш бонусу, рівень програми лояльності.
 * Figma: «🧩 Components» → progress/progress-widget (9882:27). Смуга названа заголовком і описана описом.
 */
export function ProgressWidget({ title, trailingValue, description, value, max = 100, ...rest }: ProgressWidgetProps) {
  const id = useId();
  return (
    <Widget {...rest}>
      <Head>
        <span id={`${id}-title`}>{title}</span>
        {trailingValue !== undefined && <span data-value>{trailingValue}</span>}
      </Head>
      <ProgressBar
        value={value}
        max={max}
        aria-labelledby={`${id}-title`}
        aria-valuetext={typeof trailingValue === 'string' ? trailingValue : undefined}
        aria-describedby={description ? `${id}-description` : undefined}
      />
      {description && <Description id={`${id}-description`}>{description}</Description>}
    </Widget>
  );
}
