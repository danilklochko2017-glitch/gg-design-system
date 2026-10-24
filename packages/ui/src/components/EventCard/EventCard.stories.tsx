import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { BetbuilderIconIcon, LiveStreamIcon } from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { BettingESportFootballIcon } from '../../icons/icons.generated';
import { homeMarketGroups, teams, winDrawWin } from '../../storybook/mock/events';
import { Tag } from '../Tag/Tag';
import { EventCard } from './EventCard';

type Args = { live: boolean; showTags: boolean; showMore: boolean; favorite: boolean; showLeague: boolean; groups: boolean; home: string; away: string; onMore: () => void };

const liveTags = (
  <>
    <Tag variant="live">{['1st map', '29:19']}</Tag>
    <Tag icon={<LiveStreamIcon />} aria-label="Live stream" />
    <Tag icon={<BetbuilderIconIcon />} aria-label="Bet builder" />
  </>
);

function Card({ live, showTags, showMore, favorite: initial, showLeague, groups, home, away, onMore }: Args) {
  const [favorite, setFavorite] = useState(initial);
  return (
    <div style={{ width: 328 }}>
      <EventCard
        live={live}
        home={live ? { ...teams[home]!, score: 36, period: 1, leading: true } : teams[home]!}
        away={live ? { ...teams[away]!, score: 22, period: 0, trailing: true } : teams[away]!}
        time="18:00"
        date="Today"
        tags={showTags ? (live ? liveTags : <Tag>{['Tomorrow', '22:00']}</Tag>) : undefined}
        league={showLeague ? { name: 'England. Premier League', icon: <BettingESportFootballIcon />, href: '#league' } : undefined}
        markets={groups ? undefined : winDrawWin}
        marketGroups={groups ? homeMarketGroups : undefined}
        marketAlign={groups ? 'start' : undefined}
        moreLabel={showMore ? '+23' : undefined}
        moreAriaLabel="All markets, 23 more"
        onMore={onMore}
        favorite={favorite}
        onFavoriteChange={setFavorite}
      />
    </div>
  );
}

const meta = {
  title: 'Molecules/Event card',
  component: EventCard as unknown as ComponentType<Args>,
  args: { live: false, showTags: true, showMore: true, favorite: false, showLeague: false, groups: false, home: 'chelsea', away: 'mancity', onMore: fn() },
  argTypes: {
    live: { control: 'boolean', description: 'Figma: vs live — on: команди рядками з рахунком; off: логотипи по краях, час по центру' },
    showTags: { name: 'description', control: 'boolean', description: 'Figma: top → description — теги' },
    showMore: { name: 'button', control: 'boolean', description: 'Figma: bets → «+23»' },
    favorite: { control: 'boolean', description: 'Figma: button/rounded favorite — в обраному' },
    showLeague: { name: 'league', control: 'boolean', description: 'Смуга ліги над карткою (40px), як на головній' },
    groups: { name: 'market groups', control: 'boolean', description: 'Групи ринків з назвами («1x2», «Handicap»), вирівняні ліворуч — як на головній' },
    home: { control: 'select', options: Object.keys(teams), description: 'Перша команда' },
    away: { control: 'select', options: Object.keys(teams), description: 'Друга команда' },
    onMore: { table: { disable: true } },
  },
  render: (args) => <Card {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «🧩 Components» → Event → event-card bg=bet (21338:2447). Теги стану, обране, команди (vs live on / off), ряд ринків. Вибір коефіцієнта — у MarketCell (aria-pressed). Варіанти prediction (прогнози) — окремо, коли знадобляться.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі назви команд обрізаються трикрапкою. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { home: 'psg', away: 'brugge' },
};

/** Figma: vs live off / on; з лігою й групами ринків — як на головній. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="prematch · live">
        <Card live={false} showTags showMore favorite={false} showLeague={false} groups={false} home="chelsea" away="mancity" onMore={() => {}} />
        <Card live showTags showMore favorite showLeague={false} groups={false} home="navi" away="fnatic" onMore={() => {}} />
      </MatrixRow>
      <MatrixRow label="league · market groups (головна)">
        <Card live={false} showTags showMore={false} favorite={false} showLeague groups home="chelsea" away="mancity" onMore={() => {}} />
      </MatrixRow>
    </Matrix>
  ),
};
