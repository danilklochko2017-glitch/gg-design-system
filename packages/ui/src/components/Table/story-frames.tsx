import type { ReactNode } from 'react';
import { transactionColumns } from '../../storybook/mock/transactions';

// Обгортки для історій частин таблиці: рядки й заголовки живуть лише в <table>, картки — у списку.

/**
 * Таблиця з фоном base, як у Table. columns — ширини колонок транзакцій (для повного рядка);
 * без них — одна колонка заданої ширини (для окремої комірки, інакше вона стискається до першої колонки 64px).
 */
export function RowFrame({ children, head, columns = true, width = 1008 }: { children?: ReactNode; head?: ReactNode; columns?: boolean; width?: number }) {
  return (
    <table style={{ width: '100%', maxWidth: width, tableLayout: 'fixed', borderCollapse: 'collapse', background: 'var(--bg-surface-base)' }}>
      {columns && (
        <colgroup>
          {transactionColumns.map((c) => (
            <col key={c.key} style={c.width ? { width: c.width } : undefined} />
          ))}
        </colgroup>
      )}
      {head && (
        <thead>
          <tr>{head}</tr>
        </thead>
      )}
      {children && <tbody>{children}</tbody>}
    </table>
  );
}

/** Список карток шириною 328, як у Figma. */
export function CardList({ children }: { children: ReactNode }) {
  return <ul style={{ display: 'grid', gap: 'var(--size-16)', width: 328, margin: 0, padding: 0 }}>{children}</ul>;
}
