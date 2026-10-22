import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Checkbox, type CheckboxProps } from './Checkbox';

type Args = CheckboxProps & { showDescription: boolean };

const meta = {
  title: 'Components/Selection controls/Checkbox',
  // showDescription — лише для Controls, render перетворює його на description.
  component: Checkbox as unknown as ComponentType<Args>,
  args: {
    label: 'Мені виповнилося 18 років',
    showDescription: false,
    description: 'Підтвердимо під час верифікації',
    checked: false,
    error: false,
    disabled: false,
    onChange: fn(),
  },
  argTypes: {
    label: { name: 'title', control: 'text', description: 'Підпис. Figma (checkbox-widget): title; у коді — label' },
    showDescription: { control: 'boolean', description: 'Другий рядок під підписом. Figma: 👀 description' },
    description: toggleArg('showDescription', 'Текст опису'),
    checked: { control: 'boolean', description: 'Позначений. Figma: selected on/off' },
    error: { control: 'boolean', description: 'Помилка: червона обводка і опис. Figma: state=error' },
    disabled: { control: 'boolean', description: 'Заблокований. Figma: state=disable' },
    onChange: { table: { disable: true } },
  },
  // Клік по чекбоксу оновлює checked у Controls, і навпаки.
  render: function Render({ showDescription, description, ...args }) {
    const [, updateArgs] = useArgs<Args>();
    return (
      <Checkbox
        {...args}
        description={showDescription ? description : undefined}
        onChange={(e) => {
          updateArgs({ checked: e.target.checked });
          args.onChange?.(e);
        }}
      />
    );
  },
  parameters: { docs: { description: { component: 'Figma: Selection Controls → selection-controls/checkbox (9023:555), з підписом — checkbox-widget (9934:2595).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LongLabel: Story = {
  name: 'Long label',
  args: {
    label: 'Я погоджуюся з умовами використання, політикою конфіденційності та правилами прийому ставок',
    showDescription: true,
    description: 'Довгий опис теж переноситься на кілька рядків і не ламає вирівнювання квадрата',
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem' }}>
        <Story />
      </div>
    ),
  ],
};

/** Усі стани з Figma: default / selected / disabled / error — без підпису, з підписом і з описом. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="checkbox: default · selected · disabled · disabled selected · error · error selected">
        <Checkbox aria-label="default" />
        <Checkbox aria-label="selected" defaultChecked />
        <Checkbox aria-label="disabled" disabled />
        <Checkbox aria-label="disabled selected" disabled defaultChecked />
        <Checkbox aria-label="error" error />
        <Checkbox aria-label="error selected" error defaultChecked />
      </MatrixRow>
      <MatrixRow label="checkbox-widget: default · selected · disabled · error">
        <Checkbox label="Title" description="Description" />
        <Checkbox label="Title" description="Description" defaultChecked />
        <Checkbox label="Title" description="Description" disabled />
        <Checkbox label="Title" description="Description" error />
      </MatrixRow>
      <MatrixRow label="лише підпис">
        <Checkbox label="Title" />
        <Checkbox label="Title" defaultChecked />
      </MatrixRow>
    </Matrix>
  ),
};
