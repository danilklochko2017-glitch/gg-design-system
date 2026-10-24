import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import * as Icons from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ListCell } from '../ListCell/ListCell';
import { Header, type HeaderNavItem } from './Header';

const navItems: HeaderNavItem[] = [
  { id: 'bets', label: 'Ставки', icon: <Icons.BetsDefaultIcon />, href: '#bets' },
  { id: 'live', label: 'Наживо', icon: <Icons.LiveBetsBadgeIcon />, href: '#live' },
  { id: 'casino', label: 'Казино', icon: <Icons.CasinoDefaultIcon />, href: '#casino' },
  { id: 'live-casino', label: 'Живе казино', icon: <Icons.LiveCasinoIcon />, href: '#live-casino' },
  { id: 'promo', label: 'Акції', icon: <Icons.PromotionsIcon />, href: '#promo' },
  { id: 'leagues', label: 'Ліги', icon: <Icons.LeaguesIcon />, href: '#leagues' },
];

/** Сезонна картинка — заглушка для сторіз; у продукті її підставляє контент. */
const SubLogo = () => <Icons.PromotionsIcon style={{ width: 'var(--size-32)', height: 'var(--size-32)', color: 'var(--content-usual-brand)' }} />;

/** Ширини з прототипу шапки: від 780 — широка, вужче — мобільна. */
const WIDTHS = [1920, 1440, 1200, 1024, 768, 375] as const;

type Args = {
  width: (typeof WIDTHS)[number];
  login: boolean;
  selected: string;
  showSubLogo: boolean;
  showGetApp: boolean;
  showLanguage: boolean;
  showNotifications: boolean;
  showUser: boolean;
  balance: string;
  userName: string;
};

const meta = {
  title: 'Organisms/Navigation/Header',
  component: Header,
  args: {
    width: 1440,
    login: false,
    selected: 'casino',
    showSubLogo: false,
    showGetApp: true,
    showLanguage: true,
    showNotifications: true,
    showUser: true,
    balance: '10 542,01 USD',
    userName: 'ID: 12345678',
  },
  argTypes: {
    width: { control: 'inline-radio', options: WIDTHS, description: 'Ширина рамки, px. Рамку можна й тягнути за правий нижній кут.' },
    login: { control: 'boolean', description: 'Figma: states / login — no-login або login' },
    selected: { control: 'select', options: navItems.map((item) => item.id), description: 'Поточний розділ' },
    showSubLogo: { control: 'boolean', name: '👀 sub-logo_image', description: 'Сезонна картинка біля лого' },
    showGetApp: { control: 'boolean', description: '«Застосунок» — коли тісно, першим іде в меню «…»' },
    showLanguage: { control: 'boolean', description: 'Мова — tertiary-кнопка з прапором' },
    showNotifications: { control: 'boolean', description: 'Сповіщення (login)', if: { arg: 'login' } },
    showUser: { control: 'boolean', description: 'Профіль (login)', if: { arg: 'login' } },
    balance: { control: 'text', description: 'Баланс (login)', if: { arg: 'login' } },
    userName: { control: 'text', description: 'Підпис кнопки профілю (login)', if: { arg: 'login' } },
  },
  render: function Render({ width, selected, showSubLogo, ...args }) {
    const [value, setValue] = useState(selected);
    const [prev, setPrev] = useState(selected);
    if (prev !== selected) {
      setPrev(selected);
      setValue(selected);
    }
    return (
      // Рамку можна тягнути (resize), як у прототипі, — видно, як «Застосунок» і вкладки ховаються в «…».
      <div key={width} style={{ width: `${width}px`, maxWidth: '100%', minWidth: '375px', paddingBottom: 'var(--size-8)', overflow: 'hidden', resize: 'horizontal' }}>
        <Header
          {...args}
          subLogo={showSubLogo ? <SubLogo /> : undefined}
          items={navItems}
          value={value}
          onSelect={(id, e) => {
            e?.preventDefault();
            setValue(id);
          }}
        />
      </div>
    );
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Figma: global-navigation/header-desktop+tablet (18279:1743) і header-mobile (18315:6850), розділи — _global-navigation/tab (18121:1994), баланс — _global-navigation/balance-wallet-btn. Поведінка — як у прототипі шапки: від 780px повний ряд, поки все влазить; коли тісно — спершу «Застосунок», потім вкладки з кінця йдуть у меню «…». Вужче за 780px — мобільна шапка, розділи в TabBar.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі баланс та ім'я не переносяться — кнопки ростуть вшир, вкладки йдуть у «…». */
export const LongLabel: Story = {
  name: 'Long label',
  args: { login: true, balance: '1 234 567 890,01 USDT', userName: 'Danylo Klochko-Kovalenko' },
};

/** Pre-hold (Figma «Депозит / Каса» 8411:160760, 8890:57863): іконка перед сумою й інформаційне вікно з розбивкою рахунків. */
export const PreHoldBalance: Story = {
  name: 'Pre-hold balance',
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ width: 1440, maxWidth: '100%', minHeight: 'calc(var(--size-40) * 6)' }}>
      <Header
        login
        items={navItems}
        value="casino"
        balance="1 124,00 UAH"
        balanceIcon={<Icons.CashboxHoldIcon style={{ color: 'var(--content-marker-feedback-warning)' }} />}
        balanceMenuLabel="Баланс за рахунками"
        balanceMenu={
          <>
            <ListCell ghost icon={<Icons.WalletIcon />} title="Реальний баланс" value="200 UAH" />
            <ListCell ghost icon={<Icons.CashboxHoldIcon />} title="Очікує зарахування" value="324 UAH" />
            <ListCell ghost icon={<Icons.BetsDefaultIcon />} title="Бонуси ставок" value="200 UAH" />
            <ListCell ghost icon={<Icons.CasinoDefaultIcon />} title="Бонуси казино" value="200 UAH" />
            <ListCell ghost icon={<Icons.WalletIcon />} title="До виведення" value="200 UAH" />
          </>
        }
        userName="ID: 12345678"
      />
    </div>
  ),
};

/** Ширина × no-login / login: як зникають «Застосунок» і вкладки. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {[1440, 1200, 1024, 375].map((width) =>
        [false, true].map((login) => (
          <MatrixRow key={`${width}-${login}`} label={`${width} · ${login ? 'login' : 'no-login'}`}>
            <div style={{ width: `${width}px` }}>
              <Header login={login} items={navItems} value="casino" balance="10 542,01 USD" userName="ID: 12345678" />
            </div>
          </MatrixRow>
        )),
      )}
    </Matrix>
  ),
};
