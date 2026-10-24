import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Matrix, matrixParameters, neutralOnly, toggleArg, withStatusOnly } from '../../storybook/helpers';
import { Flag } from '../../flags/Flag';
import { Select, type SelectOption, type SelectProps, type SelectStatus } from './Select';

const currencies: SelectOption[] = [
  { value: 'uah', label: 'Українська гривня (UAH)' },
  { value: 'usd', label: 'Долар США (USD)' },
  { value: 'eur', label: 'Євро (EUR)' },
  { value: 'pln', label: 'Польський злотий (PLN)', disabled: true },
  { value: 'gbp', label: 'Британський фунт (GBP)' },
];

const countries: SelectOption[] = [
  'Австрія', 'Бельгія', 'Болгарія', 'Велика Британія', 'Греція', 'Данія', 'Естонія', 'Ірландія', 'Іспанія',
  'Італія', 'Латвія', 'Литва', 'Нідерланди', 'Німеччина', 'Польща', 'Португалія', 'Румунія', 'Словаччина',
  'Угорщина', 'Україна', 'Фінляндія', 'Франція', 'Хорватія', 'Чехія', 'Швеція',
].map((label, i) => ({ value: String(i), label }));

type Args = Omit<SelectProps, 'status'> & { status: SelectStatus | 'none'; showLabel: boolean; showHelpText: boolean; showMessage: boolean; showHint: boolean };

