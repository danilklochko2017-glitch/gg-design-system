import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, matrixParameters, neutralOnly, toggleArg, withStatusOnly } from '../../storybook/helpers';
import type { ListOption } from './listbox';
import { MultiSelect, type MultiSelectProps } from './MultiSelect';
import type { SelectStatus } from './Select';

const sports: ListOption[] = [
  { value: 'football', label: 'Футбол' },
  { value: 'tennis', label: 'Теніс' },
  { value: 'basketball', label: 'Баскетбол' },
  { value: 'hockey', label: 'Хокей' },
  { value: 'volleyball', label: 'Волейбол' },
  { value: 'mma', label: 'MMA', disabled: true },
  { value: 'esports', label: 'Кіберспорт' },
];

type Args = Omit<MultiSelectProps, 'status'> & { status: SelectStatus | 'none'; showLabel: boolean; showHelpText: boolean; showMessage: boolean };

const meta = {
  title: 'Components/Select/Multi',
  // status у Controls має значення 'none' — render перетворює його на undefined, тому тип компонента звужуємо явно.
  component: MultiSelect as unknown as ComponentType<Args>,
  args: {
    options: sports,
    showLabel: true,
    label: 'Види спорту',
    placeholder: 'Оберіть види спорту',
    showHelpText: true,
    helpText: 'Покажемо лише події обраних видів спорту',
    status: 'none',
    showMessage: true,
    message: 'Оберіть хоча б один вид спорту',
    disabled: false,
    applyLabel: 'Застосувати',
    resetLabel: 'Скинути',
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
    applyLabel: { control: 'text', description: 'Текст основної кнопки — зберігає позначки' },
    resetLabel: { control: 'text', description: 'Текст другої кнопки — знімає всі позначки' },
    options: { table: { disable: true } },
    value: { table: { disable: true } },
    defaultValue: { table: { disable: true } },
    name: { table: { disable: true } },
    id: { table: { disable: true } },
    className: { table: { disable: true } },
    onChange: { table: { disable: true } },
  },
  render: ({ status, showLabel, showHelpText, showMessage, label, helpText, message, ...args }) => (
    <MultiSelect
      {...args}
      status={status === 'none' ? undefined : status}
      label={showLabel ? label : undefined}
      helpText={showHelpText ? helpText : undefined}
      message={showMessage ? message : undefined}
    />
  ),
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20rem', minHeight: '32rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: select/global state=focus-multi-filled (28487:27408).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Багато вибраних — значення обрізається, лічильник показує скільки. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { defaultValue: ['football', 'tennis', 'basketball', 'hockey', 'volleyball', 'esports'] },
};

/** Усі стани з Figma: default, multi-filled, disabled, error, warning. Відкритий список — кліком. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MultiSelect options={sports} label="Label" placeholder="Placeholder" helpText="Help text" />
      <MultiSelect options={sports} label="Label" defaultValue={['football', 'tennis']} helpText="Help text" />
      <MultiSelect options={sports} label="Label" defaultValue={['football']} helpText="Help text" disabled />
      <MultiSelect options={sports} label="Label" placeholder="Placeholder" status="error" message="Feedback message" />
      <MultiSelect options={sports} label="Label" defaultValue={['football']} status="warning" message="Feedback message" />
    </Matrix>
  ),
};
