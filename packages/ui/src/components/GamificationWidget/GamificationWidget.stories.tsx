import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { GamificationWidget, type GamificationWidgetProps } from './GamificationWidget';

const avatar = new URL('../../storybook/mock/avatar.png', import.meta.url).href;

const player: GamificationWidgetProps = { login: true, name: 'danylo', userId: '123456', avatar, league: 'Майор', points: '500/1 000', coins: '100 000' };

type Args = { login: boolean; showAvatar: boolean; indicator: boolean; season: boolean; loading: boolean; compact: boolean };

const meta = {
  title: 'Molecules/Gamification widget',
  component: GamificationWidget as unknown as ComponentType<Args>,
  args: { login: true, showAvatar: true, indicator: true, season: false, loading: false, compact: false },
  argTypes: {
    login: { control: 'boolean', description: 'Figma: states no login / login-*' },
    showAvatar: { control: 'boolean', description: 'Figma: login-new-no avatar — без аватара порожній шестикутник', if: { arg: 'login' } },
    indicator: { control: 'boolean', description: 'Figma: notification-indicator на аватарі', if: { arg: 'login' } },
    season: { control: 'boolean', description: 'Figma: login-with time — кінець сезону', if: { arg: 'login' } },
    loading: { control: 'boolean', description: 'Figma: states=loading' },
    compact: { control: 'boolean', description: 'Figma: gamification-widget-casino size=short — для згорнутого бічного меню' },
  },
  render: ({ login, showAvatar, indicator, season, loading, compact }) => (
    <div style={{ width: compact ? 'calc(var(--size-40) * 2)' : 'calc(var(--size-40) * 8 + var(--size-8))' }}>
      <GamificationWidget
        {...(login ? player : {})}
        login={login}
        avatar={showAvatar ? avatar : undefined}
        indicator={indicator}
        seasonEndsIn={season ? '20 днів 12 год 35 хв' : undefined}
        loading={loading}
        compact={compact}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «Кабінет — Персональні дані» → gamification-widget (6735:82932). Банер GG Leagues без входу або картка гравця: аватар, ім’я, ID з копіюванням (на мить — «Скопійовано»), ліга, очки, монети. Уся картка — посилання, кнопка ID — окрема.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довге ім'я обрізається трикрапкою, шеврон лишається на місці. */
export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  name: 'Long label',
  render: () => (
    <div style={{ width: 'calc(var(--size-40) * 7)' }}>
      <GamificationWidget {...player} name="konstantin.konstantinopolsky@gmail.com" coins="1 000 000 000" points="14 999/50 000" league="Діамант" />
    </div>
  ),
};

/** Figma: no login, login-new, login-new-no avatar, login-full, login-with time, loading, size=short. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(
        [
          ['no login', {}],
          ['login-new', { ...player, avatar: undefined, league: 'Претендент', points: '0/100', coins: '0' }],
          ['login-full', { ...player, indicator: true }],
          ['login-with time', { ...player, seasonEndsIn: '20 днів 12 год 35 хв' }],
          ['loading', { loading: true }],
        ] as const
      ).map(([label, props]) => (
        <MatrixRow key={label} label={label}>
          <div style={{ width: 'calc(var(--size-40) * 8 + var(--size-8))' }}>
            <GamificationWidget {...props} />
          </div>
        </MatrixRow>
      ))}
      <MatrixRow label="size=short · no login / login">
        <div style={{ display: 'flex', gap: 'var(--size-16)' }}>
          <div style={{ width: 'calc(var(--size-40) * 2)' }}>
            <GamificationWidget compact />
          </div>
          <div style={{ width: 'calc(var(--size-40) * 2)' }}>
            <GamificationWidget {...player} indicator compact />
          </div>
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
