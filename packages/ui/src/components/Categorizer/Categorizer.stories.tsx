import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Categorizer, type CategorizerItem } from './Categorizer';

const NAMES = ['Футбол', 'Теніс', 'Баскетбол', 'Хокей', 'Волейбол', 'Кіберспорт', 'Бокс', 'MMA', 'Формула 1', 'Гандбол', 'Крикет', 'Регбі', 'Бейсбол', 'Снукер', 'Дартс'];
const items = (count: number, live = 1): CategorizerItem[] =>
  NAMES.slice(0, count).map((label, i) => ({ id: String(i), label, icon: <IconTemplate />, live: i === live }));

/** Категорія, якої немає в ряду: її обирають у «Усі», і вона закріплюється біля кнопки. */
const OUTSIDE: CategorizerItem = { id: 'outside', label: 'Шахи', icon: <IconTemplate />, href: '#chess' };

type Args = { count: number; selected: string; selectedOutsideRow: boolean; showAll: boolean; onShowAll: () => void };

const meta = {
  title: 'Organisms/Categorizer',
  component: Categorizer as unknown as ComponentType<Args>,
  args: { count: 15, selected: 'Футбол', selectedOutsideRow: false, showAll: true, onShowAll: fn() },
  argTypes: {
    count: { name: 'items', control: { type: 'range', min: 3, max: 15 }, description: 'Кількість категорій — від неї залежить scroll (none / left / right / both)' },
    selected: {
      control: 'select',
      options: NAMES,
      description: 'Вибрана категорія. Далека (наприклад, «Бейсбол») виходить за край — і закріплюється біля «Усі» (Figma: all-button selected-category=on)',
      if: { arg: 'selectedOutsideRow', truthy: false },
    },
    selectedOutsideRow: { control: 'boolean', description: 'Вибрана категорія поза рядом (обрана в «Усі», у коді — selectedItem): закріплена одразу' },
    showAll: { name: 'all-button', control: 'boolean', description: 'Figma: all-button — «Усі» за роздільником (у коді — коли передано onShowAll)' },
    onShowAll: { table: { disable: true } },
  },
  render: function Render({ count, selected, selectedOutsideRow, showAll, onShowAll }) {
    const list = items(count);
    const fromArgs = selectedOutsideRow ? OUTSIDE.id : (list.find((item) => item.label === selected)?.id ?? '0');
    const [value, setValue] = useState(fromArgs);
    // Контроли Storybook перекривають вибір, зроблений кліком.
    const [prev, setPrev] = useState(fromArgs);
    if (prev !== fromArgs) {
      setPrev(fromArgs);
      setValue(fromArgs);
    }
    return (
      <Categorizer
        aria-label="Види спорту"
        items={list}
        value={value}
        selectedItem={selectedOutsideRow ? OUTSIDE : undefined}
        onChange={setValue}
        onShowAll={showAll ? onShowAll : undefined}
      />
    );
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: categorizer (29394:1265), categorizer/item (8416:1400), all-button (24588:1229). Розмір пункту — токени categorizer (mobile 56×56, з md 78×64). Гортання — ScrollArea зі стрілками; вибраний — aria-pressed (кнопка) або aria-current (посилання). Вибрана категорія за краєм прокрутки або поза рядом закріплюється біля «Усі».',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/**
 * Figma: all-button selected-category=on. Вибрана категорія за краєм прокрутки закріплюється біля «Усі»; клік по ній повертає ряд до неї.
 * Увімкніть selectedOutsideRow — категорія, обрана поза рядом, закріплена одразу.
 */
export const PinnedCategory: Story = {
  name: 'Pinned category',
  args: { selected: 'Бейсбол' },
  // Вузька рамка (600px), щоб далека категорія точно вийшла за край.
  decorators: [
    (Story) => (
      <div style={{ width: 'calc(var(--size-40) * 15)', maxWidth: '100%' }}>
        <Story />
      </div>
    ),
  ],
};

/** Figma: scroll=none (усе вміщається) і з прокруткою; item default / selected, live; закріплена категорія. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="scroll=none">
        <Categorizer aria-label="none" items={items(6, -1)} value="0" />
      </MatrixRow>
      <MatrixRow label="scroll — прокрутіть ряд · all-button">
        <div style={{ width: 'calc(var(--size-40) * 15)' }}>
          <Categorizer aria-label="scroll" items={items(15)} value="0" onShowAll={() => {}} />
        </div>
      </MatrixRow>
      <MatrixRow label="all-button selected-category=on">
        <Categorizer aria-label="pinned" items={items(6, -1)} value={OUTSIDE.id} selectedItem={OUTSIDE} onShowAll={() => {}} />
      </MatrixRow>
    </Matrix>
  ),
};
