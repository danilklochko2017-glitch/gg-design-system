import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { matrixParameters } from '../../storybook/helpers';
import type { CountryOption } from '../Select/CountrySelect';
import { PhoneInput } from './PhoneInput';
import { fieldArgs, fieldArgTypes, fieldProps, fieldWidth, matrixStyle, type FieldArgs } from './stories-shared';

const countries: CountryOption[] = [
  { value: 'ua', label: 'Україна', country: 'ukraine', hint: '+380' },
  { value: 'pl', label: 'Polska', country: 'poland', hint: '+48' },
  { value: 'de', label: 'Deutschland', country: 'germany', hint: '+49' },
  { value: 'gb', label: 'United Kingdom', country: 'greatbritain', hint: '+44' },
  { value: 'us', label: 'United States', country: 'usa', hint: '+1' },
];

type Args = FieldArgs & { showCountry: boolean };

const meta = {
  title: 'Components/Input/Phone',
  component: PhoneInput as unknown as ComponentType<Args>,
  args: { ...fieldArgs('Телефон', '+380 (XX) XXX-XXXX'), showCountry: true },
  argTypes: {
    ...fieldArgTypes,
    showCountry: { name: 'select-country', control: 'boolean', description: 'Figma: 👀 select-country — вибір країни ліворуч (у коді — коли передано countries)' },
  },
  render: ({ showCountry, ...args }) => <PhoneInput {...fieldProps(args)} countries={showCountry ? countries : undefined} defaultCountry="ua" />,
  decorators: [fieldWidth],
  parameters: {
    docs: {
      description: {
        component: 'Figma: Inputs → inputs/phone (10749:16050). Ліворуч — <CountrySelect />, праворуч — поле з хрестиком очищення. Статус фарбує лише поле номера.',
      },
    },
  },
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
      <PhoneInput label="Phone" placeholder="+380 (XX) XXX-XXXX" countries={countries} defaultCountry="ua" />
      <PhoneInput label="Phone" defaultValue="+380 (67) 123-4567" countries={countries} defaultCountry="ua" />
      <PhoneInput label="Phone" placeholder="+380 (67) 123-4567" countries={countries} defaultCountry="ua" disabled />
      <PhoneInput label="Phone" defaultValue="+380 (67) 12" countries={countries} defaultCountry="ua" status="error" message="Feedback message" />
      <PhoneInput label="Phone" defaultValue="+380 (67) 123-4567" countries={countries} defaultCountry="ua" status="success" message="Feedback message" />
      <PhoneInput label="Phone" defaultValue="+380 (67) 123-4567" countries={countries} defaultCountry="ua" status="warning" message="Feedback message" />
    </div>
  ),
};
