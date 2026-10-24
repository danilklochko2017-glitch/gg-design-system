import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { BonusIcon, InfoIcon } from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { homeImages } from '../../storybook/mock/home';
import { Button } from '../Button/Button';
import { TimerSmall } from '../Timer/Timer';
import { PromoCard } from './PromoCard';

type Args = { title: string; prize: string; showTimer: boolean; showImage: boolean; onAction: () => void };

const endsAt = Date.now() + (23 * 60 + 55) * 60 * 1000;

const meta = {
  title: 'Molecules/Promo card',
  component: PromoCard as unknown as ComponentType<Args>,
  args: { title: 'Magic Luck Tournament', prize: '200 000 UAH', showTimer: true, showImage: true, onAction: fn() },
  argTypes: {
    title: { control: 'text', description: 'Назва турніру' },
    prize: { control: 'text', description: 'Призовий фонд' },
    showTimer: { name: 'timer', control: 'boolean', description: 'TimerSmall «Ends in»' },
    showImage: { name: 'graphics', control: 'boolean', description: 'Графіка акції' },
    onAction: { table: { disable: true } },
  },
  render: ({ title, prize, showTimer, showImage, onAction }) => (
    <div style={{ width: 308 }}>
      <PromoCard
        title={title}
        timer={showTimer ? <TimerSmall endsAt={endsAt} text="Ends in" units={['hours', 'minutes']} /> : undefined}
        info={<Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label="Tournament rules" />}
        image={showImage ? homeImages.promoGraphic : undefined}
        prizeIcon={<BonusIcon />}
        prizeLabel="Prize fund"
        prize={prize}
        actionLabel="Participate"
        onAction={onAction}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma «Main Page» → Promo Activity → tournament card (15705:25421). У «🧩 Components» картки немає — зроблено за макетом команди; таймер — бібліотечний TimerSmall замість Chip status.',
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
  args: { title: 'Magic Luck Tournament with the biggest prize pool of the season' },
};

/** З таймером і графікою та без них. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="full · without timer and graphics">
        <div style={{ width: 308 }}>
          <PromoCard
            title="Magic Luck Tournament"
            timer={<TimerSmall endsAt={endsAt} text="Ends in" units={['hours', 'minutes']} />}
            image={homeImages.promoGraphic}
            prizeIcon={<BonusIcon />}
            prizeLabel="Prize fund"
            prize="200 000 UAH"
            actionLabel="Participate"
          />
        </div>
        <div style={{ width: 308 }}>
          <PromoCard title="Weekly Cashback" prizeIcon={<BonusIcon />} prizeLabel="Cashback" prize="10%" actionLabel="Get bonus" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
