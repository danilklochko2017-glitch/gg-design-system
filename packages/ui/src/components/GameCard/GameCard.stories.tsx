import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { casinoGames } from '../../storybook/mock/casino-games';
import { CustomBadge } from '../Badge/CustomBadge';
import { GameCard, type GameCardDevice } from './GameCard';

type Args = { device: GameCardDevice; title: string; provider: string; showBadge: boolean; favorites: boolean; demo: boolean; showText: boolean; loading: boolean; onPlay: () => void };

const WIDTH: Record<GameCardDevice, number> = { desktop: 158, mobile: 120 };

function Card({ device, title, provider, showBadge, favorites, demo, showText, loading, onPlay }: Args) {
  const [favorite, setFavorite] = useState(false);
  return (
    <div style={{ width: WIDTH[device] }}>
      <GameCard
        href="#"
        image={casinoGames[0]!}
        title={showText ? title : ''}
        provider={showText ? provider : undefined}
        device={device}
        badge={showBadge ? <CustomBadge variant="new">New</CustomBadge> : undefined}
        favorite={favorite}
        onFavoriteChange={favorites ? setFavorite : undefined}
        onPlay={demo ? onPlay : undefined}
        onDemo={demo ? onPlay : undefined}
        loading={loading}
      />
    </div>
  );
}

const meta = {
  title: 'Molecules/Game card',
  component: GameCard as unknown as ComponentType<Args>,
  args: { device: 'desktop', title: 'Win Win Fish Prawn Crab', provider: 'Provider', showBadge: true, favorites: true, demo: true, showText: true, loading: false, onPlay: fn() },
  argTypes: {
    device: { control: 'inline-radio', options: ['desktop', 'mobile'], description: 'Figma: device — desktop 158 (текст M-14) / mobile 120 (S-12)' },
    title: { control: 'text', description: 'Назва гри', if: { arg: 'showText' } },
    provider: { control: 'text', description: 'Провайдер', if: { arg: 'showText' } },
    showBadge: { name: 'badge', control: 'boolean', description: 'Figma: badge — CustomBadge', if: { arg: 'loading', truthy: false } },
    favorites: { control: 'boolean', description: 'Figma: favorites — зірочка', if: { arg: 'loading', truthy: false } },
    demo: { control: 'boolean', description: 'Figma: demo — оверлей «Play now / Demo» при наведенні', if: { arg: 'loading', truthy: false } },
    showText: { name: 'text', control: 'boolean', description: 'Figma: text', if: { arg: 'loading', truthy: false } },
    loading: { control: 'boolean', description: 'Figma: loading — скелетон' },
    onPlay: { table: { disable: true } },
  },
  render: (args) => <Card {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «🧩 Components» → 🎰 CASINO → game-card-new (16462:5708). Обкладинка й назва — посилання на гру; оверлей «Play now / Demo» з’являється при наведенні й фокусі. Ширина — від контейнера (у каруселі ContentBox).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довга назва обрізається трикрапкою. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Majestic Express Gold Run — Hold and Win', provider: 'Habanero Systems' },
};

/** Figma: device × loading, бейджі New / Tournament. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['desktop', 'mobile'] as const).map((device) => (
        <MatrixRow key={device} label={`device ${device} · badge new / tournament / none · loading`}>
          {(['new', 'tournament'] as const).map((variant, i) => (
            <div key={variant} style={{ width: WIDTH[device] }}>
              <GameCard
                href="#"
                image={casinoGames[i + 1]!}
                title="Win Win Fish Prawn Crab"
                provider="Provider"
                device={device}
                badge={<CustomBadge variant={variant}>{variant === 'new' ? 'New' : 'Tournament'}</CustomBadge>}
              />
            </div>
          ))}
          <div style={{ width: WIDTH[device] }}>
            <GameCard href="#" image={casinoGames[3]!} title="Win Win Fish Prawn Crab" provider="Provider" device={device} />
          </div>
          <div style={{ width: WIDTH[device] }}>
            <GameCard href="#" image="" title="" device={device} loading />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
