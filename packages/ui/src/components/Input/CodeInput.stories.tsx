import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { matrixParameters, toggleArg } from '../../storybook/helpers';
import { CodeInput } from './CodeInput';
import { fieldWidth, matrixStyle } from './stories-shared';

type Args = {
  length: 4 | 6;
  showLabel: boolean;
  label: string;
  status: 'none' | 'error' | 'warning' | 'success';
  message: string;
  disabled: boolean;
};

const meta = {
  title: 'Molecules/Input/Code',
  args: { length: 6, showLabel: true, label: 'Verification code', status: 'none', message: 'Incorrect code. Try again.', disabled: false },
  argTypes: {
    length: { control: 'inline-radio', options: [4, 6], description: 'Кількість цифр: 4 — SMS під час реєстрації, 6 — 2FA' },
    showLabel: { control: 'boolean', description: 'Підпис над полем' },
    label: toggleArg('showLabel', 'Текст підпису'),
    status: { control: 'inline-radio', options: ['none', 'error', 'warning', 'success'], description: 'Стан, як у Input' },
    message: { control: 'text', if: { arg: 'status', neq: 'none' }, description: 'Повідомлення до стану' },
    disabled: { control: 'boolean', description: 'Недоступне' },
  },
  decorators: [fieldWidth],
  parameters: {
    docs: {
      description: {
        component:
          'OTP на полях бібліотеки (FieldBox Input). У Figma «Реєстрація — Логін» (3527:48720, 6996:37112) поле зібране на старих компонентах — у коді замінено на бібліотечне; у «🧩 Components» його ще немає.',
      },
    },
  },
  render: function Render({ length, showLabel, label, status, message, disabled }) {
    const [value, setValue] = useState('');
    return (
      <CodeInput
        key={length}
        length={length}
        value={value}
        onChange={setValue}
        label={showLabel ? label : undefined}
        aria-label={showLabel ? undefined : label}
        status={status === 'none' ? undefined : status}
        message={message}
        disabled={disabled}
      />
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Стани: порожнє, заповнене, помилка, недоступне; 4 і 6 цифр. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={matrixStyle}>
      <CodeInput length={4} aria-label="Code" />
      <CodeInput length={4} defaultValue="1234" aria-label="Code" />
      <CodeInput label="Verification code" />
      <CodeInput label="Verification code" defaultValue="123456" />
      <CodeInput label="Verification code" defaultValue="123456" status="error" message="Incorrect code. Try again." />
      <CodeInput label="Verification code" defaultValue="123" disabled />
    </div>
  ),
};
