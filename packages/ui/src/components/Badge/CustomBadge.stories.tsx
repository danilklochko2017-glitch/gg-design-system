import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { CustomBadge, type CustomBadgeVariant } from './CustomBadge';

// Тексти — як у Figma; у застосунку вони локалізуються.
const samples: { variant: CustomBadgeVariant; text: string; seats?: string }[] = [
  { variant: 'live-casino', text: 'від 5 ₴', seats: '5' },
  { variant: 'new', text: 'New' },
  { variant: 'tournament', text: 'Tournament' },
  { variant: 'exclusive', text: 'Exclusive' },
  { variant: 'pre-release', text: 'Pre-release' },
  { variant: 'early-payout', text: 'Early payout' },
  { variant: 'hot', text: 'Hot' },
  { variant: 'bonus', text: '150 UAH' },
  { variant: 'vip', text: 'Silver level' },
];

const meta = {
  title: 'Atoms/Badge/Custom',
  component: CustomBadge,
  args: { variant: 'new', children: 'New', showIcon: true, seats: '5' },
  argTypes: {
    variant: { control: 'select', options: samples.map((s) => s.variant), description: 'Figma: type' },
    children: { name: 'label', control: 'text', description: 'Текст: назва, сума бонусу або ціна ставки (live-casino); у коді — children' },
    showIcon: { control: 'boolean', description: 'Figma: 👀 icon-new' },
    seats: { control: 'text', description: 'Лише live-casino: кількість місць', if: { arg: 'variant', eq: 'live-casino' } },
  },
  parameters: { docs: { description: { component: 'Figma: badge/custom (8384:596). Промо-бейджі для карток ігор і подій; розмиття фону видно на зображенні.' } } },
} satisfies Meta<typeof CustomBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Усі 8 типів з Figma. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="type">
        {samples.map(({ variant, text, seats }) => (
          <CustomBadge key={variant} variant={variant} seats={seats}>
            {text}
          </CustomBadge>
        ))}
      </MatrixRow>
      <MatrixRow label="👀 icon-new = off">
        {samples.map(({ variant, text, seats }) => (
          <CustomBadge key={variant} variant={variant} seats={seats} showIcon={false}>
            {text}
          </CustomBadge>
        ))}
      </MatrixRow>
    </Matrix>
  ),
};
