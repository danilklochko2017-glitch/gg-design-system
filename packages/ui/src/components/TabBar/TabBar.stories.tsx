import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import * as Icons from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { TabBar, type TabBarItem } from './TabBar';

const items = (indicator: boolean): TabBarItem[] => [
  { id: 'home', label: 'Головна', icon: <Icons.CoreMainNavigationHomeIcon />, href: '#home' },
  { id: 'casino', label: 'Казино', icon: <Icons.CasinoDefaultIcon />, href: '#casino' },
  { id: 'bets', label: 'Ставки', icon: <Icons.BetsDefaultIcon />, href: '#bets' },
  { id: 'promo', label: 'Акції', icon: <Icons.PromotionsIcon />, href: '#promo', indicator, indicatorLabel: 'Є нові акції' },
  { id: 'menu', label: 'Меню', icon: <Icons.MenuIcon />, href: '#menu' },
];

type Args = { selected: string; indicator: boolean };

const meta = {
  title: 'Organisms/Navigation/Tab bar',
  component: TabBar as unknown as ComponentType<Args>,
  args: { selected: 'home', indicator: true },
  argTypes: {
    selected: { control: 'inline-radio', options: ['home', 'casino', 'bets', 'promo', 'menu'], description: 'Figma: top-bar--tab selected — поточний розділ' },
    indicator: { control: 'boolean', description: 'Figma: 👀 indicator — крапка на вкладці «Акції»' },
  },
  render: function Render({ selected, indicator }) {
    const [value, setValue] = useState(selected);
    const [prev, setPrev] = useState(selected);
    if (prev !== selected) {
      setPrev(selected);
      setValue(selected);
    }
    return (
      <div style={{ maxWidth: 'calc(var(--size-40) * 9 + var(--size-14) + 1px)' }}>
        <TabBar
          items={items(indicator)}
          value={value}
          onSelect={(id, e) => {
            e.preventDefault();
            setValue(id);
          }}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: global-navigation/tab-bar (9032:2511), вкладки — _global-navigation/top-bar--tab (9029:105). Нижня навігація мобільного вебу: посилання з aria-current="page"; відступ безпечної зони iPhone знизу.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі назви обрізаються трикрапкою — вкладки лишаються однакової ширини. */
export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  name: 'Long label',
  render: () => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 9 + var(--size-14) + 1px)' }}>
      <TabBar
        value="casino"
        items={items(false).map((item) => (item.id === 'casino' ? { ...item, label: 'Живе казино й ігрові шоу' } : item))}
      />
    </div>
  ),
};

/** Figma: tab selected on / off, indicator. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['home', 'promo'] as const).map((selected) => (
        <MatrixRow key={selected} label={`selected=${selected} · indicator`}>
          <div style={{ width: 'calc(var(--size-40) * 9 + var(--size-14) + 1px)' }}>
            <TabBar items={items(true)} value={selected} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
