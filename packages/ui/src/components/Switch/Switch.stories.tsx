import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Switch } from './Switch';

const meta = {
  title: 'Components/Selection controls/Switch',
  component: Switch,
  args: { label: 'Сповіщення про початок матчу', size: 'lg', checked: false, disabled: false, onChange: fn() },
  argTypes: {
    label: { control: 'text', description: 'Підпис праворуч (у Figma tumbler без підпису)' },
    size: { control: 'inline-radio', options: ['lg', 'md'], description: 'Figma: tumbler/size-L (44×24) або size-M (28×16)' },
    checked: { control: 'boolean', description: 'Увімкнено. Figma: selected on/off' },
    disabled: { control: 'boolean', description: 'Заблоковано. Figma: selected=disable' },
    onChange: { table: { disable: true } },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Switch
        {...args}
        onChange={(e) => {
          updateArgs({ checked: e.target.checked });
          args.onChange?.(e);
        }}
      />
    );
  },
  parameters: { docs: { description: { component: 'Figma: Selection Controls → selection-controls/tumbler size-L (9125:216), size-M (9125:217).' } } },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LongLabel: Story = { name: 'Long label', args: { label: 'Надсилати сповіщення про зміну коефіцієнтів у відстежуваних подіях' } };

/** Усі стани з Figma: size-L off / on / disable, size-M off / on. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="size-L: off · on · disable">
        <Switch aria-label="off" />
        <Switch aria-label="on" defaultChecked />
        <Switch aria-label="disable" disabled />
      </MatrixRow>
      <MatrixRow label="size-M: off · on">
        <Switch size="md" aria-label="off" />
        <Switch size="md" aria-label="on" defaultChecked />
      </MatrixRow>
    </Matrix>
  ),
};
