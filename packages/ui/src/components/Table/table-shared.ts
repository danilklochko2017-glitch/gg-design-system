import type { ReactNode } from 'react';
import styled, { css } from 'styled-components';

// Спільне для частин таблиці: типи колонок і рядків, підсвітка, приховування для скринрідера.

/** Підсвітка рядка, що потребує дії гравця. */
export type TableRowTone = 'warning';
/** Колір стану в комірці: статус транзакції, ліміту тощо. */
export type TableCellTone = 'success' | 'warning' | 'error';

export interface TableColumn {
  key: string;
  /** Заголовок колонки. Порожній — колонка без назви (іконка, кнопка); для скринрідера тоді потрібен srHeader. */
  header?: ReactNode;
  /** Назва для скринрідера, коли видимого заголовка немає. */
  srHeader?: string;
  /** Ширина: «64px», «20%». Без неї колонка ділить залишок. */
  width?: string;
  align?: 'start' | 'end';
  /**
   * Місце комірки в картці (Figma: card row): top — шапка ліворуч (дата), top-end — шапка праворуч (Copy ID),
   * main — основний рядок (за замовчуванням), hidden — не показувати.
   */
  mobile?: 'top' | 'top-end' | 'main' | 'hidden';
}

export interface TableRowData {
  id: string;
  cells: Record<string, ReactNode>;
  /** Інший вміст комірок у картці: коротша дата «Apr 22 / 12:28» тощо. */
  mobileCells?: Record<string, ReactNode>;
  /** Підрядок: пояснення, що сталося і що зробити. */
  note?: ReactNode;
  /** Дія в підрядку — зазвичай Button md. У картці — на всю ширину. */
  action?: ReactNode;
  tone?: TableRowTone;
}

/** Приглушений колір стану поверх фону таблиці. */
export const toneStyles = css<{ $tone?: TableRowTone }>`
  ${({ $tone, theme }) => $tone === 'warning' && css`background: ${theme.bg.marker.feedback['warning-subtle']};`}
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
