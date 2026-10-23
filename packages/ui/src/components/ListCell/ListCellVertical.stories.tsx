import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ListCellVertical } from './ListCellVertical';

type Args = { label: string; icon: ReactNode; selected: boolean; live: boolean };

const meta = {
  title: 'Components/List cell/Vertical',
  component: ListCellVertical as unknown as ComponentType<Args>,
  args: { label: 'Футбол', icon: 'IconTemplate', selected: false, live: false },
  argTypes: {
    label: { name: 'text', control: 'text', description: 'Figma: text' },
    icon: iconArg('Figma: icon — 24px'),
    selected: { control: 'boolean', description: 'Figma: state=selected (у коді aria-current="page"). Hover — наведенням' },
    live: { control: 'boolean', description: 'Figma: 👀 live — бейдж «Live»' },
  },
  render: ({ label, icon, selected, live }) => <ListCellVertical href="#" label={label} icon={icon} selected={selected} live={live} />,
  parameters: { docs: { description: { component: 'Figma: list-cell/vertical (16245:563). Плитка навігації 80px: іконка над підписом.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий підпис обрізається трикрапкою — плитка лишається 80px. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { label: 'Настільний теніс' },
};

/** Figma: state default / selected, із бейджем live і без. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="state default / selected · live off / on">
        <ListCellVertical href="#" icon={<IconTemplate />} label="Text" />
        <ListCellVertical href="#" icon={<IconTemplate />} label="Text" selected />
        <ListCellVertical href="#" icon={<IconTemplate />} label="Text" live />
        <ListCellVertical href="#" icon={<IconTemplate />} label="Text" selected live />
      </MatrixRow>
    </Matrix>
  ),
};
