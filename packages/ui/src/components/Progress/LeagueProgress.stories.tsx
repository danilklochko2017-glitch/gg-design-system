import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { LeagueProgress, type LeagueProgressSize } from './LeagueProgress';

type Args = { value: number; max: number; size: LeagueProgressSize };

const meta = {
  title: 'Atoms/Progress/League progress',
  component: LeagueProgress as unknown as ComponentType<Args>,
  args: { value: 50, max: 298, size: 'sm' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 298 }, description: 'Очки ліги' },
    max: { control: 'number', description: 'Очки до наступної ліги' },
    size: { control: 'inline-radio', options: ['sm', 'md'], description: 'Figma: size — sm-24 / md-32' },
  },
  render: (args) => (
    <div style={{ width: args.size === 'md' ? 308 : 223 }}>
      <LeagueProgress {...args} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «🧩 Components» → 👾 GAMIFICATION → progress-bar (26388:2972). Очки до наступної ліги: обводка brand, скошені сегменти, корона й «50 / 298» по центру. Звичайний прогрес (відіграш) — Progress bar.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: size sm-24 / md-32; порожній і повний. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="size sm · md">
        <div style={{ width: 223 }}>
          <LeagueProgress value={50} max={298} />
        </div>
        <div style={{ width: 308 }}>
          <LeagueProgress value={50} max={298} size="md" />
        </div>
      </MatrixRow>
      <MatrixRow label="0 · 100%">
        <div style={{ width: 223 }}>
          <LeagueProgress value={0} max={298} />
        </div>
        <div style={{ width: 223 }}>
          <LeagueProgress value={298} max={298} />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
