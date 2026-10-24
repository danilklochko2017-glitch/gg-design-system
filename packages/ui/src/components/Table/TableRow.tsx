'use client';

import type { ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { toneStyles, type TableColumn, type TableRowTone } from './table-shared';

export interface TableRowProps {
  columns: TableColumn[];
  cells: Record<string, ReactNode>;
  tone?: TableRowTone;
  /** Лінія знизу: ні, якщо під рядком іде підрядок. */
  divider?: boolean;
}

export interface TableSubRowProps {
  /** Скільки колонок займає підрядок — зазвичай усі. */
  colSpan: number;
  /** Пояснення: що сталося і що зробити. */
  note?: ReactNode;
  /** Дія праворуч — Button md або стан «Canceling…». */
  action?: ReactNode;
  tone?: TableRowTone;
}

const Tr = styled.tr<{ $tone?: TableRowTone; $divider: boolean }>`
  ${toneStyles}
  ${({ $divider, theme }) => $divider && css`box-shadow: inset 0 -1px 0 ${theme.border.usual['w-base']};`}
`;

// Figma content: відступ 12 / 16, по центру висоти.
const Td = styled.td<{ $align: 'start' | 'end' }>`
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  text-align: ${({ $align }) => ($align === 'end' ? 'right' : 'left')};
  vertical-align: middle;
`;

// Figma sub-row: відступ 4 згори, 12 знизу, 16 з боків; текст M-14 сірий ліворуч, дія праворуч.
const NoteCell = styled.td`
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['16']} ${theme.size['12']}`};
`;

const Note = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['12']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

/** Рядок таблиці: комірки за колонками. Figma: «Депозит / Каса / S2P» → table row (9111:28982). */
export function TableRow({ columns, cells, tone, divider = true }: TableRowProps) {
  return (
    <Tr $tone={tone} $divider={divider}>
      {columns.map((c) => (
        <Td key={c.key} $align={c.align ?? 'start'}>
          {cells[c.key]}
        </Td>
      ))}
    </Tr>
  );
}

/** Підрядок під рядком: пояснення й дія. Figma: «Депозит / Каса / S2P» → sub-row (9111:28983). */
export function TableSubRow({ colSpan, note, action, tone }: TableSubRowProps) {
  return (
    <Tr $tone={tone} $divider>
      <NoteCell colSpan={colSpan}>
        <Note>
          <span>{note}</span>
          {action}
        </Note>
      </NoteCell>
    </Tr>
  );
}
