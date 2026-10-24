import type { Meta, StoryObj } from '@storybook/react-vite';
import { matrixParameters } from '../../storybook/helpers';
import { designedTransactions, transactionColumns, transactionRows } from '../../storybook/mock/transactions';
import { EmptyState } from '../EmptyState/EmptyState';
import { Pagination } from './Pagination';
import { Table } from './Table';

type Args = { width: 'desktop' | 'mobile'; rows: number; pagination: boolean };

// Ширини з Figma: таблиця 1008, картка 328.
const WIDTH = { desktop: 1008, mobile: 328 } as const;

const meta = {
  title: 'Organisms/Table',
  args: { width: 'desktop', rows: designedTransactions.length, pagination: true },
  argTypes: {
    width: { control: 'inline-radio', options: ['desktop', 'mobile'], description: 'Ширина контейнера: desktop — таблиця (1008), mobile — картки (328)' },
    rows: { control: { type: 'range', min: 0, max: designedTransactions.length }, description: 'Кількість записів; 0 — порожній стан (EmptyState)' },
    pagination: { control: 'boolean', description: 'Pagination під таблицею' },
  },
  parameters: {
    docs: {
      // Динамічний JSX-код зависає на вкладених елементах у рядках — показуємо код історії.
      source: { type: 'code' },
      description: {
        component:
          'Figma: «Депозит / Каса / S2P» → transactions (9194:5108). Організм лише збирає частини: Header cell, Row і Sub-row (таблиця), Card row (вузький контейнер). Статуси й дії налаштовуються в історіях Row, Sub-row і Card row. Поки не в «🧩 Components».',
      },
    },
  },
  render: ({ width, rows, pagination }) => (
    <div style={{ display: 'grid', gap: 'var(--size-16)', width: '100%', maxWidth: WIDTH[width] }}>
      <Table
        caption="Transactions"
        columns={transactionColumns}
        rows={transactionRows.slice(0, rows)}
        empty={<EmptyState title="No transactions yet" subtitle="Your deposits and withdrawals will appear here." />}
      />
      {pagination && rows > 0 && <Pagination label="1–10" hasPrev={false} prevLabel="Previous page" nextLabel="Next page" />}
    </div>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Вузький контейнер (328): картки. */
export const Mobile: Story = { args: { width: 'mobile' } };

/** Усі комбінації з Figma: таблиця (1008) і картки (328). */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-24)', alignItems: 'flex-start' }}>
      <div style={{ width: WIDTH.desktop, maxWidth: '100%' }}>
        <Table caption="Transactions" columns={transactionColumns} rows={transactionRows} />
      </div>
      <div style={{ width: WIDTH.mobile }}>
        <Table caption="Transactions" columns={transactionColumns} rows={transactionRows} />
      </div>
    </div>
  ),
};
