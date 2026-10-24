import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { TableCell } from './TableCell';

type Args = { primary: string; showSecondary: boolean; secondary: string; tone: 'none' | 'success' | 'warning' | 'error' };

const meta = {
  title: 'Atoms/Table/Cell',
  args: { primary: '324.00 UAH', showSecondary: true, secondary: 'Pending credit', tone: 'warning' },
  argTypes: {
    primary: { control: 'text', description: 'Основне значення (білий)' },
    showSecondary: { control: 'boolean', description: 'Другий рядок' },
    secondary: { control: 'text', if: { arg: 'showSecondary' }, description: 'Пояснення або стан' },
    tone: { control: 'inline-radio', options: ['none', 'success', 'warning', 'error'], if: { arg: 'showSecondary' }, description: 'Колір стану; none — сірий' },
  },
  parameters: { docs: { description: { component: 'Figma: «Депозит / Каса / S2P» → content (9121:29196): date, type, сума зі станом. Поки не в «🧩 Components».' } } },
  render: ({ primary, showSecondary, secondary, tone }) => (
    <TableCell primary={primary} secondary={showSecondary ? secondary : undefined} tone={tone === 'none' ? undefined : tone} />
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma content: date, type, сума з кожним станом. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="date · type">
        <div style={{ display: 'flex', gap: 'var(--size-40)' }}>
          <TableCell primary="22.04.2025" secondary="12:28:58" />
          <TableCell primary="Deposit" secondary="Bank Cards" />
          <TableCell primary="Only value" />
        </div>
      </MatrixRow>
      <MatrixRow label="details · tone">
        <div style={{ display: 'flex', gap: 'var(--size-40)', textAlign: 'right' }}>
          <TableCell primary="324.00 UAH" secondary="New" />
          <TableCell primary="324.00 UAH" secondary="Successful" tone="success" />
          <TableCell primary="324.00 UAH" secondary="Pending credit" tone="warning" />
          <TableCell primary="324.00 UAH" secondary="Rejected" tone="error" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
