import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { SplitChip, type ChipSize } from './Chip';

type State = 'default' | 'selected' | 'disabled' | 'state4';

type Args = {
  size: ChipSize;
  state: State;
  label: string;
  onClick: () => void;
};

const states: State[] = ['default', 'selected', 'disabled', 'state4'];

const stateProps = (state: State) => ({
  selected: state === 'selected',
  disabled: state === 'disabled',
  effect: state === 'state4' ? ('live' as const) : undefined,
});

const meta = {
  title: 'Components/Chip/Split chip',
  component: SplitChip as unknown as ComponentType<Args>,
  args: { size: 'md', state: 'default', label: 'Сьогодні', onClick: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'Figma: size (md-32 / sm-24)' },
    state: { control: 'inline-radio', options: states, description: 'Figma: state; state4 — з ефектом live (у коді effect="live"). Hover — наведенням' },
    label: { control: 'text', description: 'Figma: label' },
    onClick: { table: { disable: true } },
  },
  render: function Render({ size, state, label, onClick }) {
    // Клік відкриває / закриває меню — видно за aria-expanded.
    const [open, setOpen] = useState(false);
    return (
      <SplitChip
        size={size}
        {...stateProps(state)}
        label={label}
        open={open}
        onClick={() => {
          setOpen(!open);
          onClick();
        }}
      />
    );
  },
  parameters: { docs: { description: { component: 'Figma: split chip (29006:10046). Чип з шевроном, що відкриває список значень; меню підключає застосунок, стан — через `open` (aria-expanded).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Текст не переноситься: чип росте вшир. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { label: 'Наступні 7 днів' },
};

/** Figma: state × size. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {states.map((state) => (
        <MatrixRow key={state} label={`state=${state}`}>
          <SplitChip {...stateProps(state)} label="Label" />
          <SplitChip size="sm" {...stateProps(state)} label="Label" />
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
