'use client';

import { Fragment, type HTMLAttributes, type ReactNode } from 'react';
import styled from 'styled-components';
import { TableCardRow } from './TableCardRow';
import { TableHeaderCell } from './TableHeaderCell';
import { TableRow, TableSubRow } from './TableRow';
import type { TableColumn, TableRowData } from './table-shared';

export type { TableCellTone, TableColumn, TableRowData, TableRowTone } from './table-shared';

export interface TableProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: TableColumn[];
  rows: TableRowData[];
  /** Назва таблиці для скринрідера: «Історія транзакцій». */
  caption: string;
  /** Вміст, коли рядків немає — зазвичай EmptyState. */
  empty?: ReactNode;
}

// Figma «Депозит / Каса / S2P»: таблиця на bg/surface/base поверх темнішої сторінки (sunken-2).
// Вузький контейнер (< 40em) — список карток (card row) замість таблиці.
const NARROW = '(max-width: 40em)';

const Wrap = styled.div`
  container-type: inline-size;
  width: 100%;
`;

const Grid = styled.table`
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  background: ${({ theme }) => theme.bg.surface.base};

  @container ${NARROW} {
    display: none;
  }
`;

const Caption = styled.caption`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

const Cards = styled.ul`
  display: none;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  margin: 0;
  padding: 0;

  @container ${NARROW} {
    display: flex;
  }
`;

/**
 * Таблиця даних: шапка (TableHeaderCell), рядки (TableRow) з підрядками (TableSubRow); на вузькому контейнері — картки (TableCardRow).
 * Комірки — TableCell і TableStatusIcon. Figma: «Депозит / Каса / S2P» → transactions (9194:5108). Поки не в «🧩 Components».
 */
export function Table({ columns, rows, caption, empty, ...rest }: TableProps) {
  if (!rows.length && empty) return <Wrap {...rest}>{empty}</Wrap>;
  return (
    <Wrap {...rest}>
      <Grid>
        <Caption>{caption}</Caption>
        <colgroup>
          {columns.map((c) => (
            <col key={c.key} style={c.width ? { width: c.width } : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr>
            {columns.map((c) => (
              <TableHeaderCell key={c.key} align={c.align} srLabel={c.srHeader}>
                {c.header}
              </TableHeaderCell>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const sub = Boolean(row.note || row.action);
            return (
              <Fragment key={row.id}>
                <TableRow columns={columns} cells={row.cells} tone={row.tone} divider={!sub} />
                {sub && <TableSubRow colSpan={columns.length} note={row.note} action={row.action} tone={row.tone} />}
              </Fragment>
            );
          })}
        </tbody>
      </Grid>
      {/* role="list" явно: Safari прибирає семантику списку з list-style: none. */}
      <Cards role="list" aria-label={caption}>
        {rows.map((row) => (
          <TableCardRow key={row.id} columns={columns} row={row} />
        ))}
      </Cards>
    </Wrap>
  );
}
