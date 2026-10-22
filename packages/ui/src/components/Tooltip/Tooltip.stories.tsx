import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { WarningIcon } from '../../icons/icons.generated';
import { iconArg, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Button } from '../Button/Button';
import { Tooltip, type TooltipAlign, type TooltipProps, type TooltipSide } from './Tooltip';

const TEXT = 'Видаліть завантажені файли, щоб обрати інший тип';

type Args = Omit<TooltipProps, 'children' | 'content'> & { content: string };

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip as unknown as ComponentType<Args>,
  args: { content: TEXT, icon: 'WarningIcon', side: 'top', align: 'center' },
  argTypes: {
    content: { name: 'text', control: 'text', description: 'Текст підказки. Figma: text; у коді — content' },
    icon: iconArg('Іконка 16px перед текстом. Figma: 👀 icon (у макеті — warning-icon); none — без іконки'),
    side: { control: 'inline-radio', options: ['top', 'bottom', 'left', 'right'], description: 'Бік від елемента. Figma: …-top / …-bottom, left / right' },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'], description: 'Вирівнювання. Figma: left- / center- / right-. Для left / right — лише center', if: { arg: 'side', neq: 'left' } },
    open: { control: 'boolean', description: 'Керований стан; без нього — наведення і фокус' },
    onOpenChange: { table: { disable: true } },
  },
  render: (args) => (
    <div style={{ display: 'grid', placeItems: 'center', minHeight: 'calc(var(--size-40) * 5)' }}>
      <Tooltip {...args}>
        <Button variant="secondary">Наведіть або сфокусуйте</Button>
      </Tooltip>
    </div>
  ),
  parameters: {
    // children — елемент, до якого прив'язана підказка (у Playground — кнопка). Це не налаштування підказки, тому в Controls його немає.
    controls: { exclude: ['children'] },
    docs: { description: { component: "Figma: tooltip (9850:17). Обгортає елемент (children), до якого прив'язана: відкривається наведенням і фокусом на ньому, закривається Escape." } },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Короткий текст — підказка вужча за 248px. */
export const ShortText: Story = {
  name: 'Short text',
  args: { content: 'Скопійовано', icon: 'none', open: true },
};

/** Біля краю екрана підказка перевертається на інший бік і зсувається, щоб не обрізатися. */
export const NearEdge: Story = {
  name: 'Near edge',
  args: { side: 'top', open: true },
  render: (args) => (
    <Tooltip {...args}>
      <Button variant="secondary">Біля краю</Button>
    </Tooltip>
  ),
};

type Position = { label: string; side: TooltipSide; align: TooltipAlign };

// Позиції згруповано так, щоб уся матриця вміщалася на екрані: інакше нижні підказки впираються в край вікна й перевертаються.
const groups: { label: string; positions: Position[] }[] = [
  {
    label: '…-top → side="top"',
    positions: [
      { label: 'left-top', side: 'top', align: 'start' },
      { label: 'center-top', side: 'top', align: 'center' },
      { label: 'right-top', side: 'top', align: 'end' },
    ],
  },
  {
    label: '…-bottom → side="bottom"',
    positions: [
      { label: 'left-bottom', side: 'bottom', align: 'start' },
      { label: 'center-bottom', side: 'bottom', align: 'center' },
      { label: 'right-bottom', side: 'bottom', align: 'end' },
    ],
  },
  {
    label: 'left / right → side="right" / "left"',
    positions: [
      { label: 'left', side: 'right', align: 'center' },
      { label: 'right', side: 'left', align: 'center' },
    ],
  },
];

// Комірка: елемент притиснутий до того краю, звідки підказці не потрібно місця, — так підказка не виходить за комірку.
const vertical = { top: 'end', bottom: 'start', left: 'center', right: 'center' } as const;
const horizontal = { start: 'start', center: 'center', end: 'end' } as const;
const cellPlace = (side: TooltipSide, align: TooltipAlign) =>
  side === 'right' ? 'center start' : side === 'left' ? 'center end' : `${vertical[side]} ${horizontal[align]}`;

/** Усі позиції з Figma (top-right у Figma — дубль right-bottom). У Figma назва позиції описує місце стрілки. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {groups.map((group) => (
        <MatrixRow key={group.label} label={group.label}>
          {group.positions.map(({ label, side, align }) => (
            <div
              key={label}
              title={label}
              style={{
                display: 'grid',
                placeItems: cellPlace(side, align),
                width: side === 'top' || side === 'bottom' ? 'calc(var(--size-40) * 7)' : 'calc(var(--size-40) * 9)',
                height: side === 'top' || side === 'bottom' ? 'calc(var(--size-40) * 2.5)' : 'calc(var(--size-40) * 1.5)',
              }}
            >
              <Tooltip content={TEXT} icon={<WarningIcon />} side={side} align={align} open>
                <Button variant="secondary" size="md">
                  {label}
                </Button>
              </Tooltip>
            </div>
          ))}
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
