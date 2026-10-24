import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { winDrawWin } from '../../storybook/mock/events';
import type { MarketCellSize } from './MarketCell';
import { MarketGroup } from './MarketGroup';

type Args = { size: MarketCellSize; count: number; showMore: boolean; onMore: () => void };

const meta = {
  title: 'Molecules/Market group',
  component: MarketGroup as unknown as ComponentType<Args>,
  args: { size: 'short', count: 3, showMore: true, onMore: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: ['short', 'long', 'card'], description: 'Розмір комірок (market-cell--v2 size)' },
    count: { name: 'markets', control: { type: 'range', min: 1, max: 3 }, description: 'Кількість комірок' },
    showMore: { name: 'button', control: 'boolean', description: 'Figma: bets → button «+23»' },
    onMore: { table: { disable: true } },
  },
  render: ({ size, count, showMore, onMore }) => (
    <div style={{ width: 304 }}>
      <MarketGroup size={size} markets={winDrawWin.slice(0, count)} moreLabel={showMore ? '+23' : undefined} moreAriaLabel="All markets, 23 more" onMore={onMore} aria-label="Match result" />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «🧩 Components» → Event → bets (21092:9796). Ряд ринків: комірки впритул (2px), крайні заокруглені назовні (rounded M), праворуч «+N» — решта ринків події.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: з кнопкою «+N» і без, 2 і 3 результати. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="3 results + more · 3 results · 2 results (yes / no)">
        <div style={{ width: 304 }}>
          <MarketGroup markets={winDrawWin} moreLabel="+23" />
        </div>
        <div style={{ width: 304 }}>
          <MarketGroup markets={winDrawWin} />
        </div>
        <div style={{ width: 304 }}>
          <MarketGroup size="long" markets={[{ label: 'Yes', odds: '2.14', trend: 'up' }, { label: 'No', odds: '1.67' }]} />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
