import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { teamLogos } from '../../storybook/mock/teams';
import { MarketCell, type MarketCellSize, type MarketCellState, type MarketCellTrend } from './MarketCell';

type Args = { label: string; odds: string; oldOdds: string; size: MarketCellSize; state: MarketCellState; trend: MarketCellTrend | 'none'; showImage: boolean; onClick: () => void };

const SIZES: MarketCellSize[] = ['outrights', 'short', 'long', 'card'];
const STATES: MarketCellState[] = ['default', 'disabled', 'win', 'lose', 'selected', 'selected-bb'];
const WIDTH: Record<MarketCellSize, string> = { outrights: '160px', short: '80px', long: '128px', card: '128px' };

const meta = {
  title: 'Atoms/Market cell',
  component: MarketCell as unknown as ComponentType<Args>,
  args: { label: 'Very Long Bet Result', odds: '2.14', oldOdds: '', size: 'short', state: 'default', trend: 'none', showImage: true, onClick: fn() },
  argTypes: {
    label: { name: 'lable', control: 'text', description: 'Figma: lable — назва результату' },
    odds: { control: 'text', description: 'Figma: coefficient — коефіцієнт' },
    oldOdds: { name: 'boost', control: 'text', description: 'Figma: coefficient/boost — старий коефіцієнт, закреслений' },
    size: { control: 'inline-radio', options: SIZES, description: 'Figma: size' },
    state: { control: 'select', options: STATES, description: 'Figma: state' },
    trend: { control: 'inline-radio', options: ['none', 'up', 'down'], description: 'Figma: bet-overlay increase / decrease + bet-corner' },
    showImage: { name: 'player-img', control: 'boolean', description: 'Figma: player-img (size=outrights)', if: { arg: 'size', eq: 'outrights' } },
    onClick: { table: { disable: true } },
  },
  render: ({ label, odds, oldOdds, size, state, trend, showImage, onClick }) => (
    <div style={{ width: WIDTH[size] }}>
      <MarketCell
        label={label}
        odds={odds}
        oldOdds={oldOdds || undefined}
        size={size}
        state={state}
        trend={trend === 'none' ? undefined : trend}
        image={showImage ? <img src={teamLogos.chelsea} alt="" /> : undefined}
        edge="both"
        onClick={onClick}
        style={{ width: '100%' }}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «🧩 Components» → Markets → market-cell--v2 (27099:4080). Коефіцієнт, на який ставлять: кнопка з aria-pressed (вибрано — у купоні). Hover — наведенням. win / lose / disabled — лише показ. Ширина — від контейнера (у групі ринків комірки ділять ряд порівну).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довга назва результату обрізається трикрапкою, коефіцієнт лишається видимим. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { label: 'Manchester City or draw — both teams to score', size: 'long' },
};

/** Figma: bet-overlay increase / decrease, boost — старий коефіцієнт закреслено. */
export const Trend: Story = {
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--size-8)' }}>
      <div style={{ width: 80 }}>
        <MarketCell label="1" odds="21.43" oldOdds="16.24" trend="up" edge="start" style={{ width: '100%' }} />
      </div>
      <div style={{ width: 80 }}>
        <MarketCell label="2" odds="1.67" trend="down" edge="end" style={{ width: '100%' }} />
      </div>
    </div>
  ),
};

/** Figma: size × state. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {SIZES.map((size) => (
        <MatrixRow key={size} label={`size ${size} · state default / disabled / win / lose / selected / selected-bb`}>
          {STATES.map((state) => (
            <div key={state} style={{ width: WIDTH[size] }}>
              <MarketCell
                label="Very Long Bet Result"
                odds="0.00"
                size={size}
                state={state}
                image={size === 'outrights' ? <img src={teamLogos.chelsea} alt="" /> : undefined}
                style={{ width: '100%' }}
              />
            </div>
          ))}
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
