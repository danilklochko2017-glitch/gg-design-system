import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { ActionGroup } from './ActionGroup';

type Args = {
  showPrimary: boolean;
  primary: string;
  showSecondary: boolean;
  secondary: string;
  showTertiary: boolean;
  tertiary: string;
  divider: boolean;
  onClick: () => void;
};

const meta = {
  title: 'Components/Action group',
  component: ActionGroup as unknown as ComponentType<Args>,
  args: { showPrimary: true, primary: 'Підтвердити', showSecondary: true, secondary: 'Скасувати', showTertiary: true, tertiary: 'Пізніше', divider: true, onClick: fn() },
  argTypes: {
    showPrimary: { control: 'boolean', description: 'Figma: 👀 btn-primary' },
    primary: toggleArg('showPrimary', 'Текст головної кнопки'),
    showSecondary: { control: 'boolean', description: 'Figma: 👀 btn-secondary' },
    secondary: toggleArg('showSecondary', 'Текст другорядної кнопки'),
    showTertiary: { control: 'boolean', description: 'Figma: 👀 btn-tertiary' },
    tertiary: toggleArg('showTertiary', 'Текст третьої кнопки'),
    divider: { control: 'boolean', description: 'Figma: 👀 divider' },
    onClick: { table: { disable: true } },
  },
  render: ({ showPrimary, primary, showSecondary, secondary, showTertiary, tertiary, divider, onClick }) => (
    <ActionGroup
      divider={divider}
      primary={showPrimary ? { label: primary, onClick } : undefined}
      secondary={showSecondary ? { label: secondary, onClick } : undefined}
      tertiary={showTertiary ? { label: tertiary, onClick } : undefined}
    />
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: action-group (26644:43020). Розкладка залежить від ширини самої групи: до 640px — стовпчиком, 640–767 — рядком порівну, від 768 — tertiary ліворуч, решта праворуч.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const widths = [
  { label: 'type=0-639 (ширина 360px)', width: 'calc(var(--size-40) * 9)' },
  { label: 'type=640-767 (ширина 700px)', width: 'calc(var(--size-40) * 17.5)' },
  { label: 'type=768-more (ширина 900px)', width: 'calc(var(--size-40) * 22.5)' },
];

/** Три розкладки з Figma — за шириною контейнера. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {widths.map(({ label, width }) => (
        <MatrixRow key={label} label={label}>
          <div style={{ width, maxWidth: '100%', background: 'var(--bg-surface-sunken-2)' }}>
            <ActionGroup primary={{ label: 'Primary' }} secondary={{ label: 'Secondary' }} tertiary={{ label: 'Tertiary' }} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
