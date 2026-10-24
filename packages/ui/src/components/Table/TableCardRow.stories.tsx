import type { Meta, StoryObj } from '@storybook/react-vite';
import { matrixParameters } from '../../storybook/helpers';
import { contentArgTypes, statusArgTypes, subRowArgTypes, transactionDefaults, type TransactionArgs } from '../../storybook/mock/transaction-args';
import { designedTransactions, transactionColumns, transactionRow } from '../../storybook/mock/transactions';
import { TableCardRow } from './TableCardRow';
import { CardList } from './story-frames';

const meta = {
  title: 'Molecules/Table/Card row',
  args: { ...transactionDefaults },
  argTypes: { ...statusArgTypes, ...subRowArgTypes, ...contentArgTypes },
  parameters: {
    docs: {
      source: { type: 'code' },
      description: {
        component: 'Figma: «Депозит / Каса / S2P» → card row (9227:65115): запис таблиці на вузькому екрані — шапка (дата, Copy ID), основний рядок, пояснення з дією на всю ширину. Поки не в «🧩 Components».',
      },
    },
  },
  render: (args) => (
    <CardList>
      <TableCardRow columns={transactionColumns} row={transactionRow({ id: 'card', ...args })} />
    </CardList>
  ),
} satisfies Meta<TransactionArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma card row: warning, rejected, success, withdrawal hold, neutral, canceling. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-24)', alignItems: 'flex-start' }}>
      {designedTransactions.map(({ title, ...o }) => (
        <div key={title} style={{ display: 'grid', gap: 'var(--size-8)' }}>
          <p style={{ margin: 0, color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)' }}>{title}</p>
          <CardList>
            <TableCardRow columns={transactionColumns} row={transactionRow({ id: title, ...o })} />
          </CardList>
        </div>
      ))}
    </div>
  ),
};
