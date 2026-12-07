import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { matrixParameters, toggleArg } from '../../storybook/helpers';
import type { CountryOption } from '../Select/CountrySelect';
import { PhoneInput } from './PhoneInput';
import { fieldArgs, fieldArgTypes, fieldProps, fieldWidth, matrixStyle, type FieldArgs } from './stories-shared';

const countries: CountryOption[] = [
  { value: 'ua', label: 'Україна', country: 'ukraine', hint: '+380' },
  { value: 'pl', label: 'Polska', country: 'poland', hint: '+48' },
  { value: 'de', label: 'Deutschland', country: 'germany', hint: '+49' },
  { value: 'gb', label: 'United Kingdom', country: 'greatbritain', hint: '+44' },
  { value: 'us', label: 'United States', country: 'usa', hint: '+1' },
  { value: 'in', label: 'India', country: 'india', hint: '+91' },
];

/** Міжнародний номер: глобус, без коду й маски — для країн, де код не підставляємо, і невідомої країни. */
const withInternational: CountryOption[] = [{ value: 'intl', label: 'International', country: 'world' }, ...countries];

type Args = FieldArgs & { showCountry: boolean; showAction: boolean; actionLabel: string };

const meta = {
  title: 'Molecules/Input/Phone',
  component: PhoneInput as unknown as ComponentType<Args>,
  // Порожній placeholder — підказкою стає маска країни «(XX) XXX-XXXX».
  args: { ...fieldArgs('Телефон', ''), showCountry: true, showAction: false, actionLabel: 'Підтвердити' },
  argTypes: {
    ...fieldArgTypes,
    showCountry: { name: 'select-country', control: 'boolean', description: 'Figma: 👀 select-country — вибір країни ліворуч (у коді — коли передано countries)' },
    showAction: { name: 'action', control: 'boolean', description: 'Кнопка дії праворуч у полі (outline-orange md) — «Підтвердити» непідтверджений номер; активна й у заблокованому полі' },
    actionLabel: toggleArg('showAction', 'Текст кнопки'),
  },
  render: ({ showCountry, showAction, actionLabel, ...args }) => {
    const props = fieldProps(args);
    return (
      <PhoneInput
        {...props}
        placeholder={props.placeholder || undefined}
        countries={showCountry ? countries : undefined}
        defaultCountry="ua"
        action={showAction ? { label: actionLabel, ariaLabel: 'Підтвердити номер', opensDialog: true } : undefined}
      />
    );
  },
  decorators: [fieldWidth],
  parameters: {
    docs: {
      description: {
        component: 'Figma: Inputs → inputs/phone (10749:16050). Ліворуч — <CountrySelect />, у полі — код країни й номер за маскою («(67) 123-4567»), у порожньому полі маска підказкою. Статус фарбує лише поле номера.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Країна невідома чи заборонена (US, NL, RU): глобус, гравець вводить «+», код і номер сам. */
export const International: Story = {
  name: 'International',
  render: () => <PhoneInput label="Телефон" countries={withInternational} defaultCountry="intl" countryLabel="Країна" />,
};

/** Figma: default, filled, disabled, disabled з дією, error, success, warning; міжнародний — порожній і заповнений. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={matrixStyle}>
      <PhoneInput label="Phone" countries={countries} defaultCountry="ua" />
      <PhoneInput label="Phone" defaultValue="671234567" countries={countries} defaultCountry="ua" />
      <PhoneInput label="Phone" defaultValue="671234567" countries={countries} defaultCountry="ua" disabled />
      <PhoneInput label="Phone" defaultValue="671234567" countries={countries} defaultCountry="ua" disabled action={{ label: 'Action' }} />
      <PhoneInput label="Phone" defaultValue="6712" countries={countries} defaultCountry="ua" status="error" message="Feedback message" />
      <PhoneInput label="Phone" defaultValue="671234567" countries={countries} defaultCountry="ua" status="success" message="Feedback message" />
      <PhoneInput label="Phone" defaultValue="671234567" countries={countries} defaultCountry="ua" status="warning" message="Feedback message" />
      <PhoneInput label="Phone" countries={withInternational} defaultCountry="intl" />
      <PhoneInput label="Phone" defaultValue="12025550123" countries={withInternational} defaultCountry="intl" />
    </div>
  ),
};
