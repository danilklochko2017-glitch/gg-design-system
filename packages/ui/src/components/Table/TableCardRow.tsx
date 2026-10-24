'use client';

import { Fragment, type LiHTMLAttributes } from 'react';
import styled from 'styled-components';
import { toneStyles, type TableColumn, type TableRowData, type TableRowTone } from './table-shared';

export interface TableCardRowProps extends Omit<LiHTMLAttributes<HTMLLIElement>, 'children'> {
  columns: TableColumn[];
  row: TableRowData;
}

// Картка: base, rounded S; частини розділені лінією w-base, підсвітка — на кожній частині.
const Card = styled.li`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface.base};
  list-style: none;

  & > * + * {
    box-shadow: inset 0 1px 0 ${({ theme }) => theme.border.usual['w-base']};
  }
`;

// Шапка: дата S-12 сіра ліворуч, Copy ID праворуч; відступ 8 / 16.
const Top = styled.div<{ $tone?: TableRowTone }>`
  ${toneStyles}
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['16']}`};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

const Main = styled.div<{ $tone?: TableRowTone }>`
  ${toneStyles}
  display: flex;
  align-items: center;
`;

// Іконка стану — з відступом 16, текстові комірки — 12 / 16.
const Cell = styled.div<{ $align: 'start' | 'end'; $grow: boolean }>`
  flex: ${({ $grow }) => ($grow ? '1 1 0' : '0 0 auto')};
  min-width: 0;
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  text-align: ${({ $align }) => ($align === 'end' ? 'right' : 'left')};

  &:has(> [role='img']:only-child) {
    padding: ${({ theme }) => theme.size['16']};
  }
`;

// Низ: пояснення S-12 сіре, дія на всю ширину; відступ 16, між ними 12.
const Note = styled.div<{ $tone?: TableRowTone }>`
  ${toneStyles}
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['16']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  & > [data-action] > * {
    width: 100%;
  }
`;

/**
 * Запис таблиці карткою (вузький екран): шапка з колонок mobile=top / top-end, основний рядок, пояснення з дією.
 * Figma: «Депозит / Каса / S2P» → card row (9227:65115).
 */
export function TableCardRow({ columns, row, ...rest }: TableCardRowProps) {
  const place = (where: NonNullable<TableColumn['mobile']>) => columns.filter((c) => (c.mobile ?? 'main') === where);
  const cell = (key: string) => row.mobileCells?.[key] ?? row.cells[key];
  const top = place('top');
  const topEnd = place('top-end');
  return (
    <Card {...rest}>
      {top.length + topEnd.length > 0 && (
        <Top $tone={row.tone}>
          <span>
            {top.map((c) => (
              <Fragment key={c.key}>{cell(c.key)}</Fragment>
            ))}
          </span>
          <span>
            {topEnd.map((c) => (
              <Fragment key={c.key}>{cell(c.key)}</Fragment>
            ))}
          </span>
        </Top>
      )}
      <Main $tone={row.tone}>
        {place('main').map((c, i) => (
          <Cell key={c.key} $align={c.align ?? 'start'} $grow={i > 0}>
            {cell(c.key)}
          </Cell>
        ))}
      </Main>
      {(row.note || row.action) && (
        <Note $tone={row.tone}>
          {row.note && <span>{row.note}</span>}
          {row.action && <div data-action>{row.action}</div>}
        </Note>
      )}
    </Card>
  );
}
