import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { homeImages } from '../../storybook/mock/home';
import { ActionCard } from './ActionCard';

type Args = { label: string; title: string; description: string; actionLabel: string; showImage: boolean; onAction: () => void };

const meta = {
  title: 'Molecules/Action card',
  component: ActionCard as unknown as ComponentType<Args>,
  args: {
    label: 'Verification',
    title: 'Identity verification',
    description: 'Your account will be created after successful verification.',
    actionLabel: 'Start verification',
    showImage: true,
    onAction: fn(),
  },
  argTypes: {
    label: { control: 'text', description: 'Бейдж над назвою' },
    title: { control: 'text', description: 'Назва' },
    description: { control: 'text', description: 'Опис' },
    actionLabel: { control: 'text', description: 'Дія' },
    showImage: { name: 'image', control: 'boolean', description: 'Ілюстрація ліворуч' },
    onAction: { table: { disable: true } },
  },
  render: ({ showImage, ...args }) => (
    <div style={{ width: 632 }}>
      <ActionCard {...args} image={showImage ? homeImages.shield : undefined} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component: 'Figma «Main Page» → Personal Area (12381:182831). Наступний крок гравця: верифікація, бонус. У «🧩 Components» картки немає — зроблено за макетом команди.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий опис переноситься, кнопка лишається праворуч. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { description: 'Confirm your identity to unlock withdrawals, bonuses and higher limits. It takes less than two minutes with Diia.' },
};

/** Верифікація й бонус, як на головній. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="verification · bonus">
        <div style={{ width: 632 }}>
          <ActionCard image={homeImages.shield} label="Verification" title="Identity verification" description="Your account will be created after successful verification." actionLabel="Start verification" />
        </div>
        <div style={{ width: 632 }}>
          <ActionCard image={homeImages.ball} label="Your Bonus" title="Emotional welcome sports bonus" description="A super bonus is already available for you, plus a 200% discount" actionLabel="Get bonus" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
