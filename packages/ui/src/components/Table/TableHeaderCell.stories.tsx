import type { Meta, StoryObj } from '@storybook/react-vite';
import { matrixParameters } from '../../storybook/helpers';
import { TableHeaderCell } from './TableHeaderCell';
import { RowFrame } from './story-frames';

type Args = { label: string; empty: boolean; align: 'start' | 'end' };

const meta = {
  title: 'Atoms/Table/Header cell',
  args: { label: 'Transaction type', empty: false, align: 'start' },
  argTypes: {
    label: { control: 'text', if: { arg: 'empty', truthy: false }, description: 'Назва колонки' },
    empty: { control: 'boolean', description: 'Figma: header filled=false — без тексту (колонка іконок чи кнопок); назва лише для скринрідера' },
    align: { control: 'inline-radio', options: ['start', 'end'], description: 'Вирівнювання (суми — end)' },
  },
  parameters: { docs: { description: { component: 'Figma: «Депозит / Каса / S2P» → header (9102:25929). Поки не в «🧩 Components».' } } },
  // Одна колонка 250 — як «Transaction type» у Figma; лінія знизу на всю ширину комірки.
  render: ({ label, empty, align }) => (
    <RowFrame
      columns={false}
      width={250}
      head={
        <TableHeaderCell align={align} srLabel={empty ? label : undefined}>
          {empty ? undefined : label}
        </TableHeaderCell>
      }
    />
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Рядок шапки з Figma: Status, Date, Transaction type, порожня, Details (end), порожня. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <RowFrame
      head={
        <>
          <TableHeaderCell>Status</TableHeaderCell>
          <TableHeaderCell>Date</TableHeaderCell>
          <TableHeaderCell>Transaction type</TableHeaderCell>
          <TableHeaderCell align="end">Details</TableHeaderCell>
          <TableHeaderCell srLabel="Transaction ID" />
        </>
      }
    />
  ),
};
