import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { homeImages } from '../../storybook/mock/home';
import { teams, winDrawWin } from '../../storybook/mock/events';
import { EventCard, type EventTeam } from '../EventCard/EventCard';
import { Tabs } from '../Tabs/Tabs';
import { TournamentShowcase } from './TournamentShowcase';

type Args = { title: string; count: number; onAction: () => void };

function Showcase({ title, count, onAction }: Args) {
  const [tab, setTab] = useState('laliga');
  const pairs: [EventTeam, EventTeam][] = [
    [teams.chelsea!, teams.mancity!],
    [teams.psg!, teams.brugge!],
    [teams.navi!, teams.fnatic!],
  ];
  return (
    <TournamentShowcase
      background={homeImages.tournamentsBg}
      title={title}
      tabs={
        <Tabs
          variant="segment"
          aria-label="Tournament"
          value={tab}
          onChange={setTab}
          items={[
            { value: 'laliga', label: 'LaLiga' },
            { value: 'ti', label: 'The International 2025' },
          ]}
        />
      }
      actionLabel="Join tournament"
      onAction={onAction}
    >
      {pairs.slice(0, count).map(([home, away], i) => (
        <EventCard key={i} home={home} away={away} time="18:00" date="Tomorrow" markets={winDrawWin} />
      ))}
    </TournamentShowcase>
  );
}

const meta = {
  title: 'Organisms/Tournament showcase',
  component: TournamentShowcase as unknown as ComponentType<Args>,
  args: { title: 'The World’s Hottest Tournaments', count: 3, onAction: fn() },
  argTypes: {
    title: { control: 'text', description: 'Заголовок' },
    count: { name: 'cards', control: { type: 'range', min: 1, max: 3 }, description: 'Кількість карток подій' },
    onAction: { table: { disable: true } },
  },
  render: (args) => <Showcase {...args} />,
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Figma «Main Page» → Top Tournaments (12381:182905). Фото з затемненням, заголовок, Tabs segment, EventCard (напівпрозорі з розмиттям) і «Join tournament». У «🧩 Components» блоку немає — за макетом команди.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
