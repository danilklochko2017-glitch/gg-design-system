import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type CSSProperties } from 'react';
import * as Icons from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { SideMenu, type SideMenuSection } from './SideMenu';

const tabs = [
  { value: 'casino', label: 'Казино', icon: <Icons.SlotMachineIcon /> },
  { value: 'live', label: 'Live', icon: <Icons.LiveCasinoIcon /> },
];

/** Figma: sidemenu/casino variant=casino / live — свої групи на кожній вкладці. */
const sectionsOf = (tab: string): SideMenuSection[] =>
  tab === 'live'
    ? [
        {
          title: 'Фільтри',
          items: [
            { id: 'providers', label: 'Провайдери', icon: <Icons.ProvidersIcon />, href: '#providers', counter: 48 },
            { id: 'favorites', label: 'Улюблені', icon: <Icons.FavoriteFillIcon />, href: '#favorites', counter: 12 },
            { id: 'recent', label: 'Нещодавні', icon: <Icons.LastPlayedGamesIcon />, href: '#recent', counter: 7 },
          ],
        },
        {
          title: 'Категорії',
          items: [
            { id: 'game-shows', label: 'Ігрові шоу', icon: <Icons.GameShowsIcon />, href: '#game-shows', counter: 64, live: true },
            { id: 'roulette', label: 'Рулетка', icon: <Icons.RouletteIcon />, href: '#roulette', counter: 120 },
            { id: 'blackjack', label: 'Блекджек', icon: <Icons.BlackjackIcon />, href: '#blackjack', counter: 210 },
            { id: 'baccarat', label: 'Баккара', icon: <Icons.BaccaratIcon />, href: '#baccarat', counter: 85 },
            { id: 'poker', label: 'Покер', icon: <Icons.PokerIcon />, href: '#poker', counter: 31 },
          ],
        },
      ]
    : [
        {
          title: 'Фільтри',
          items: [
            { id: 'providers', label: 'Провайдери', icon: <Icons.ProvidersIcon />, href: '#providers', counter: 112 },
            { id: 'favorites', label: 'Улюблені', icon: <Icons.FavoriteFillIcon />, href: '#favorites', counter: 12 },
            { id: 'recent', label: 'Нещодавні', icon: <Icons.LastPlayedGamesIcon />, href: '#recent', counter: 7 },
            { id: 'free-spins', label: 'Фриспіни', icon: <Icons.FreespinsIcon />, href: '#free-spins', counter: 3 },
            { id: 'wagering', label: 'Відіграш бонусу', icon: <Icons.WageringSlotsIcon />, href: '#wagering', counter: 540 },
          ],
        },
        {
          title: 'Категорії',
          items: [
            { id: 'popular', label: 'Популярні', icon: <Icons.PopularIcon />, href: '#popular', counter: 999 },
            { id: 'new', label: 'Нові ігри', icon: <Icons.NewSlotsIcon />, href: '#new', counter: 86 },
            { id: 'slots', label: 'Усі слоти', icon: <Icons.AllSlotsIcon />, href: '#slots', counter: 999 },
            { id: 'our-picks', label: 'Наш вибір', icon: <Icons.OurPicksIcon />, href: '#our-picks', counter: 40 },
            { id: 'bonus-buy', label: 'Купівля бонусу', icon: <Icons.BonusBuyIcon />, href: '#bonus-buy', counter: 310 },
            { id: 'instant', label: 'Миттєві ігри', icon: <Icons.InstantGamesIcon />, href: '#instant', counter: 75 },
            { id: 'table', label: 'Настільні ігри', icon: <Icons.TableGamesIcon />, href: '#table', counter: 160 },
          ],
        },
      ];

/** Заглушка gamification-widget: сам віджет — окремий компонент, тут лише місце під нього. */
const widgetStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--size-12)',
  padding: 'var(--size-12)',
  border: '1px solid var(--border-usual-w-raised-1)',
  borderRadius: 'var(--rounded-m)',
  background: 'var(--bg-surface-raised-1)',
  color: 'var(--content-usual-regular)',
  font: 'var(--typography-text-s-12-base)',
};
const Widget = () => (
  <div style={widgetStyle}>
    <Icons.CasinoGeneralQuestsIcon style={{ width: 'var(--size-40)', height: 'var(--size-40)', color: 'var(--content-usual-brand)' }} />
    <span>
      <b style={{ color: 'var(--content-usual-accent)', font: 'var(--typography-text-m-14-strong)' }}>GG Leagues</b>
      <br />
      Заробляй, зростай, перемагай.
    </span>
  </div>
);
const WidgetCollapsed = () => (
  <div style={{ ...widgetStyle, justifyContent: 'center' }}>
    <Icons.CasinoGeneralQuestsIcon style={{ width: 'var(--size-40)', height: 'var(--size-40)', color: 'var(--content-usual-brand)' }} />
  </div>
);

/** Заглушка слота ставок: у продукті тут ContentBox з купонами чи Accordion зі спортами. */
const Slot = ({ label, height }: { label: string; height: string }) => (
  <div
    style={{
      display: 'grid',
      placeItems: 'center',
      height,
      borderRadius: 'var(--rounded-m)',
      background: 'var(--bg-action-sunken-1)',
      color: 'var(--content-usual-regular)',
      font: 'var(--typography-text-s-12-base)',
    }}
  >
    {label}
  </div>
);

