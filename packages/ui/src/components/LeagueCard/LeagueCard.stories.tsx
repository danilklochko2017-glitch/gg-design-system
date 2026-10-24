import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { BonusIcon, CalendarIcon, CoreGeneralTournamentsIcon, LeaguesIcon } from '../../icons/icons.generated';
import { homeImages } from '../../storybook/mock/home';
import { LeagueCard } from './LeagueCard';

type Args = {
  // state=login
  name: string;
  league: string;
  progress: number;
  showStats: boolean;
  // state=not login — лише тексти блоків
  title: string;
  description: string;
  actionLabel: string;
  feature1Title: string;
  feature1Description: string;
  feature2Title: string;
  feature2Description: string;
  feature3Title: string;
  feature3Description: string;
};

const PLAYER_KEYS = ['name', 'league', 'progress', 'showStats'] as const;
const GUEST_KEYS = ['title', 'description', 'actionLabel', 'feature1Title', 'feature1Description', 'feature2Title', 'feature2Description', 'feature3Title', 'feature3Description'] as const;
/** Приховати контроли іншого стану: у кожного стану — лише свої властивості. */
const hide = (keys: readonly (keyof Args)[]) => Object.fromEntries(keys.map((k) => [k, { table: { disable: true } }]));

/** Контроли стану not login — лише тексти блоків (table.disable: false перекриває приховування в meta). */
const guestTypes = Object.fromEntries(
  Object.entries({
    title: { control: 'text', description: 'Заголовок' },
    description: { control: 'text', description: 'Опис' },
    actionLabel: { name: 'button', control: 'text', description: 'Кнопка' },
    feature1Title: { name: 'tile 1 · title', control: 'text', description: 'Плитка 1 — заголовок' },
    feature1Description: { name: 'tile 1 · description', control: 'text', description: 'Плитка 1 — опис' },
    feature2Title: { name: 'tile 2 · title', control: 'text', description: 'Плитка 2 — заголовок' },
    feature2Description: { name: 'tile 2 · description', control: 'text', description: 'Плитка 2 — опис' },
    feature3Title: { name: 'tile 3 · title', control: 'text', description: 'Плитка 3 — заголовок' },
    feature3Description: { name: 'tile 3 · description', control: 'text', description: 'Плитка 3 — опис' },
  }).map(([k, v]) => [k, { ...v, table: { disable: false } }]),
);

const stats = [
  { label: 'League Bonus', icon: <BonusIcon />, indicator: true, href: '#bonus' },
  { value: '12/35', label: 'Achievements', icon: <CoreGeneralTournamentsIcon />, href: '#achievements' },
  { value: 'Top 100', label: 'Leaderboard', icon: <LeaguesIcon />, href: '#leaderboard' },
  { value: '456', label: 'Days with GG.BET', icon: <CalendarIcon /> },
];

const meta = {
  title: 'Organisms/League card',
  component: LeagueCard as unknown as ComponentType<Args>,
  args: {
    name: 'Smeasur_KIGVCF',
    league: 'Silver league',
    progress: 50,
    showStats: true,
    title: 'GG Leagues',
    description: 'Your time has come: play, compete, become a legend',
    actionLabel: 'Create an avatar',
    feature1Title: 'Enter the top league',
    feature1Description: 'Play, earn points, and climb the rankings. The higher the league, the greater the rewards',
    feature2Title: 'Collect achievements',
    feature2Description: 'Build your own trophy collection — from your first login to winning streaks — and track your progress',
    feature3Title: 'Make your mark',
    feature3Description: 'Personalize your profile with unique avatars and frames — stand out!',
  },
  argTypes: {
    name: { control: 'text', description: 'Нік' },
    league: { control: 'text', description: 'Ліга' },
    progress: { control: { type: 'range', min: 0, max: 200 }, description: 'Прогрес до наступної ліги (з 200)' },
    showStats: { name: 'stats', control: 'boolean', description: 'Плитки досягнень' },
    ...hide(GUEST_KEYS),
  },
  render: ({ name, league, progress, showStats }) => (
    <LeagueCard
      avatar={homeImages.avatar}
      name={name}
      league={league}
      progress={progress}
      progressMax={200}
      progressLabel={`${progress} / 200`}
      coins="23 330"
      stats={showStats ? stats : []}
    />
  ),
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Figma «Main Page» → GG League: state login (12381:182907) і not login (`state="guest"`, 12380:177255). Аватар у рамці ліги, нік, ліга, прогрес і монети; плитки досягнень (значення, іконка 15%, підпис). Збирає ProgressBar; у «🧩 Components» блоку немає — за макетом команди.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Figma: state=login — гравець з аватаром ліги. */
export const Playground: Story = {};

/** Figma: state=not login (12380:177255) — запрошення гостю: арт, аватар-приклад, «Create an avatar», плитки можливостей. Змінюються лише тексти блоків. */
export const Guest: Story = {
  argTypes: {
    ...hide(PLAYER_KEYS),
    ...guestTypes,
  },
  render: (a) => (
    <LeagueCard
      state="guest"
      art={homeImages.leagueArt}
      image={homeImages.leagueAvatar}
      title={a.title}
      description={a.description}
      actionLabel={a.actionLabel}
      features={[
        { icon: <img src={homeImages.leagueTop} alt="" />, title: a.feature1Title, description: a.feature1Description },
        { icon: <img src={homeImages.leagueAchievements} alt="" />, title: a.feature2Title, description: a.feature2Description },
        { icon: <img src={homeImages.leagueMark} alt="" />, title: a.feature3Title, description: a.feature3Description },
      ]}
    />
  ),
};

/** Довгий нік обрізається трикрапкою. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { name: 'Smeasur_KIGVCF_the_longest_nickname_ever' },
};
