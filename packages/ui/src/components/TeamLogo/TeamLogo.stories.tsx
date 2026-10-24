import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { teamLogos } from '../../storybook/mock/teams';
import { TeamLogo, type TeamLogoSize } from './TeamLogo';

type Args = { team: string; size: TeamLogoSize; indicator: boolean; name: string };

const meta = {
  title: 'Atoms/Team logo',
  component: TeamLogo as unknown as ComponentType<Args>,
  args: { team: 'chelsea', size: 'lg', indicator: false, name: 'Chelsea' },
  argTypes: {
    team: { name: 'logo/betting/sport', control: 'select', options: ['none', ...Object.keys(teamLogos)], description: 'Логотип з Figma logo/betting' },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'], description: 'sm 20 (рядок команди) · md 32 (передматчева картка) · lg 40 (team-logo)' },
    indicator: { name: 'point', control: 'boolean', description: 'Figma: point — білий індикатор у куті' },
    name: { control: 'text', description: 'Назва команди (літера-заглушка без логотипа)' },
  },
  render: ({ team, size, indicator, name }) => <TeamLogo src={team === 'none' ? undefined : teamLogos[team]} name={name} size={size} indicator={indicator} decorative={false} />,
  parameters: { docs: { description: { component: 'Figma: «🧩 Components» → ⚽ BETTING → team-logo (21272:955). Логотип у колі; без логотипа — перша літера назви.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Розміри, з індикатором, без логотипа. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="size sm / md / lg · point · no logo">
        <TeamLogo src={teamLogos.navi} name="NAVI" size="sm" />
        <TeamLogo src={teamLogos.navi} name="NAVI" size="md" />
        <TeamLogo src={teamLogos.navi} name="NAVI" size="lg" />
        <TeamLogo src={teamLogos.navi} name="NAVI" size="lg" indicator />
        <TeamLogo name="Kolos Kovalivka" size="lg" />
      </MatrixRow>
    </Matrix>
  ),
};
