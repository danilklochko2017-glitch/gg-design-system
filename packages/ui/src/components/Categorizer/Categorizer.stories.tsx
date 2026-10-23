import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Categorizer, type CategorizerItem } from './Categorizer';

const NAMES = ['Футбол', 'Теніс', 'Баскетбол', 'Хокей', 'Волейбол', 'Кіберспорт', 'Бокс', 'MMA', 'Формула 1', 'Гандбол', 'Крикет', 'Регбі', 'Бейсбол', 'Снукер', 'Дартс'];
const items = (count: number, live = 1): CategorizerItem[] =>
  NAMES.slice(0, count).map((label, i) => ({ id: String(i), label, icon: <IconTemplate />, live: i === live }));

type Args = { count: number; showAll: boolean; onShowAll: () => void };

const meta = {
  title: 'Components/Categorizer',
  component: Categorizer as unknown as ComponentType<Args>,
  args: { count: 15, showAll: true, onShowAll: fn() },
  argTypes: {
    count: { name: 'items', control: { type: 'range', min: 3, max: 15 }, description: 'Кількість категорій — від неї залежить scroll (none / left / right / both)' },
    showAll: { name: 'all-button', control: 'boolean', description: 'Figma: all-button — «Усі» за роздільником (у коді — коли передано onShowAll)' },
    onShowAll: { table: { disable: true } },
  },
  render: function Render({ count, showAll, onShowAll }) {
    const [value, setValue] = useState('0');
    return (
      <div style={{ maxWidth: '100%' }}>
        <Categorizer aria-label="Види спорту" items={items(count)} value={value} onChange={setValue} onShowAll={showAll ? onShowAll : undefined} />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: categorizer (29394:1265), categorizer/item (8416:1400), all-button (24588:1229). Розмір пункту — токени categorizer (mobile 56×56, з md 78×64). Гортання — ScrollArea зі стрілками; вибраний — aria-pressed (кнопка) або aria-current (посилання).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: scroll=none (усе вміщається) і з прокруткою; item default / selected, live. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="scroll=none">
        <div style={{ width: '100%' }}>
          <Categorizer aria-label="none" items={items(6, -1)} value="0" />
        </div>
      </MatrixRow>
      <MatrixRow label="scroll — прокрутіть ряд · all-button">
        <div style={{ width: 'calc(var(--size-40) * 15)' }}>
          <Categorizer aria-label="scroll" items={items(15)} value="0" onShowAll={() => {}} />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
