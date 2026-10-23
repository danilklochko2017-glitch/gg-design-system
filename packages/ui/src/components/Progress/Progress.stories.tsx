import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { ProgressBar, ProgressWidget } from './Progress';

type Args = { value: number; title: string; trailingValue: string; showDescription: boolean; description: string };

const meta = {
  title: 'Components/Progress',
  component: ProgressWidget as unknown as ComponentType<Args>,
  args: { value: 75, title: 'Відіграш бонусу', trailingValue: '750 / 1000 ₴', showDescription: true, description: 'Залишилося 3 дні' },
  argTypes: {
    value: { name: 'progress-percentage', control: { type: 'range', min: 0, max: 100, step: 1 }, description: 'Figma: progress-percentage (у Figma кроки по 10%)' },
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
  parameters: {
    docs: {
      description: {
        component:
          'Figma: progress-bar (9921:12820), progress/progress-widget (9882:27), progress/progress-mini (23135:16555). role="progressbar" зі значенням; у ProgressWidget смуга названа заголовком. Смуга з анімацією в тості — Toast.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі заголовок і значення переносяться, смуга не ламається. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Відіграш привітального бонусу на перший депозит', trailingValue: '12 750 / 40 000 ₴' },
};

/** Figma: progress-bar 10–100%, progress-mini, progress-widget. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="progress-bar · 10…100%">
        <div style={{ display: 'grid', gap: 'var(--size-16)', width: 'calc(var(--size-40) * 4 + var(--size-32))' }}>
          {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => (
            <ProgressBar key={v} value={v} aria-label={`${v}%`} />
          ))}
        </div>
      </MatrixRow>
      <MatrixRow label="progress-mini">
        <div style={{ width: 'calc(var(--size-40) * 6 + var(--size-18))' }}>
          <ProgressBar size="mini" value={60} aria-label="60%" />
        </div>
      </MatrixRow>
      <MatrixRow label="progress-widget">
        <div style={{ width: 'calc(var(--size-40) * 6 + var(--size-18))' }}>
          <ProgressWidget value={10} title="Title" trailingValue="Value" description="Description" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
