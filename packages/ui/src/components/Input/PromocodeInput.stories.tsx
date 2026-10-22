import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { matrixParameters } from '../../storybook/helpers';
import { PromocodeInput } from './PromocodeInput';
import { fieldArgs, fieldArgTypes, fieldProps, fieldWidth, matrixStyle, type FieldArgs } from './stories-shared';

type Args = FieldArgs & { optional: boolean; onApply: (code: string) => void };

const meta = {
  title: 'Components/Input/Promocode',
  component: PromocodeInput as unknown as ComponentType<Args>,
  args: { ...fieldArgs('Промокод', 'Введіть промокод'), optional: true, onApply: fn() },
  argTypes: {
    ...fieldArgTypes,
    optional: { control: 'boolean', description: 'Figma: _label optional — позначка «Необов’язково»' },
    onApply: { table: { disable: true } },
  },
  render: ({ optional, onApply, ...args }) => <PromocodeInput {...fieldProps(args)} optional={optional} onApply={onApply} />,
  decorators: [fieldWidth],
  parameters: {
    docs: {
      description: {
        component: 'Figma: Inputs → inputs/promocode (28471:15543). «Застосувати» або Enter викликає onApply; у success кнопки немає — код уже застосовано.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: default, filled, disabled, error, success (без «Застосувати»), warning. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={matrixStyle}>
      <PromocodeInput label="Promocode" placeholder="Enter promocode" />
      <PromocodeInput label="Promocode" defaultValue="SK-IA-2244" />
      <PromocodeInput label="Promocode" defaultValue="SK-IA-2244" disabled />
      <PromocodeInput label="Promocode" defaultValue="SK-IA-2244" status="error" message="Код не діє або термін дії минув. Спробуйте інший." />
      <PromocodeInput label="Promocode" defaultValue="SK-IA-2244" status="success" message="Промокод застосовано" />
      <PromocodeInput label="Promocode" defaultValue="SK-IA-2244" status="warning" message="Feedback message" />
    </div>
  ),
};
