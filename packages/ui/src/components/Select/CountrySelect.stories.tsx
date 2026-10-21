import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { CountrySelect, type CountryOption } from './CountrySelect';

const languages: CountryOption[] = [
  { value: 'uk', label: 'Українська', country: 'ukraine', hint: 'UA' },
  { value: 'en', label: 'English', country: 'greatbritain', hint: 'EN' },
];

const phoneCodes: CountryOption[] = [
  { value: 'ua', label: 'Україна', country: 'ukraine', hint: '+380' },
  { value: 'pl', label: 'Polska', country: 'poland', hint: '+48' },
  { value: 'de', label: 'Deutschland', country: 'germany', hint: '+49' },
  { value: 'fr', label: 'France', country: 'france', hint: '+33' },
  { value: 'es', label: 'España', country: 'spain', hint: '+34' },
  { value: 'gb', label: 'United Kingdom', country: 'greatbritain', hint: '+44' },
  { value: 'us', label: 'United States', country: 'usa', hint: '+1' },
  { value: 'other', label: 'Інша країна', country: 'world' },
];

const meta = {
  title: 'Components/Select/Country',
  component: CountrySelect,
  args: { options: languages, defaultValue: 'uk', 'aria-label': 'Мова інтерфейсу', size: 'lg', align: 'start', disabled: false, onChange: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['lg', 'md'], description: 'Figma: size (lg-40 / md-32)' },
    status: { control: 'inline-radio', options: ['none', 'error', 'warning'], mapping: { none: undefined }, description: 'Статус поля' },
    align: { control: 'inline-radio', options: ['start', 'end'], description: 'До якого краю кнопки притиснутий список' },
    disabled: { control: 'boolean', description: 'Заблоковано' },
    'aria-label': { control: 'text', description: 'Назва для скринрідера (на екрані лише прапор)' },
    options: { table: { disable: true } },
    value: { table: { disable: true } },
    defaultValue: { table: { disable: true } },
    name: { table: { disable: true } },
    id: { table: { disable: true } },
    className: { table: { disable: true } },
    onChange: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ minHeight: '24rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: Select → select/country (28487:28240), прапори — ❖ Logos → language-flag.' } } },
} satisfies Meta<typeof CountrySelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Код телефону — 8 країн, як у Figma (список 220px, 8 рядків, підказка праворуч). */
export const PhoneCode: Story = { name: 'Phone code', args: { options: phoneCodes, defaultValue: 'ua', 'aria-label': 'Код країни' } };

/** Усі стани з Figma: розміри lg / md × default, disabled, error, warning. Hover і focus — мишею і Tab. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['lg', 'md'] as const).map((size) => (
        <MatrixRow key={size} label={size === 'lg' ? 'lg-40' : 'md-32'}>
          <CountrySelect aria-label="Мова" options={languages} defaultValue="uk" size={size} />
          <CountrySelect aria-label="Мова" options={languages} defaultValue="uk" size={size} disabled />
          <CountrySelect aria-label="Мова" options={languages} defaultValue="uk" size={size} status="error" />
          <CountrySelect aria-label="Мова" options={languages} defaultValue="uk" size={size} status="warning" />
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
