import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { BonusIcon } from '../../icons/icons.generated';
import { matrixParameters, neutralOnly, toggleArg, withStatusOnly } from '../../storybook/helpers';
import { Input, type InputProps, type InputStatus } from './Input';

type Args = Omit<InputProps, 'status' | 'action'> & {
  status: InputStatus | 'none';
  showLabel: boolean;
  showHelpText: boolean;
  showMessage: boolean;
  showAction: boolean;
  actionLabel: string;
  onAction: () => void;
};

const meta = {
  title: 'Molecules/Input/Text',
  // status у Controls має значення 'none' — render перетворює його на undefined, тому тип компонента звужуємо явно.
  component: Input as unknown as ComponentType<Args>,
  args: {
    showLabel: true,
    label: 'Електронна пошта',
    placeholder: 'name@example.com',
    // Поле заповнене, щоб у Playground було видно хрестик очищення (clearable).
    defaultValue: 'danylo@example.com',
    showHelpText: true,
    helpText: 'На цю адресу прийде лист для підтвердження',
    status: 'none',
    showMessage: true,
    // Нейтральний текст: підходить до будь-якого статусу (error / warning / success).
    message: 'Повідомлення до статусу поля',
    disabled: false,
    readOnly: false,
    copyable: true,
    clearable: true,
    clearLabel: 'Очистити',
    showAction: false,
    actionLabel: 'Підтвердити',
    onAction: fn(),
    onChange: fn(),
    onClear: fn(),
    onCopyValue: fn(),
  },
  argTypes: {
    showLabel: { control: 'boolean', description: 'Підпис над полем. Figma: 👀 label' },
    label: toggleArg('showLabel', 'Текст підпису'),
    placeholder: { control: 'text', description: 'Текст-підказка всередині порожнього поля' },
    status: {
      control: 'inline-radio',
      options: ['none', 'error', 'warning', 'success'],
      description: 'Статус поля: колір обводки. none — під полем підказка, інакше — повідомлення в колір статусу',
    },
    showHelpText: { control: 'boolean', description: 'Підказка під полем (лише без статусу). Figma: 👀 help-text', ...neutralOnly },
    helpText: { control: 'text', description: 'Текст підказки', ...neutralOnly },
    showMessage: { control: 'boolean', description: 'Повідомлення під полем у колір статусу (лише зі статусом). Figma: 👀 feedback-message', ...withStatusOnly },
    message: { control: 'text', description: 'Текст повідомлення', ...withStatusOnly },
    disabled: { control: 'boolean', description: 'Figma: state=disabled — поле заблоковане' },
    readOnly: { name: 'read-only', control: 'boolean', description: 'Figma: state=read-only — значення видно, але змінити не можна (номер рахунку, ID)' },
    copyable: { name: 'copy', control: 'boolean', description: 'Кнопка копіювання праворуч у заблокованому або read-only полі (у коді copyable)' },
    clearable: { control: 'boolean', description: 'Хрестик очищення в заповненому полі' },
    showAction: {
      name: 'action',
      control: 'boolean',
      description: 'Кнопка дії праворуч у полі (outline-orange md, як «Apply» у промокоді). Активна й у заблокованому полі — «Підтвердити» контакт',
    },
    actionLabel: toggleArg('showAction', 'Текст кнопки'),
    onAction: { table: { disable: true } },
    clearLabel: { table: { disable: true } },
    defaultValue: { table: { disable: true } },
    onChange: { table: { disable: true } },
    onClear: { table: { disable: true } },
    copyLabel: { table: { disable: true } },
    onCopyValue: { table: { disable: true } },
  },
  render: ({ status, showLabel, showHelpText, showMessage, label, helpText, message, showAction, actionLabel, onAction, ...args }) => (
    <Input
      {...args}
      action={showAction ? { label: actionLabel, onClick: onAction } : undefined}
      status={status === 'none' ? undefined : status}
      label={showLabel ? label : undefined}
      helpText={showHelpText ? helpText : undefined}
      message={showMessage ? message : undefined}
    />
  ),
  decorators: [
    (Story) => (
      <div style={{ maxWidth: '20.625rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: Inputs → inputs/text (10103:835).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LongLabel: Story = {
  name: 'Long label',
  args: {
    label: 'Дуже довга назва поля, яка може не вміститися в один рядок на мобільному екрані',
    defaultValue: 'дуже-довга-адреса-електронної-пошти-для-перевірки-обрізання@example.com',
    helpText: 'Довга підказка під полем, яка має переноситися на кілька рядків і не ламати розмітку компонента.',
  },
};

/** Керований режим: значення у стані батьківського компонента, очищення проходить через onChange. */
function ControlledInput({ label }: { label?: InputProps['label'] }) {
  const [value, setValue] = useState('Текст');
  return <Input label={label} value={value} onChange={(e) => setValue(e.target.value)} helpText={`value: "${value}"`} />;
}

export const Controlled: Story = {
  render: (args) => <ControlledInput label={args.label} />,
};

/** Кнопка дії в полі: непідтверджена пошта в профілі — поле заблоковане, «Підтвердити» активна (з подарунком, коли за підтвердження є бонус); після підтвердження кнопки немає. */
export const WithAction: Story = {
  name: 'With action',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--size-24)' }}>
      <Input label="Електронна пошта" defaultValue="danylo@example.com" disabled action={{ label: 'Підтвердити', ariaLabel: 'Підтвердити пошту', opensDialog: true }} />
      <Input label="Електронна пошта" defaultValue="danylo@example.com" disabled action={{ label: 'Підтвердити', icon: <BonusIcon />, ariaLabel: 'Підтвердити пошту й отримати бонус' }} />
      <Input label="Електронна пошта" defaultValue="danylo@example.com" disabled action={{ label: 'Підтвердити', loading: true }} />
      <Input label="Електронна пошта" defaultValue="danylo@example.com" disabled helpText="Щоб змінити пошту, зверніться до підтримки." />
    </div>
  ),
};

/** Усі стани з Figma: default, filled, disabled і read-only (з кнопкою копіювання), disabled з дією, error, warning, success. Hover і focus — мишею і Tab. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--size-24)' }}>
      <Input label="Label" placeholder="Placeholder" helpText="Help text" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" disabled copyable />
      <Input label="Label" defaultValue="Input text" helpText="Help text" readOnly copyable />
      <Input label="Label" defaultValue="Input text" disabled action={{ label: 'Action' }} />
      <Input label="Label" placeholder="Placeholder" helpText="Help text" status="error" message="Feedback message" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" status="warning" message="Feedback message" />
      <Input label="Label" defaultValue="Input text" helpText="Help text" status="success" message="Feedback message" />
    </div>
  ),
};
