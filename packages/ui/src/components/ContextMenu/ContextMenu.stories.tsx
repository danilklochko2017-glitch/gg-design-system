import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import * as Icons from '../../icons/icons.generated';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Button } from '../Button/Button';
import { ListCell } from '../ListCell/ListCell';
import { ContextMenu, type ContextMenuItem } from './ContextMenu';

type Args = { state: '-' | 'state2'; count: number; showIcon: boolean; showHint: boolean; showChevron: boolean; onSelect: () => void };

const meta = {
  title: 'Components/Context menu',
  component: ContextMenu as unknown as ComponentType<Args>,
  args: { state: '-', count: 3, showIcon: true, showHint: true, showChevron: true, onSelect: fn() },
  argTypes: {
    state: { control: 'inline-radio', options: ['-', 'state2'], description: 'Figma: state — ширина 220px або 301px' },
    count: { name: 'slot', control: { type: 'range', min: 1, max: 6 }, description: 'Figma: slot — кількість пунктів' },
    showIcon: { name: 'icon-left', control: 'boolean', description: 'Figma: 👀 icon-left' },
    showHint: { name: 'label', control: 'boolean', description: 'Figma: 👀 label — сірий підпис праворуч' },
    showChevron: { name: 'arrow', control: 'boolean', description: 'Figma: 👀 arrow — стрілка ›' },
    onSelect: { table: { disable: true } },
  },
  render: ({ state, count, showIcon, showHint, showChevron, onSelect }) => {
    const items: ContextMenuItem[] = Array.from({ length: count }, (_, i) => ({
      label: `Пункт ${i + 1}`,
      icon: showIcon ? <IconTemplate /> : undefined,
      hint: showHint ? 'Label' : undefined,
      chevron: showChevron,
      onSelect,
    }));
    return (
      <div style={{ minHeight: '14rem' }}>
        <ContextMenu items={items} width={state === 'state2' ? 'calc(var(--size-40) * 7 + var(--size-20) + 1px)' : undefined} aria-label="Дії">
          <Button variant="secondary" size="md" icon={<Icons.ListIcon />} aria-label="Відкрити меню" />
        </ContextMenu>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: context-menu (21593:212). Відкривається кнопкою; стрілки й Home / End ходять пунктами, Enter вибирає, Escape і клік поза меню закривають. Позиціювання — @floating-ui, біля краю екрана меню перевертається.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Натисніть кнопку, щоб відкрити меню. */
export const Playground: Story = {};

/** Figma: state=- (220px) і state2 (301px) — панель без кнопки, як у макеті. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(
        [
          ['state=-', 'calc(var(--size-40) * 5 + var(--size-20))'],
          ['state=state2', 'calc(var(--size-40) * 7 + var(--size-20) + 1px)'],
        ] as const
      ).map(([label, width]) => (
        <MatrixRow key={label} label={label}>
          <div style={{ width, overflow: 'hidden', borderRadius: 'var(--rounded-s)', boxShadow: 'var(--shadow-floating)' }}>
            {[0, 1, 2].map((i) => (
              <ListCell key={i} title="Title" icon={<IconTemplate />} trailingIcon={<IconTemplate />} label="Label" chevron divider={i < 2} onClick={() => {}} />
            ))}
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
