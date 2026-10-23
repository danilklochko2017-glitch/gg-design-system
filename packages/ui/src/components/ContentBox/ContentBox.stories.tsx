import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { fn } from 'storybook/test';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { casinoGames } from '../../storybook/mock/casino-games';
import { ContentBox } from './ContentBox';

type Args = { title: string; icon: ReactNode; showAll: boolean; pagination: boolean; fill: boolean; count: number; onShowAll: () => void };

/** Картка гри 112×112 з обкладинкою з Figma img/casino-game (моки, src/storybook/mock). */
const cards = (count: number) =>
  Array.from({ length: count }, (_, i) => (
    <a key={i} href="#" style={{ display: 'block', width: 'calc(var(--size-40) * 2 + var(--size-32))', borderRadius: 'var(--rounded-m)', overflow: 'hidden' }}>
      <img src={casinoGames[i % casinoGames.length]} alt={`Гра ${i + 1}`} width={112} height={112} style={{ display: 'block', width: '100%', height: 'auto' }} />
    </a>
  ));

const meta = {
  title: 'Components/Content box',
  component: ContentBox as unknown as ComponentType<Args>,
  args: { title: 'Популярні ігри', icon: 'IconTemplate', showAll: true, pagination: true, fill: false, count: 10, onShowAll: fn() },
  argTypes: {
    title: { control: 'text', description: 'Figma: _block-title' },
    icon: iconArg('Figma: іконка заголовка 24px'),
    showAll: { name: 'button-all', control: 'boolean', description: 'Figma: button/rounded «All» (у коді — коли передано onShowAll)' },
    pagination: { name: 'pagination-bottom', control: 'boolean', description: 'Figma: 👀 pagination-bottom — стрілки й позиція' },
    fill: { name: 'width fill', control: 'boolean', description: 'Figma: width=fill — заголовок і пагінація з відступом 8px' },
    count: { name: 'slot', control: { type: 'range', min: 1, max: 20 }, description: 'Figma: slot — кількість карток' },
    onShowAll: { table: { disable: true } },
  },
  render: ({ title, icon, showAll, pagination, fill, count, onShowAll }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 9 - 1px)' }}>
      <ContentBox title={title} icon={icon} onShowAll={showAll ? onShowAll : undefined} pagination={pagination} fill={fill}>
        {cards(count)}
      </ContentBox>
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: content-box (21617:11802). Карусель під заголовком: картки гортаються пальцем, колесом, Tab і стрілками; затухання 64px з боку, де ще є картки. Пагінацію видно, лише коли карток більше, ніж уміщається.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий заголовок обрізається трикрапкою, кнопка «Усі» лишається на місці. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Найпопулярніші ігри тижня серед гравців з України' },
};

/** Figma: width default / fill. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {[false, true].map((fill) => (
        <MatrixRow key={String(fill)} label={`width=${fill ? 'fill' : 'default'}`}>
          <div style={{ width: 'calc(var(--size-40) * 9 - 1px)', background: 'var(--bg-surface-base)' }}>
            <ContentBox title="Block-title" icon={<IconTemplate />} onShowAll={() => {}} fill={fill}>
              {cards(8)}
            </ContentBox>
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
