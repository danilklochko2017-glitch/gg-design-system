import { fireEvent, render, screen, within } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Pagination } from './Pagination';
import { Table } from './Table';
import { TableCell } from './TableCell';
import { TableStatusIcon } from './TableStatusIcon';

const columns = [
  { key: 'status', srHeader: 'Статус', width: '64px' },
  { key: 'type', header: 'Тип' },
  { key: 'sum', header: 'Сума', align: 'end' as const },
];

describe('Table', () => {
  it('семантична таблиця: назва, заголовки колонок, підрядок з дією', () => {
    render(
      <Table
        caption="Транзакції"
        columns={columns}
        rows={[
          {
            id: '1',
            tone: 'warning',
            cells: { status: <TableStatusIcon tone="warning" icon={<svg />} label="Очікує" />, type: <TableCell primary="Депозит" secondary="Картка" />, sum: '324 ₴' },
            note: 'Підтвердьте метод',
            action: <button type="button">Підтвердити</button>,
          },
        ]}
      />,
      { wrapper: DSProvider },
    );
    const table = screen.getByRole('table', { name: 'Транзакції' });
    expect(within(table).getAllByRole('columnheader').map((h) => h.textContent)).toEqual(['Статус', 'Тип', 'Сума']);
    expect(within(table).getByRole('img', { name: 'Очікує' })).toBeInTheDocument();
    expect(within(table).getByText('Підтвердьте метод').closest('td')).toHaveAttribute('colspan', '3');
  });

  it('картки для вузького контейнера: шапка з mobile=top, коротший вміст з mobileCells', () => {
    const { container } = render(
      <Table
        caption="Транзакції"
        columns={[
          { key: 'date', header: 'Дата', mobile: 'top' },
          { key: 'type', header: 'Тип' },
        ]}
        rows={[{ id: '1', cells: { date: '22.04.2025', type: 'Депозит' }, mobileCells: { date: 'Apr 22' }, note: 'Пояснення' }]}
      />,
      { wrapper: DSProvider },
    );
    // Список карток прихований на широкому контейнері (display: none) — беремо його напряму.
    const cards = container.querySelector<HTMLElement>('[role=list][aria-label="Транзакції"]')!;
    expect(within(cards).getByText('Apr 22')).toBeInTheDocument();
    expect(within(cards).queryByText('22.04.2025')).not.toBeInTheDocument();
    expect(within(cards).getByText('Пояснення')).toBeInTheDocument();
  });

  it('порожній стан замість таблиці', () => {
    render(<Table caption="Транзакції" columns={columns} rows={[]} empty={<p>Порожньо</p>} />, { wrapper: DSProvider });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getByText('Порожньо')).toBeInTheDocument();
  });
});

describe('Pagination', () => {
  it('стрілки недоступні на краях', () => {
    const onNext = vi.fn();
    render(<Pagination label="1–10" hasPrev={false} onNext={onNext} />, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Попередня сторінка' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Наступна сторінка' }));
    expect(onNext).toHaveBeenCalledOnce();
  });
});
