import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { TableCardRow } from './TableCardRow';
import { TableCell } from './TableCell';
import { TableHeaderCell } from './TableHeaderCell';
import { TableRow, TableSubRow } from './TableRow';
import { TableStatusIcon } from './TableStatusIcon';

const columns = [
  { key: 'date', header: 'Дата', mobile: 'top' as const },
  { key: 'type', header: 'Тип' },
  { key: 'id', srHeader: 'ID', mobile: 'top-end' as const },
];

const inTable = (children: ReactNode) => (
  <table>
    <tbody>{children}</tbody>
  </table>
);

describe('Частини таблиці', () => {
  it('Status icon — зображення зі станом для скринрідера', () => {
    render(<TableStatusIcon tone="error" icon={<svg />} label="Відхилено" />, { wrapper: DSProvider });
    expect(screen.getByRole('img', { name: 'Відхилено' })).toBeInTheDocument();
  });

  it('Cell — значення й пояснення', () => {
    render(<TableCell primary="324 ₴" secondary="Успішно" tone="success" />, { wrapper: DSProvider });
    expect(screen.getByText('324 ₴')).toBeInTheDocument();
    expect(screen.getByText('Успішно')).toBeInTheDocument();
  });

  it('Header cell без тексту — назва лише для скринрідера', () => {
    render(
      <table>
        <thead>
          <tr>
            <TableHeaderCell srLabel="ID транзакції" />
          </tr>
        </thead>
      </table>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('columnheader', { name: 'ID транзакції' })).toHaveAttribute('scope', 'col');
  });

  it('Row — комірки за колонками; Sub-row — на всю ширину', () => {
    render(inTable(<><TableRow columns={columns} cells={{ date: '22.04', type: 'Депозит', id: 'Copy' }} /><TableSubRow colSpan={3} note="Пояснення" action={<button type="button">Дія</button>} /></>), {
      wrapper: DSProvider,
    });
    expect(screen.getAllByRole('cell').map((c) => c.textContent)).toEqual(['22.04', 'Депозит', 'Copy', 'ПоясненняДія']);
    expect(screen.getByText('Пояснення').closest('td')).toHaveAttribute('colspan', '3');
  });

  it('Card row — шапка з top / top-end, коротший вміст з mobileCells', () => {
    const { container } = render(
      <ul>
        <TableCardRow columns={columns} row={{ id: '1', cells: { date: '22.04.2025', type: 'Депозит', id: 'Copy' }, mobileCells: { date: 'Apr 22' }, note: 'Пояснення' }} />
      </ul>,
      { wrapper: DSProvider },
    );
    const card = container.querySelector('li')!;
    expect(card.textContent).toContain('Apr 22');
    expect(card.textContent).not.toContain('22.04.2025');
    expect(card.firstElementChild?.textContent).toBe('Apr 22Copy');
  });
});
