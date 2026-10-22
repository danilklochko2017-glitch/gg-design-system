import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType, type ReactNode } from 'react';
import { fn } from 'storybook/test';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Chip, type ChipEffect, type ChipSize } from './Chip';

type State = 'default' | 'selected' | 'disabled' | 'effect';

type Args = {
  size: ChipSize;
  state: State;
  effect: ChipEffect;
  iconOnly: boolean;
  label: string;
  icon: ReactNode;
  showCounter: boolean;
  counter: string;
  notification: boolean;
  onClick: () => void;
};

const states: State[] = ['default', 'selected', 'disabled', 'effect'];

const chipProps = (state: State, effect: ChipEffect = 'live') => ({
  selected: state === 'selected',
  disabled: state === 'disabled',
  effect: state === 'effect' ? effect : undefined,
});

const meta = {
  title: 'Components/Chip/Chip',
  component: Chip as unknown as ComponentType<Args>,
  args: {
    size: 'md',
    state: 'default',
    effect: 'live',
    iconOnly: false,
    label: 'Футбол',
    icon: 'IconTemplate',
    showCounter: true,
    counter: '24',
    notification: false,
    onClick: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'Figma: size (md-32 / sm-24)' },
    state: { control: 'inline-radio', options: states, description: 'Figma: state (hover — наведенням)' },
    effect: { control: 'inline-radio', options: ['live', 'brand'], description: 'Figma: chip-effect — live (трансляції) або brand', if: { arg: 'state', eq: 'effect' } },
    iconOnly: { name: 'icon-only', control: 'boolean', description: 'Figma: icon-only — без тексту (у коді — коли немає label; потрібен aria-label)' },
    label: { control: 'text', description: 'Figma: label', if: { arg: 'iconOnly', truthy: false } },
    icon: iconArg('Figma: 👀 leading-icon — 20px у md, 16px у sm'),
    showCounter: { name: 'counter', control: 'boolean', description: 'Figma: 👀 counter', if: { arg: 'iconOnly', truthy: false } },
    counter: { ...toggleArg('showCounter', 'Значення лічильника'), name: 'counter value' },
    notification: { control: 'boolean', description: 'Figma: 👀 notification — червона крапка' },
    onClick: { table: { disable: true } },
  },
  render: function Render({ size, state, effect, iconOnly, label, icon, showCounter, counter, notification, onClick }) {
    // Клік перемикає selected, як у справжньому фільтрі.
    const [selected, setSelected] = useState<boolean | null>(null);
    const props = chipProps(state, effect);
    return (
      <Chip
        size={size}
        {...props}
        selected={selected ?? props.selected}
        label={iconOnly ? undefined : label}
        aria-label={iconOnly ? label : undefined}
        icon={icon}
        counter={showCounter ? counter : undefined}
        notification={notification}
        onClick={() => {
          setSelected(!(selected ?? props.selected));
          onClick();
        }}
      />
    );
  },
  parameters: { docs: { description: { component: 'Figma: chips (8409:2388), ефект — chip-effect (26635:46469). Кнопка-перемикач з aria-pressed; icon-only — з aria-label.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: icon-only=on. */
export const IconOnly: Story = {
  name: 'Icon only',
  args: { iconOnly: true, notification: true },
};

/** Текст не переноситься: чип росте вшир. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { label: 'Ліга чемпіонів УЄФА' },
};

/** Типовий ряд фільтрів: вибір кількох видів спорту і live-чип з ефектом. */
export const Filters: Story = {
  parameters: matrixParameters,
  render: function Render() {
    const [picked, setPicked] = useState(['Футбол']);
    const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-8)' }}>
        <Chip label="Live" effect="live" icon={<IconTemplate />} counter={128} />
        {['Футбол', 'Теніс', 'Баскетбол', 'Кіберспорт'].map((name) => (
          <Chip key={name} label={name} icon={<IconTemplate />} selected={picked.includes(name)} onClick={() => toggle(name)} />
        ))}
      </div>
    );
  },
};

/** Figma: size × icon-only × state з усіма 👀-елементами; ефект live і brand. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['md', 'sm'] as const).map((size) =>
        states.map((state) => (
          <MatrixRow key={`${size}-${state}`} label={`size=${size === 'md' ? 'md-32' : 'sm-24'} · state=${state}`}>
            <Chip size={size} {...chipProps(state)} label="Label" icon={<IconTemplate />} counter={999} notification />
            <Chip size={size} {...chipProps(state)} aria-label="Label" icon={<IconTemplate />} notification />
            {state === 'effect' && (
              <>
                <Chip size={size} {...chipProps(state, 'brand')} label="brand" icon={<IconTemplate />} counter={999} />
                <Chip size={size} {...chipProps(state, 'brand')} aria-label="brand" icon={<IconTemplate />} />
              </>
            )}
          </MatrixRow>
        )),
      )}
    </Matrix>
  ),
};