const meta = {
  title: 'Molecules/Select/Single',
  // status у Controls має значення 'none' — render перетворює його на undefined, тому тип компонента звужуємо явно.
  component: Select as unknown as ComponentType<Args>,
  args: {
    options: currencies,
    showLabel: true,
    label: 'Валюта рахунку',
    placeholder: 'Оберіть валюту',
    showHelpText: true,
    helpText: 'Змінити валюту після реєстрації не можна',
    status: 'none',
    showMessage: true,
    message: 'Оберіть валюту рахунку',
    disabled: false,
    searchable: false,
    searchPlaceholder: 'Пошук',
    showHint: false,
    hint: 'Країна, де ви живете зараз',
    emptyTitle: 'Нічого не знайдено',
    emptySubtitle: 'Спробуйте інший запит.',
    onChange: fn(),
  },
  argTypes: {
    showLabel: { control: 'boolean', description: 'Підпис над полем. Figma: 👀 label' },
    label: toggleArg('showLabel', 'Текст підпису'),
    placeholder: { control: 'text', description: 'Текст, поки нічого не вибрано' },
    status: {
      control: 'inline-radio',
      options: ['none', 'error', 'warning'],
      description: 'Статус поля: колір обводки. none — під полем підказка, інакше — повідомлення в колір статусу',
    },
    showHelpText: { control: 'boolean', description: 'Підказка під полем (лише без статусу). Figma: 👀 text-help', ...neutralOnly },
    helpText: { control: 'text', description: 'Текст підказки', ...neutralOnly },
    showMessage: { control: 'boolean', description: 'Повідомлення під полем у колір статусу (лише зі статусом). Figma: 👀 feedback-message', ...withStatusOnly },
    message: { control: 'text', description: 'Текст повідомлення', ...withStatusOnly },
    disabled: { control: 'boolean', description: 'Поле заблоковане' },
    searchable: { name: 'search', control: 'boolean', description: 'Figma: select-dropdown 👀 search — пошук угорі списку' },
    searchPlaceholder: { name: 'search placeholder', control: 'text', description: 'Текст у порожньому полі пошуку', if: { arg: 'searchable' } },
    showHint: { name: 'additional-text', control: 'boolean', description: 'Figma: select-dropdown 👀 additional-text — підпис під пошуком', if: { arg: 'searchable' } },
    hint: { ...toggleArg('showHint', 'Текст підпису під пошуком'), name: 'additional-text text' },
    emptyTitle: { name: 'empty title', control: 'text', description: 'Figma: select-dropdown empty=on — заголовок, коли нічого не знайдено', if: { arg: 'searchable' } },
    emptySubtitle: { name: 'empty subtitle', control: 'text', description: 'Figma: select-dropdown empty=on — текст під заголовком', if: { arg: 'searchable' } },
    searchLabel: { table: { disable: true } },
    filter: { table: { disable: true } },
    options: { table: { disable: true } },
    value: { table: { disable: true } },
    defaultValue: { table: { disable: true } },
    name: { table: { disable: true } },
    id: { table: { disable: true } },
    className: { table: { disable: true } },
    onChange: { table: { disable: true } },
  },
  render: ({ status, showLabel, showHelpText, showMessage, showHint, label, helpText, message, hint, ...args }) => (
    <Select
      {...args}
      hint={showHint ? hint : undefined}
      status={status === 'none' ? undefined : status}
      label={showLabel ? label : undefined}
      helpText={showHelpText ? helpText : undefined}
      message={showMessage ? message : undefined}
    />
  ),
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem', minHeight: '22rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: Select → select/global (28485:26529), список — select-dropdown (29131:28815).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Іконка в рядку (_select-list-cell `👀 icon`) — прапор валюти; вибраний варіант показує її й у полі. */
export const WithIcons: Story = {
  name: 'With icons',
  args: {
    label: 'Валюта',
    options: [
      { value: 'eur', label: 'EUR', icon: <Flag country="europe" /> },
      { value: 'uah', label: 'UAH', icon: <Flag country="ukraine" /> },
      { value: 'usd', label: 'USD', icon: <Flag country="usa" /> },
    ],
    defaultValue: 'eur',
  },
};

/** Довге значення обрізається трикрапкою, висота поля не змінюється. */
export const LongLabel: Story = {
  name: 'Long label',
  args: {
    label: 'Валюта рахунку для поповнення та виведення коштів',
    options: [{ value: 'long', label: 'Українська гривня — основна валюта рахунку (UAH)' }, ...currencies],
    defaultValue: 'long',
  },
};

/** Понад 12 рядків — список прокручується, як у Figma (480px). */
export const LongList: Story = {
  name: 'Long list',
  args: { options: countries, label: 'Країна', placeholder: 'Оберіть країну', showHelpText: false },
  decorators: [
    (Story) => (
      <div style={{ minHeight: '36rem' }}>
        <Story />
      </div>
    ),
  ],
};

function ControlledSelect() {
  const [value, setValue] = useState<string | null>('eur');
  return <Select label="Валюта рахунку" options={currencies} value={value} onChange={setValue} helpText={`value: "${value}"`} />;
}

/** Керований режим: значення зберігає батьківський компонент. */
export const Controlled: Story = { parameters: { controls: { disable: true } }, render: () => <ControlledSelect /> };

/** Figma: select-dropdown з пошуком і підписом. Введіть запит, якого немає в списку, — з'явиться порожній стан (empty=on). */
export const WithSearch: Story = {
  name: 'With search',
  args: { options: countries, searchable: true, showHint: true },
  decorators: [
    (Story) => (
      <div style={{ minHeight: '40rem' }}>
        <Story />
      </div>
    ),
  ],
};

/** Усі стани з Figma: default, filled, disabled, error, warning. Hover і focus — мишею і Tab, відкритий список — кліком. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <Select options={currencies} label="Label" placeholder="Placeholder" helpText="Help text" />
      <Select options={currencies} label="Label" defaultValue="uah" helpText="Help text" />
      <Select options={currencies} label="Label" defaultValue="uah" helpText="Help text" disabled />
      <Select options={currencies} label="Label" placeholder="Placeholder" helpText="Help text" status="error" message="Feedback message" />
      <Select options={currencies} label="Label" defaultValue="usd" helpText="Help text" status="warning" message="Feedback message" />
    </Matrix>
  ),
};
