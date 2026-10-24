import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { transactionActions } from '../../storybook/mock/transaction-args';
import { transactionColumns, transactionSubRow, type TransactionAction } from '../../storybook/mock/transactions';
import { RowFrame } from './story-frames';
import { TableSubRow } from './TableRow';

type Action = Exclude<TransactionAction, 'auto' | 'none'>;
const actions = transactionActions.filter((a): a is Action => a !== 'auto' && a !== 'none');

type Args = { action: Action; highlight: boolean; info: boolean };

const meta = {
  title: 'Molecules/Table/Sub-row',
  args: { action: 'verify-urgent', highlight: true, info: true },
  argTypes: {
    action: {
      control: 'select',
      options: actions,
      description: 'Figma sub-row: warning (verify-urgent, primary + «i»), verify (secondary), rejected (try-again), cancel witdrawal, cancel loading (canceling)',
    },
    highlight: { control: 'boolean', description: 'Підсвітка (як у рядка над ним)' },
    info: { control: 'boolean', if: { arg: 'action', eq: 'verify-urgent' }, description: 'Кнопка «i» з поясненням' },
  },
  parameters: {
    docs: {
      source: { type: 'code' },
      description: { component: 'Figma: «Депозит / Каса / S2P» → sub-row (9111:28983): пояснення ліворуч, дія праворуч. Поки не в «🧩 Components».' },
    },
  },
  render: ({ action, highlight, info }) => (
    <RowFrame>
      <TableSubRow colSpan={transactionColumns.length} tone={highlight ? 'warning' : undefined} {...transactionSubRow(action, info)} />
    </RowFrame>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Усі 5 варіантів підрядка з Figma. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {actions.map((action) => (
        <MatrixRow key={action} label={action}>
          <RowFrame>
            <TableSubRow colSpan={transactionColumns.length} tone={action === 'verify-urgent' ? 'warning' : undefined} {...transactionSubRow(action)} />
          </RowFrame>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
