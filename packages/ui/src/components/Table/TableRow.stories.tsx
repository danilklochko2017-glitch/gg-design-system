import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { contentArgTypes, statusArgTypes, transactionDefaults, transactionStatuses, type TransactionArgs } from '../../storybook/mock/transaction-args';
import { statusLabels, transactionColumns, transactionRow } from '../../storybook/mock/transactions';
import { TableRow } from './TableRow';
import { RowFrame } from './story-frames';

const meta = {
  title: 'Molecules/Table/Row',
  args: { ...transactionDefaults },
  // Підрядок і коротка дата картки до рядка не належать — їх налаштовують Sub-row і Card row.
  argTypes: { ...statusArgTypes, ...contentArgTypes, action: { table: { disable: true } }, info: { table: { disable: true } }, shortDate: { table: { disable: true } } },
  parameters: {
    docs: {
      // Динамічний JSX-код зависає на вкладених елементах у комірках — показуємо код історії.
      source: { type: 'code' },
      description: { component: 'Figma: «Депозит / Каса / S2P» → table row (9111:28982): статус, дата, тип, сума зі станом, Copy ID. Поки не в «🧩 Components».' },
    },
  },
  render: (args) => {
    const row = transactionRow({ id: 'row', ...args, action: 'none' });
    return (
      <RowFrame>
        <TableRow columns={transactionColumns} cells={row.cells} tone={row.tone} />
      </RowFrame>
    );
  },
} satisfies Meta<TransactionArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma table row: усі статуси для депозиту й виведення. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['deposit', 'withdrawal'] as const).map((type) => (
        <MatrixRow key={type} label={type}>
          <RowFrame>
            {transactionStatuses.map((status) => {
              const row = transactionRow({ id: status, type, status, action: 'none' });
              return <TableRow key={status} columns={transactionColumns} cells={row.cells} tone={row.tone} />;
            })}
          </RowFrame>
        </MatrixRow>
      ))}
      <MatrixRow label={`highlight on · ${statusLabels.new}`}>
        <RowFrame>
          <TableRow columns={transactionColumns} cells={transactionRow({ id: 'h', type: 'withdrawal', status: 'new', action: 'none' }).cells} tone="warning" />
        </RowFrame>
      </MatrixRow>
    </Matrix>
  ),
};
