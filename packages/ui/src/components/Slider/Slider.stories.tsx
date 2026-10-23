import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Slider, SliderDots } from './Slider';

type Args = { count: number; arrows: boolean; pagination: boolean; autoplay: number };

/** Заглушка банера: висота 174px, як у Figma. */
const banners = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <a
      key={i}
      href="#"
      style={{
        display: 'grid',
        placeItems: 'center',
        height: 'calc(var(--size-40) * 4 + var(--size-14))',
        background: `linear-gradient(120deg, var(--bg-action-brand), var(--bg-surface-raised-${(i % 2) + 1}))`,
        color: 'var(--content-usual-accent)',
        font: 'var(--typography-headline-h2)',
        textDecoration: 'none',
      }}
    >
      Банер {i + 1}
    </a>
  ));

const meta = {
  title: 'Components/Slider',
  component: Slider as unknown as ComponentType<Args>,
  args: { count: 5, arrows: true, pagination: true, autoplay: 5000 },
  argTypes: {
    count: { name: 'slides', control: { type: 'range', min: 1, max: 8 }, description: 'Кількість банерів' },
    arrows: { name: 'chevron-icon', control: 'boolean', description: 'Figma: 👀 chevron-icon-start / end — стрілки (з md)' },
    pagination: { control: 'boolean', description: 'Figma: 👀 pagination — позиція праворуч унизу' },
    autoplay: { control: { type: 'number', step: 1000 }, description: 'Автогортання, мс; 0 — вимкнено' },
  },
  render: ({ count, arrows, pagination, autoplay }) => (
    <Slider aria-label="Акції" arrows={arrows} pagination={pagination} autoplay={autoplay}>
      {banners(count)}
    </Slider>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: slider/slider (17048:1714), slider-dots (23903:12355). Банер-карусель: гортається пальцем, колесом і стрілками; автогортання стоїть під курсором, у фокусі й за prefers-reduced-motion. Брендова смужка в позиції — скільки лишилося до наступного банера.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: state desktop / mobile (мобільний — вузька ширина, без стрілок); slider-dots start / center / end. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="state=desktop">
        <div style={{ width: '100%' }}>
          <Slider aria-label="Desktop">{banners(5)}</Slider>
        </div>
      </MatrixRow>
      <MatrixRow label="state=mobile (300px)">
        <div style={{ width: 'calc(var(--size-40) * 7 + var(--size-20))' }}>
          <Slider aria-label="Mobile" arrows={false}>
            {banners(5)}
          </Slider>
        </div>
      </MatrixRow>
      <MatrixRow label="slider-dots · start / center / end">
        <SliderDots count={5} active={0} />
        <SliderDots count={5} active={2} />
        <SliderDots count={5} active={4} />
      </MatrixRow>
    </Matrix>
  ),
};
