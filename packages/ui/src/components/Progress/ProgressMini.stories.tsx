import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ProgressBar } from './Progress';

type Args = { value: number };

const meta = {
  title: 'Components/Progress/Progress mini',
  component: ProgressBar as unknown as ComponentType<Args>,
  args: { value: 60 },
  argTypes: {
    value: { name: 'progress', control: { type: 'range', min: 0, max: 100, step: 1 }, description: 'Заповнення, %' },
  },
  render: ({ value }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 6 + var(--size-18))' }}>
      <ProgressBar size="mini" value={value} aria-label="Прогрес" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component: 'Figma: progress/progress-mini (23135:16555). Смуга 2px, сіре заповнення — `<ProgressBar size="mini" />`. Анімована смуга часу в тості — у Toast.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: progress-mini. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="progress-mini">
        <div style={{ width: 'calc(var(--size-40) * 6 + var(--size-18))' }}>
          <ProgressBar size="mini" value={60} aria-label="60%" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
