import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { matrixParameters } from '../../storybook/helpers';
import type { CountryOption } from '../Select/CountrySelect';
import { EmailOrPhoneInput, emailOrPhoneMode } from './EmailOrPhoneInput';
import { fieldWidth, matrixStyle } from './stories-shared';

const countries: CountryOption[] = [
  { value: 'ua', label: 'Ukraine', country: 'ukraine', hint: '+380' },
  { value: 'pl', label: 'Poland', country: 'poland', hint: '+48' },
  { value: 'gb', label: 'United Kingdom', country: 'greatbritain', hint: '+44' },
];

type Args = { label: string; status: 'none' | 'error'; message: string; disabled: boolean };

const meta = {
  title: 'Molecules/Input/Email or phone',
  args: { label: 'Email / Phone', status: 'none', message: 'Enter a valid email or phone number', disabled: false },
  argTypes: {
    label: { control: 'text', description: 'Підпис над полем' },
    status: { control: 'inline-radio', options: ['none', 'error'], description: 'Стан, як у Input' },
    message: { control: 'text', if: { arg: 'status', eq: 'error' }, description: 'Повідомлення про помилку' },
    disabled: { control: 'boolean', description: 'Недоступне' },
  },
  decorators: [fieldWidth],
  parameters: {
    docs: {
      description: {
        component:
          'Поле входу й реєстрації: спочатку текст під пошту, з першою цифрою чи «+» — телефон з кодом країни (PhoneInput), коли цифри стерто — знову текст. Зібрано з Input і PhoneInput; у «🧩 Components» окремого компонента немає.',
      },
    },
  },
  render: function Render({ label, status, message, disabled }) {
    const [value, setValue] = useState('');
    return (
      <div style={{ display: 'grid', gap: 'var(--size-8)' }}>
        <EmailOrPhoneInput
          label={label}
          value={value}
          onValueChange={setValue}
          countries={countries}
          defaultCountry="ua"
          countryLabel="Country code"
          status={status === 'none' ? undefined : status}
          message={message}
          disabled={disabled}
        />
        <p style={{ margin: 0, color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)' }}>Режим: {emailOrPhoneMode(value)}</p>
      </div>
    );
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Введіть пошту — поле лишається текстовим; почніть з цифри — стане телефоном. */
export const Playground: Story = {};

/** Порожнє (пошта), пошта, телефон, помилка, недоступне. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={matrixStyle}>
      <EmailOrPhoneInput label="Email / Phone" countries={countries} defaultCountry="ua" />
      <EmailOrPhoneInput label="Email / Phone" defaultValue="design@example.com" countries={countries} defaultCountry="ua" />
      <EmailOrPhoneInput label="Email / Phone" defaultValue="66 123 45 67" countries={countries} defaultCountry="ua" />
      <EmailOrPhoneInput label="Email / Phone" defaultValue="design@" status="error" message="Enter a valid email or phone number" countries={countries} defaultCountry="ua" />
      <EmailOrPhoneInput label="Email / Phone" defaultValue="66 123 45 67" disabled countries={countries} defaultCountry="ua" />
    </div>
  ),
};
