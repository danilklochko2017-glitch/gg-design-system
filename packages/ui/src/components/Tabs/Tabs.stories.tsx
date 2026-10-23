import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { fn } from 'storybook/test';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Tabs, type TabItem, type TabsSize, type TabsVariant } from './Tabs';

const variants: TabsVariant[] = ['default', 'underline', 'segment', 'segment-stacked', 'segment-vertical'];

/** segment-vertical — вузький стовпчик (80px, як у згорнутому бічному меню). */
const widthOf = (variant: TabsVariant, wide: string) => (variant === 'segment-vertical' ? 'calc(var(--size-40) * 2)' : wide);
const LABELS = ['Усі', 'Футбол', 'Теніс', 'Кіберспорт'];

type Args = {
  variant: TabsVariant;
  size: TabsSize;
  showCounter: boolean;
  icon: ReactNode;
  disabledLast: boolean;
  onChange: (value: string) => void;
};

const items = ({ showCounter, icon, disabledLast }: Pick<Args, 'showCounter' | 'icon' | 'disabledLast'>): TabItem[] =>
  LABELS.map((label, i) => ({
    value: label,
    label,
    counter: showCounter ? [128, 42, 17, 9][i] : undefined,
    icon,
    disabled: disabledLast && i === LABELS.length - 1,
  }));

const meta = {
  title: 'Components/Tabs',
  component: Tabs as unknown as ComponentType<Args>,
  args: { variant: 'default', size: 'md', showCounter: false, icon: 'IconTemplate', disabledLast: false, onChange: fn() },
  argTypes: {
    variant: {
      control: 'select',
      options: variants,
      description: 'default — tab-group/default (tab/secondary); underline — tab-group/underline; segment — segment-control/horizontal; segment-stacked — segment-control/horizontal-stacked; segment-vertical — tabs-vertical (лише іконки, стрілки ↑/↓)',
    },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'Figma tab/secondary size: medium (36) / small (28)', if: { arg: 'variant', eq: 'default' } },
    showCounter: { name: 'counter', control: 'boolean', description: 'Figma: 👀 counter (у segment-stacked його немає)' },
    icon: { ...iconArg('Figma: 👀 icon-left — лише segment і segment-stacked'), if: { arg: 'variant', neq: 'default' } },
    disabledLast: { name: 'disabled (остання)', control: 'boolean', description: 'Figma: state=disabled на останній вкладці' },
    onChange: { table: { disable: true } },
  },
  render: ({ variant, size, showCounter, icon, disabledLast, onChange }) => (
    <div style={{ maxWidth: widthOf(variant, 'calc(var(--size-40) * 11)') }}>
      <Tabs aria-label="Вид спорту" variant={variant} size={size} items={items({ showCounter, icon: variant === 'segment-vertical' ? (icon ?? <IconTemplate />) : icon, disabledLast })} onChange={onChange} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: tab/* · tab-group/* · segment-control/*. Шаблон WAI-ARIA tabs: стрілки ←/→ і Home/End перемикають вкладки, Tab веде до панелі. Якщо в items є content — компонент сам рендерить панелі.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі назви обрізаються трикрапкою — вкладки ділять ширину порівну. */
export const LongLabel: Story = {
  name: 'Long label',
  render: ({ variant, size }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 9)' }}>
      <Tabs
        aria-label="Розділ"
        variant={variant}
        size={size}
        items={[
          { value: 'a', label: 'Live-ставки на сьогодні' },
          { value: 'b', label: 'Майбутні події тижня' },
          { value: 'c', label: 'Результати' },
        ]}
      />
    </div>
  ),
};

/** Вкладки з панелями: компонент пов'язує їх aria-controls / aria-labelledby. */
export const WithPanels: Story = {
  name: 'With panels',
  render: ({ variant }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 11)', color: 'var(--content-usual-regular)', font: 'var(--typography-text-m-14-base)' }}>
      <Tabs
        aria-label="Мої ставки"
        variant={variant}
        items={[
          { value: 'open', label: 'Відкриті', counter: 3, content: <p>3 ставки чекають на результат.</p> },
          { value: 'settled', label: 'Розраховані', content: <p>Історія за 30 днів.</p> },
        ]}
      />
    </div>
  ),
};

/** Усі варіанти з Figma: default, selected (перша), disabled (остання), з лічильником і без. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {variants.flatMap((variant) =>
        (variant === 'default' ? (['md', 'sm'] as const) : (['md'] as const)).map((size) => (
          <MatrixRow key={`${variant}-${size}`} label={variant === 'default' ? `default · size ${size === 'md' ? 'medium' : 'small'}` : variant}>
            <div style={{ display: 'grid', gap: 'var(--size-8)', width: widthOf(variant, 'calc(var(--size-40) * 11)') }}>
              <Tabs aria-label={variant} variant={variant} size={size} items={items({ showCounter: false, icon: <IconTemplate />, disabledLast: true })} />
              {variant !== 'segment-stacked' && variant !== 'segment-vertical' && (
                <Tabs aria-label={`${variant} з лічильником`} variant={variant} size={size} items={items({ showCounter: true, icon: <IconTemplate />, disabledLast: true })} />
              )}
            </div>
          </MatrixRow>
        )),
      )}
    </Matrix>
  ),
};
