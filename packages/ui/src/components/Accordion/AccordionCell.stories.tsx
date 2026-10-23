import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Badge } from '../Badge/Badge';
import { AccordionCell } from './Accordion';

type Args = {
  label: string;
  state: 'default' | 'selected' | 'disabled';
  level: 0 | 1 | 2;
  icon: ReactNode;
  indicator: boolean;
  showBadge: boolean;
  showCounter: boolean;
  arrow: boolean;
};

const meta = {
  title: 'Components/Accordion/Accordion cell',
  component: AccordionCell as unknown as ComponentType<Args>,
  args: { label: 'Прем’єр-ліга', state: 'default', level: 2, icon: 'IconTemplate', indicator: true, showBadge: true, showCounter: true, arrow: true },
  argTypes: {
    label: { control: 'text', description: 'Figma: label' },
    state: { control: 'inline-radio', options: ['default', 'selected', 'disabled'], description: 'Figma: state (hover — наведенням)' },
    level: { control: 'inline-radio', options: [0, 1, 2], description: 'Figma: step / double — рівень вкладеності' },
    icon: iconArg('Figma: has-leading-icon'),
    indicator: { control: 'boolean', description: 'Figma: has-indicator' },
    showBadge: { name: 'badge', control: 'boolean', description: 'Figma: has-badge' },
    showCounter: { name: 'counter', control: 'boolean', description: 'Figma: has-counter' },
    arrow: { control: 'boolean', description: 'Figma: arrow-right — є вкладені рядки (у коді — expanded)' },
  },
  render: ({ label, state, level, icon, indicator, showBadge, showCounter, arrow }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 9 + var(--size-24) + 1px)' }}>
      <AccordionCell
        label={label}
        level={level}
        icon={icon}
        indicator={indicator}
        badge={showBadge ? <Badge variant="error">Live</Badge> : undefined}
        counter={showCounter ? 12 : undefined}
        selected={state === 'selected'}
        disabled={state === 'disabled'}
        expanded={arrow ? false : undefined}
      />
    </div>
  ),
  parameters: { docs: { description: { component: 'Figma: list-cell/accordion (16358:259). Рядок дерева: вид спорту → країна → ліга; selected — aria-current.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довга назва обрізається трикрапкою. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { label: 'Ліга чемпіонів УЄФА, кваліфікація, другий раунд' },
};

/** Figma: state default / selected / disabled. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['default', 'selected', 'disabled'] as const).map((state) => (
        <MatrixRow key={state} label={`state=${state}`}>
          <div style={{ width: 'calc(var(--size-40) * 9 + var(--size-24) + 1px)' }}>
            <AccordionCell
              level={2}
              label="Label"
              icon={<IconTemplate />}
              indicator
              badge={<Badge variant="error" leadingIcon={<IconTemplate />}>Label</Badge>}
              counter={999}
              selected={state === 'selected'}
              disabled={state === 'disabled'}
              expanded={false}
            />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
