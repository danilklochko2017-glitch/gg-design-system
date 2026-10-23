import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ProgressBar } from './Progress';

type Args = { value: number };

const meta = {
  title: 'Components/Progress/Progress bar',
  component: ProgressBar as unknown as ComponentType<Args>,
  args: { value: 40 },
  argTypes: {
    value: { name: 'progress-percentage', control: { type: 'range', min: 0, max: 100, step: 1 }, description: 'Figma: progress-percentage (у Figma кроки по 10%, у коді — будь-яке)' },
  },
  render: ({ value }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 4 + var(--size-32))' }}>
      <ProgressBar value={value} aria-label="Прогрес" />
    </div>
  ),
  parameters: { docs: { description: { component: 'Figma: progress-bar (9921:12820). Смуга 4px, role="progressbar" зі значенням.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: progress-percentage 10…100%. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="10…100%">
        <div style={{ display: 'grid', gap: 'var(--size-16)', width: 'calc(var(--size-40) * 4 + var(--size-32))' }}>
          {[10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map((v) => (
            <ProgressBar key={v} value={v} aria-label={`${v}%`} />
          ))}
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
