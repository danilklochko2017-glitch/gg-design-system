import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { DateRange } from './Timer';

type Args = { type: 'preview' | 'full'; text: string; badge: boolean };

const meta = {
  title: 'Components/Timer/Date range',
  component: DateRange as unknown as ComponentType<Args>,
  args: { type: 'full', text: 'Період акції: 29.06.2026 – 06.07.2026', badge: true },
  argTypes: {
    type: { control: 'inline-radio', options: ['preview', 'full'], description: 'Figma: type — preview (короткий, білий) / full (повний, сірий)' },
    text: { control: 'text', description: 'Текст періоду' },
    badge: { control: 'boolean', description: 'Figma: 👀 badge — LIVE (лише full)', if: { arg: 'type', eq: 'full' } },
  },
  render: ({ type, text, badge }) => (
    <DateRange full={type === 'full'} live={badge}>
      {text}
    </DateRange>
  ),
  parameters: { docs: { description: { component: 'Figma: timer/date-range (21046:1945). Період дії акції з іконкою календаря.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: type preview / full. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="type=preview">
        <DateRange>20.05 - 05.08</DateRange>
      </MatrixRow>
      <MatrixRow label="type=full · badge">
        <DateRange full live>
          Promotion periods: 29.06.2026 - 06.07.2026
        </DateRange>
      </MatrixRow>
    </Matrix>
  ),
};
