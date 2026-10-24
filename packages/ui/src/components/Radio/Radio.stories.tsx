import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Radio, type RadioProps } from './Radio';

type Args = RadioProps & { showDescription: boolean };

const meta = {
  title: 'Atoms/Selection controls/Radio',
  // showDescription — лише для Controls, render перетворює його на description.
  component: Radio as unknown as ComponentType<Args>,
  args: {
    label: 'Ставка на перемогу',
    showDescription: false,
    description: 'Коефіцієнт фіксується в момент ставки',
    checked: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text', description: 'Підпис праворуч' },
    showDescription: { control: 'boolean', description: 'Другий рядок під підписом' },
    description: toggleArg('showDescription', 'Текст опису'),
    checked: { control: 'boolean', description: 'Вибрана. Figma: selected on/off' },
    disabled: { control: 'boolean', description: 'Заблокована. Figma: state=disabled' },
    onChange: { table: { disable: true } },
  },
  render: function Render({ showDescription, description, ...args }) {
    const [, updateArgs] = useArgs<Args>();
    return (
      <Radio
        {...args}
        description={showDescription ? description : undefined}
        onChange={(e) => {
          updateArgs({ checked: e.target.checked });
          args.onChange?.(e);
        }}
      />
    );
  },
  parameters: { docs: { description: { component: 'Figma: Selection Controls → selection-controls/radio (8480:5497).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LongLabel: Story = {
  name: 'Long label',
  args: { label: 'Ставка на перемогу будь-якої команди в основний час матчу', showDescription: true },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem' }}>
        <Story />
      </div>
    ),
  ],
};

/** Група з однаковим name: стрілки на клавіатурі перемикають варіанти. */
export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div role="radiogroup" aria-label="Тип ставки" style={{ display: 'grid', gap: 'var(--size-16)' }}>
      <Radio name="bet" value="single" label="Ординар" defaultChecked />
      <Radio name="bet" value="express" label="Експрес" />
      <Radio name="bet" value="system" label="Система" disabled />
    </div>
  ),
};

/** Усі стани з Figma: default / selected / disabled. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="default · selected · disabled · disabled selected">
        <Radio name="m1" aria-label="default" />
        <Radio name="m2" aria-label="selected" defaultChecked />
        <Radio name="m3" aria-label="disabled" disabled />
        <Radio name="m4" aria-label="disabled selected" disabled defaultChecked />
      </MatrixRow>
      <MatrixRow label="з підписом і описом">
        <Radio name="m5" label="Title" description="Description" />
        <Radio name="m6" label="Title" description="Description" defaultChecked />
        <Radio name="m7" label="Title" description="Description" disabled />
      </MatrixRow>
    </Matrix>
  ),
};
