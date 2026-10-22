import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { matrixParameters } from '../../storybook/helpers';
import { AmountInput } from './AmountInput';
import { fieldArgs, fieldArgTypes, fieldProps, fieldWidth, matrixStyle, type FieldArgs } from './stories-shared';

type Args = FieldArgs & { currency: string };

const meta = {
  title: 'Components/Input/Amount',
  component: AmountInput as unknown as ComponentType<Args>,
  args: { ...fieldArgs('Сума', '0'), showHelpText: true, helpText: 'Мінімум 100 UAH', currency: 'UAH' },
  argTypes: {
    ...fieldArgTypes,
    currency: { control: 'text', description: 'Figma: currency — код валюти праворуч' },
  },
  render: ({ currency, ...args }) => <AmountInput {...fieldProps(args)} currency={currency} />,
  decorators: [fieldWidth],
  parameters: { docs: { description: { component: 'Figma: Inputs → inputs/amount (28851:12915). Валюта праворуч, цифрова клавіатура (inputMode="decimal").' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: default, filled, disabled, error, success, warning. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={matrixStyle}>
      <AmountInput label="Enter amount" placeholder="0" currency="UAH" helpText="Help text" />
      <AmountInput label="Enter amount" defaultValue="100" currency="UAH" helpText="Help text" />
      <AmountInput label="Enter amount" defaultValue="100" currency="UAH" helpText="Help text" disabled />
      <AmountInput label="Enter amount" defaultValue="100" currency="UAH" status="error" message="Feedback message" />
      <AmountInput label="Enter amount" defaultValue="100" currency="UAH" status="success" message="Feedback message" />
      <AmountInput label="Enter amount" defaultValue="100" currency="UAH" status="warning" message="Feedback message" />
    </div>
  ),
};
