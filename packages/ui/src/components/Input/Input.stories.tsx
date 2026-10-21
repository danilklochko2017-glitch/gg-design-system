import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Input } from './Input';

const meta = {
  title: 'Components/Input',
  component: Input,
  args: {
    label: 'Електронна пошта',
    placeholder: 'name@example.com',
    helpText: 'На цю адресу прийде лист для підтвердження',
    message: '',
    disabled: false,
    clearable: true,
    clearLabel: 'Очистити',
    onChange: fn(),
    onClear: fn(),
  },
  argTypes: {
    label: { control: 'text', description: 'Подпись над полем. Figma: 👀 label' },
    placeholder: { control: 'text', description: 'Текст-подсказка внутри пустого поля' },
    helpText: { control: 'text', description: 'Подсказка под полем. Скрывается, пока показан message. Figma: 👀 help-text' },
    // undefined в списке options сдвигает варианты в Storybook — поэтому «none» с маппингом.
    status: {
      control: 'inline-radio',
      options: ['none', 'error', 'warning', 'success'],
      mapping: { none: undefined },
      description: 'Статус поля: цвет обводки и сообщения',
    },
    message: { control: 'text', description: 'Сообщение к статусу, показывается вместо helpText. Figma: 👀 feedback-message' },
    disabled: { control: 'boolean', description: 'Поле заблокировано' },
    clearable: { control: 'boolean', description: 'Крестик очистки у заполненного поля' },
    clearLabel: { control: 'text', description: 'Подпись крестика для скринридера (на экране не видна)' },
    // События не настраиваются в Controls — их срабатывания видны во вкладке Actions.
    onChange: { table: { disable: true } },
    onClear: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20.625rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: Inputs → inputs/text (10103:835).' } } },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Filled: Story = { args: { defaultValue: 'danylo@example.com' } };

export const Disabled: Story = { args: { defaultValue: 'danylo@example.com', disabled: true } };

export const Error: Story = { args: { status: 'error', message: 'Невірний формат адреси', defaultValue: 'danylo@' } };

export const Warning: Story = { args: { status: 'warning', message: 'Ця адреса вже використовувалась раніше', defaultValue: 'danylo@example.com' } };

export const Success: Story = { args: { status: 'success', message: 'Адресу підтверджено', defaultValue: 'danylo@example.com' } };

export const LongText: Story = {
  args: {
    label: 'Дуже довга назва поля, яка може не вміститися в один рядок на мобільному екрані',
    defaultValue: 'дуже-довга-адреса-електронної-пошти-для-перевірки-обрізання@example.com',
    helpText: 'Довга підказка під полем, яка має переноситися на кілька рядків і не ламати розмітку компонента.',
  },
};

/** Управляемый режим: значение в состоянии родителя, очистка проходит через onChange. */
function ControlledInput(args: Story['args']) {
  const [value, setValue] = useState('Текст');
  return <Input {...args} value={value} onChange={(e) => setValue(e.target.value)} helpText={`value: "${value}"`} />;
}

export const Controlled: Story = {
  render: (args) => <ControlledInput {...args} />,
};

/** Все состояния из Figma рядом — для сверки. Hover и focus проверяются мышью и Tab. */
export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--size-24)' }}>
      <Input label="Label" placeholder="Placeholder" helpText="Help text" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" disabled />
      <Input label="Label" placeholder="Placeholder" helpText="Help text" status="error" message="Feedback message" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" status="warning" message="Feedback message" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" status="success" message="Feedback message" />
    </div>
  ),
};
