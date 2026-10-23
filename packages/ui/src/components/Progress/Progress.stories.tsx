import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { ProgressWidget } from './Progress';

type Args = { value: number; title: string; trailingValue: string; showDescription: boolean; description: string };

const meta = {
  title: 'Components/Progress/Progress widget',
  component: ProgressWidget as unknown as ComponentType<Args>,
  args: { value: 75, title: 'Відіграш бонусу', trailingValue: '750 / 1000 ₴', showDescription: true, description: 'Залишилося 3 дні' },
  argTypes: {
    value: { name: 'progress-percentage', control: { type: 'range', min: 0, max: 100, step: 1 }, description: 'Figma: progress-percentage' },
    title: { control: 'text', description: 'Figma: title' },
    trailingValue: { name: 'trailing-value', control: 'text', description: 'Figma: trailing-value' },
    showDescription: { name: 'description', control: 'boolean', description: 'Figma: 👀 description' },
    description: { ...toggleArg('showDescription', 'Текст опису'), name: 'description text' },
  },
  render: ({ value, title, trailingValue, showDescription, description }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 6 + var(--size-18))' }}>
      <ProgressWidget value={value} title={title} trailingValue={trailingValue} description={showDescription ? description : undefined} />
    </div>
  ),
  parameters: { docs: { description: { component: 'Figma: progress/progress-widget (9882:27). Смуга названа заголовком (aria-labelledby) і описана описом.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі заголовок і значення переносяться, смуга не ламається. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Відіграш привітального бонусу на перший депозит', trailingValue: '12 750 / 40 000 ₴' },
};

/** Figma: з описом і без. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="description on / off">
        <div style={{ display: 'grid', gap: 'var(--size-16)', width: 'calc(var(--size-40) * 6 + var(--size-18))' }}>
          <ProgressWidget value={10} title="Title" trailingValue="Value" description="Description" />
          <ProgressWidget value={10} title="Title" trailingValue="Value" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
