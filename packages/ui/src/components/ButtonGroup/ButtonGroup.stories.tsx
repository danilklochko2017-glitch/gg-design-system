import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { fn } from 'storybook/test';
import * as Icons from '../../icons/icons.generated';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ButtonGroup, type ButtonGroupItem } from './ButtonGroup';

// Figma: slot — до 8 кнопок. У Controls кожна кнопка — вибір іконки з бібліотеки; none — кнопки немає.
const SLOTS = 8;
const slotKeys = Array.from({ length: SLOTS }, (_, i) => `button${i + 1}` as const);
type SlotKey = (typeof slotKeys)[number];

type Args = { size: 'md' | 'lg'; onClick: () => void } & Record<SlotKey, ReactNode>;

const templates = (count: number, onClick?: () => void): ButtonGroupItem[] =>
  Array.from({ length: count }, (_, i) => ({ icon: <IconTemplate />, label: `Дія ${i + 1}`, onClick }));

const meta = {
  title: 'Components/Buttons/Button group',
  component: ButtonGroup as unknown as ComponentType<Args>,
  args: {
    size: 'md',
    ...(Object.fromEntries(slotKeys.map((key, i) => [key, i < 6 ? 'IconTemplate' : 'none'])) as Record<SlotKey, ReactNode>),
    onClick: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'lg'], description: 'Figma: size (md-32 / lg-40)' },
    ...Object.fromEntries(slotKeys.map((key, i) => [key, { ...iconArg(`Figma: slot — кнопка ${i + 1}; none — без неї`), name: `button ${i + 1}` }])),
    onClick: { table: { disable: true } },
  },
  render: ({ size, onClick, ...slots }) => {
    const items = slotKeys.flatMap((key, i) => (slots[key] ? [{ icon: slots[key], label: `Дія ${i + 1}`, onClick }] : []));
    return <ButtonGroup aria-label="Дії" size={size} items={items} />;
  },
  parameters: {
    docs: {
      description: {
        component: 'Figma: button-group (15178:11074). Кнопки-іконки Button secondary в одній «плашці» з просвітом 1px. Кожна кнопка має label — його чує скринрідер і видно в підказці.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Приклад: перемикання вигляду і сортування ігор. */
export const Example: Story = {
  parameters: matrixParameters,
  render: () => (
    <ButtonGroup
      aria-label="Вигляд і сортування"
      items={[
        { icon: <Icons.ListIcon />, label: 'Списком' },
        { icon: <Icons.SearchIcon />, label: 'Пошук' },
        { icon: <Icons.CopyIcon />, label: 'Копіювати посилання', disabled: true },
      ]}
    />
  ),
};

/** Figma: size md-32 і lg-40. Hover — наведенням, фокус — Tab. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="size=md-32">
        <ButtonGroup aria-label="md" items={templates(6)} />
      </MatrixRow>
      <MatrixRow label="size=lg-40">
        <ButtonGroup aria-label="lg" size="lg" items={templates(6)} />
      </MatrixRow>
    </Matrix>
  ),
};