type Args = { collapsed: boolean; tab: string; selected: string; showSearch: boolean; showWidget: boolean };

const meta = {
  title: 'Components/Navigation/Side menu',
  component: SideMenu,
  args: { collapsed: false, tab: 'casino', selected: 'popular', showSearch: true, showWidget: true },
  argTypes: {
    collapsed: { control: 'boolean', description: 'Figma: state casino-collapsed / betting-hug — вузьке меню 80px' },
    tab: { control: 'inline-radio', options: ['casino', 'live'], description: 'Figma: sidemenu/casino variant — вкладка' },
    selected: { control: 'select', options: ['popular', 'new', 'slots', 'roulette', 'blackjack', 'providers'], description: 'Figma: sidemenu-M state=selected — поточний пункт' },
    showSearch: { control: 'boolean', description: 'Пошук: поле (розгорнуте) або лупа (згорнуте)' },
    showWidget: { control: 'boolean', description: 'Figma: gamification-widget — банер під пошуком' },
  },
  render: function Render({ collapsed: collapsedArg, tab: tabArg, selected, showSearch, showWidget }) {
    const [collapsed, setCollapsed] = useState(collapsedArg);
    const [tab, setTab] = useState(tabArg);
    const [value, setValue] = useState(selected);
    // Контроли Storybook перекривають стан, змінений кліками.
    const [prev, setPrev] = useState({ collapsedArg, tabArg, selected });
    if (prev.collapsedArg !== collapsedArg || prev.tabArg !== tabArg || prev.selected !== selected) {
      setPrev({ collapsedArg, tabArg, selected });
      setCollapsed(collapsedArg);
      setTab(tabArg);
      setValue(selected);
    }
    return (
      <div style={{ height: 'calc(var(--size-40) * 18)' }}>
        <SideMenu
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          showSearch={showSearch}
          widget={showWidget ? <Widget /> : undefined}
          widgetCollapsed={showWidget ? <WidgetCollapsed /> : undefined}
          tabs={tabs}
          tab={tab}
          onTabChange={setTab}
          sections={sectionsOf(tab)}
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
          'Figma: sidemenu-main (16248:7611), приклад — sidemenu/casino (18252:16422); рядки — sidemenu/list-cell/sidemenu-M (16245:586) і list-cell/vertical, таби — segment-control/horizontal і tabs-vertical. Розгорнуте меню 280px або згорнуте 80px; верх (пошук і кнопка згортання) стоїть, решта прокручується. Банер і контент ставок — слоти.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі назви обрізаються трикрапкою: у рядку — перед лічильником, у плитці згорнутого меню — під іконкою. */
export const LongLabel: Story = {
  name: 'Long label',
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--size-32)', alignItems: 'flex-start' }}>
      {[false, true].map((collapsed) => (
        <SideMenu
          key={String(collapsed)}
          collapsed={collapsed}
          sections={[
            {
              title: 'Категорії з дуже довгою назвою групи',
              items: [
                { id: 'a', label: 'Ігри з прогресивним джекпотом', icon: <Icons.JackpotsIcon />, href: '#a', counter: 999 },
                { id: 'b', label: 'Слоти з купівлею бонусу', icon: <Icons.BonusBuyIcon />, href: '#b', counter: 12, live: true },
              ],
            },
          ]}
        />
      ))}
    </div>
  ),
};

/** Figma: state betting-full — слоти над і під списками (купони, спорти). У згорнутому меню слотів немає. */
export const Betting: Story = {
  render: () => (
    <SideMenu
      onCollapsedChange={() => {}}
      widget={<Widget />}
      tabs={[
        { value: 'sport', label: 'Спорт', icon: <Icons.BettingESportFootballIcon /> },
        { value: 'esport', label: 'Кіберспорт', icon: <Icons.CsIcon /> },
      ]}
      tab="sport"
      slotTop={<Slot label="slot-betting · ContentBox з купонами" height="calc(var(--size-40) * 5 + var(--size-16))" />}
      sections={[
        {
          title: 'Топ-ліги',
          items: [
            { id: 'ucl', label: 'Ліга чемпіонів', icon: <Icons.BettingESportFootballIcon />, href: '#ucl', counter: 18 },
            { id: 'epl', label: 'Англійська Прем’єр-ліга', icon: <Icons.BettingESportFootballIcon />, href: '#epl', counter: 10 },
            { id: 'nba', label: 'NBA', icon: <Icons.BettingESportBasketballIcon />, href: '#nba', counter: 12, live: true },
          ],
        },
      ]}
      slotBottom={<Slot label="slot-betting-sports · Accordion зі спортами" height="calc(var(--size-40) * 4)" />}
    />
  ),
};

/** Figma: casino-full / casino-collapsed × вкладка casino / live. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['casino', 'live'] as const).map((tab) => (
        <MatrixRow key={tab} label={`full / collapsed · ${tab}`}>
          <div style={{ display: 'flex', gap: 'var(--size-32)', alignItems: 'flex-start' }}>
            {[false, true].map((collapsed) => (
              <SideMenu
                key={String(collapsed)}
                collapsed={collapsed}
                onCollapsedChange={() => {}}
                widget={<Widget />}
                widgetCollapsed={<WidgetCollapsed />}
                tabs={tabs}
                tab={tab}
                sections={sectionsOf(tab)}
                value={tab === 'live' ? 'roulette' : 'popular'}
              />
            ))}
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
