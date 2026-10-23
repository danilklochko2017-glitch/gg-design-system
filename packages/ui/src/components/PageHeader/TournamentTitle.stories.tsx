import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Chip } from '../Chip/Chip';
import { DateRange } from '../Timer/Timer';
import { TournamentTitle } from './PageHeader';

type Args = { title: string; chips: boolean };

const meta = {
  title: 'Components/Page header/Tournament title',
  component: TournamentTitle as unknown as ComponentType<Args>,
  args: { title: 'Турнір тижня', chips: true },
  argTypes: {
    title: { control: 'text', description: 'Figma: title' },
    chips: { control: 'boolean', description: 'Figma: 👀 chips — чип під заголовком' },
  },
  render: ({ title, chips }) => (
    <TournamentTitle
      title={title}
      period={
        <DateRange full live>
          Період акції: 29.06.2026 – 06.07.2026
        </DateRange>
      }
    >
      {chips && <Chip label="Учасники" icon={<IconTemplate />} counter={999} notification />}
    </TournamentTitle>
  ),
  parameters: { docs: { description: { component: 'Figma: layout/tournament-title (9853:1885). Період (DateRange), назва турніру — h1, під нею чип.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довга назва переноситься по центру. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Великий осінній турнір із призовим фондом 1 000 000 ₴' },
};

/** Figma: chips on / off. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="chips on">
        <TournamentTitle title="Tournament Title" period={<DateRange full live>Promotion periods: 29.06.2026 - 06.07.2026</DateRange>}>
          <Chip label="Name" icon={<IconTemplate />} counter={999} notification />
        </TournamentTitle>
      </MatrixRow>
      <MatrixRow label="chips off">
        <TournamentTitle title="Tournament Title" period={<DateRange full live>Promotion periods: 29.06.2026 - 06.07.2026</DateRange>} />
      </MatrixRow>
    </Matrix>
  ),
};
