import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { matrixParameters } from '../../storybook/helpers';
import { PasswordInput, type PasswordRule } from './PasswordInput';
import { fieldArgs, fieldArgTypes, fieldProps, fieldWidth, matrixStyle, type FieldArgs } from './stories-shared';

type Args = FieldArgs & { showRules: boolean };

/** Правила з Figma: довжина, цифра, латинська літера. */
const rulesFor = (value: string): PasswordRule[] => [
  { label: 'Щонайменше 6 символів', met: value.length >= 6 },
  { label: 'Щонайменше 1 цифра', met: /\d/.test(value) },
  { label: 'Щонайменше 1 латинська літера (A-Z, a-z)', met: /[a-z]/i.test(value) },
];

function Demo({ showRules, ...args }: Args) {
  const [value, setValue] = useState('');
  return <PasswordInput {...fieldProps(args)} value={value} onChange={(e) => setValue(e.target.value)} rules={showRules ? rulesFor(value) : undefined} />;
}

const meta = {
  title: 'Components/Input/Password',
  component: PasswordInput as unknown as ComponentType<Args>,
  args: { ...fieldArgs('Пароль', ''), showRules: true },
  argTypes: {
    ...fieldArgTypes,
    showRules: { name: 'validation-list', control: 'boolean', description: 'Figma: _password-validation-list — правила під полем під час введення' },
  },
  render: (args) => <Demo {...args} />,
  decorators: [fieldWidth],
  parameters: {
    docs: {
      description: {
        component:
          'Figma: Inputs → inputs/password (28724:40596). Кнопка-«око» показує пароль (aria-pressed). Правила видно, поки поле у фокусі; виконані стають зеленими. Зі статусом замість правил — повідомлення.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Клацніть у поле й вводьте пароль — правила оновлюються. */
export const Playground: Story = {};

/** Figma: стани default, filled (прихований і видимий пароль — «оком»), disabled, error, warning, success. Focus — кліком. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={matrixStyle}>
      <PasswordInput label="Password" />
      <PasswordInput label="Password" defaultValue="Password123*" />
      <PasswordInput label="Password" placeholder="Input text" disabled />
      <PasswordInput label="Password" defaultValue="12" status="error" message="Пароль закороткий: щонайменше 6 символів" />
      <PasswordInput label="Password" defaultValue="Password123*" status="success" message="Feedback message" />
      <PasswordInput label="Password" defaultValue="Password123*" status="warning" message="Feedback message" />
    </div>
  ),
};
