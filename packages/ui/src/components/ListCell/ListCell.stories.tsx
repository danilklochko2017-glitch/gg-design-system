import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType, type ReactNode } from 'react';
import { fn } from 'storybook/test';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Badge } from '../Badge/Badge';
import { ListCell } from './ListCell';

type Args = {
  title: string;
  state: 'default' | 'selected' | 'disabled';
  ghost: boolean;
  divider: boolean;
  showCheck: boolean;
  icon: ReactNode;
  indicator: boolean;
  showBadge: boolean;
  showCounter: boolean;
  trailingIcon: ReactNode;
  showLabel: boolean;
  label: string;
  showValue: boolean;
  value: string;
  showSwitch: boolean;
  chevron: boolean;
  onClick: () => void;
};

const meta = {
  title: 'Components/List cell/Common',
  component: ListCell as unknown as ComponentType<Args>,
  args: {
    title: 'Сповіщення',
    state: 'default',
    ghost: false,
    divider: false,
    showCheck: false,
    icon: 'IconTemplate',
    indicator: true,
    showBadge: false,
    showCounter: true,
    trailingIcon: 'none',
    showLabel: true,
    label: 'Увімкнено',
    showValue: false,
    value: '1 250 ₴',
    showSwitch: false,
    chevron: true,
    onClick: fn(),
  },
  argTypes: {
    title: { control: 'text', description: 'Figma: title' },
    state: { control: 'inline-radio', options: ['default', 'selected', 'disabled'], description: 'Figma: state (hover — наведенням)' },
    ghost: { name: 'without-bg', control: 'boolean', description: 'Figma: list-cell/common-without-bg — без фону й бічних відступів, hover фарбує заголовок' },
    divider: { control: 'boolean', description: 'Figma: 👀 divider — лінія під рядком (without-bg, context-menu)' },
    showCheck: { name: 'check', control: 'boolean', description: 'Figma: 👀 check — чекбокс ліворуч' },
    icon: iconArg('Figma: 👀 icon-left — іконка 24px'),
    indicator: { control: 'boolean', description: 'Figma: 👀 indicator — крапка на іконці' },
    showBadge: { name: 'badge', control: 'boolean', description: 'Figma: 👀 badge' },
    showCounter: { name: 'counter', control: 'boolean', description: 'Figma: 👀 counter' },
    trailingIcon: iconArg('Figma: 👀 icon-right — іконка 16px праворуч'),
    showLabel: { name: 'label', control: 'boolean', description: 'Figma: 👀 label — сірий підпис праворуч' },
    label: { ...toggleArg('showLabel', 'Текст підпису'), name: 'label text' },
    showValue: { name: 'description-m', control: 'boolean', description: 'Figma: 👀 description-m — значення праворуч' },
    value: { ...toggleArg('showValue', 'Текст значення'), name: 'description-m text' },
    showSwitch: { name: 'tumbler', control: 'boolean', description: 'Figma: 👀 tumbler — перемикач праворуч' },
    chevron: { name: 'action', control: 'boolean', description: 'Figma: 👀 action — стрілка ›' },
    onClick: { table: { disable: true } },
  },
  render: function Render({ title, state, ghost, divider, showCheck, icon, indicator, showBadge, showCounter, trailingIcon, showLabel, label, showValue, value, showSwitch, chevron, onClick }) {
    const [checked, setChecked] = useState(false);
    const [on, setOn] = useState(true);
    return (
      <div style={{ maxWidth: 'calc(var(--size-40) * 9)' }}>
        <ListCell
          title={title}
          selected={state === 'selected'}
          disabled={state === 'disabled'}
          ghost={ghost}
          divider={divider}
          checked={showCheck ? checked : undefined}
          onCheckedChange={setChecked}
          icon={icon}
          indicator={indicator}
          badge={showBadge ? <Badge variant="info">New</Badge> : undefined}
          counter={showCounter ? 3 : undefined}
          trailingIcon={trailingIcon}
          label={showLabel ? label : undefined}
          value={showValue ? value : undefined}
          switchChecked={showSwitch ? on : undefined}
          onSwitchChange={setOn}
          chevron={chevron}
          onClick={showCheck || showSwitch ? undefined : onClick}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: list-cell/common (14064:6565). Рядок-кнопка (onClick), посилання (href), чекбокс (checked) або з перемикачем (switchChecked — клік по рядку перемикає).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий заголовок обрізається трикрапкою, права частина лишається на місці. */
export const LongTitle: Story = {
  name: 'Long title',
  args: { title: 'Сповіщення про початок улюблених матчів і зміну коефіцієнтів' },
};

/** Типові рядки: меню профілю, налаштування з перемикачем, вибір зі списку, баланс. */
export const Examples: Story = {
  parameters: matrixParameters,
  render: function Render() {
    const [push, setPush] = useState(true);
    const [picked, setPicked] = useState(true);
    return (
      <div style={{ display: 'grid', width: 'calc(var(--size-40) * 9)' }}>
        <ListCell title="Мої ставки" icon={<IconTemplate />} indicator counter={3} chevron onClick={() => {}} />
        <ListCell title="Push-сповіщення" icon={<IconTemplate />} switchChecked={push} onSwitchChange={setPush} />
        <ListCell title="Футбол" checked={picked} onCheckedChange={setPicked} counter={128} />
        <ListCell title="Бонусний рахунок" icon={<IconTemplate />} value="1 250 ₴" chevron href="#bonus" />
        <ListCell title="Верифікація" icon={<IconTemplate />} badge={<Badge variant="warning">Потрібна</Badge>} chevron onClick={() => {}} />
      </div>
    );
  },
};

/** Figma: state default / selected / disabled з усіма 👀-елементами. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['default', 'selected', 'disabled'] as const).map((state) => (
        <MatrixRow key={state} label={`state=${state}`}>
          <div style={{ width: 'calc(var(--size-40) * 9)' }}>
            <ListCell
              title="Title"
              selected={state === 'selected'}
              disabled={state === 'disabled'}
              icon={<IconTemplate />}
              indicator
              badge={<Badge variant="info">Label</Badge>}
              counter={999}
              trailingIcon={<IconTemplate />}
              label="Label"
              chevron
              onClick={() => {}}
            />
          </div>
        </MatrixRow>
      ))}
      {(['default', 'selected', 'disabled'] as const).map((state) => (
        <MatrixRow key={`ghost-${state}`} label={`list-cell/common-without-bg · state=${state}`}>
          <div style={{ width: 'calc(var(--size-40) * 9)' }}>
            <ListCell
              ghost
              divider
              title="Title"
              selected={state === 'selected'}
              disabled={state === 'disabled'}
              checked={state === 'selected'}
              icon={<IconTemplate />}
              indicator
              badge={<Badge variant="info">Label</Badge>}
              counter={999}
              trailingIcon={<IconTemplate />}
              label="Label"
              switchChecked={state === 'selected'}
              chevron
            />
          </div>
        </MatrixRow>
      ))}
      {(['default', 'selected'] as const).map((state) => (
        <MatrixRow key={`menu-${state}`} label={`list-cell/context-menu · state=${state}`}>
          <div style={{ width: 'calc(var(--size-40) * 9)' }}>
            <ListCell divider title="Title" selected={state === 'selected'} icon={<IconTemplate />} trailingIcon={<IconTemplate />} label="Label" chevron onClick={() => {}} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
