import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { TitleField } from './PageHeader';

type Args = { title: string; icon: boolean; disabled: boolean };

const meta = {
  title: 'Components/Page header/Title field',
  component: TitleField as unknown as ComponentType<Args>,
  args: { title: 'Спосіб оплати', icon: true, disabled: false },
  argTypes: {
    title: { control: 'text', description: 'Figma: title' },
    icon: { control: 'boolean', description: 'Figma: 👀 icon — «i» з підказкою (у коді — коли передано info)' },
    disabled: { control: 'boolean', description: 'Figma: state=disabled' },
  },
  render: ({ title, icon, disabled }) => <TitleField title={title} info={icon ? 'Доступні способи залежать від країни реєстрації' : undefined} disabled={disabled} />,
  parameters: { docs: { description: { component: 'Figma: layout/title-field (17798:77264). Підпис із кнопкою «i»; підказка — Tooltip.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: state default / disabled. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="state default / disabled">
        <TitleField title="Title" info="Підказка" />
        <TitleField title="Title" info="Підказка" disabled />
      </MatrixRow>
    </Matrix>
  ),
};
