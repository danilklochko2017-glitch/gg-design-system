'use client';

import {
  Badge,
  CabinetLayout,
  GamificationWidget,
  Header,
  Icons,
  ProfileMenu,
  TabBar,
  type CountryOption,
  type HeaderNavItem,
  type HeaderProps,
  type ProfileMenuItem,
  type TabBarItem,
} from '@gg/ui';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { ActionsProvider } from './actions';

const avatar = '/core/avatar.png';

/**
 * Місце для «i» в рядку тексту: заввишки як рядок (20) і притиснуте до його верху, кнопка 32 — по центру
 * (виходить на 6 угору й униз), тож іконка стоїть посередині тексту й не збільшує висоту рядка.
 * Від тексту до іконки — 8 (видимий відступ, без поля кнопки 6): слот ставимо одразу за текстом, без пробілу й gap.
 * Праворуч поле кнопки теж забираємо — далі по рядку відступ рахується від самої іконки.
 */
export const InfoSlot = styled.span`
  display: inline-flex;
  align-items: center;
  height: ${({ theme }) => theme.size['20']};
  margin-left: calc(${({ theme }) => theme.size['8']} - (${({ theme }) => theme.size['32']} - ${({ theme }) => theme.size['20']}) / 2);
  margin-right: calc((${({ theme }) => theme.size['20']} - ${({ theme }) => theme.size['32']}) / 2);
  vertical-align: top;
`;

// Спільне для сторінок (Pages): шапка й меню кабінету англійською — мова інтерфейсу Core (рішення 24.10.2026).

/**
 * Посилання лого в прототипах: без переходу. «/» у прототипах — індекс задач і флоу, а не головна продукту;
 * до вибору повертаються лише стрілками «назад» студії.
 */
export const LOGO_HREF = '#';

export const navItems: HeaderNavItem[] = [
  { id: 'bets', label: 'Bets', icon: <Icons.BetsDefaultIcon />, href: '#bets' },
  { id: 'live', label: 'Live Bets', icon: <Icons.LiveBetsBadgeIcon />, href: '#live' },
  { id: 'casino', label: 'Casino', icon: <Icons.CasinoDefaultIcon />, href: '#casino' },
  { id: 'live-casino', label: 'Live Casino', icon: <Icons.LiveCasinoIcon />, href: '#live-casino' },
  { id: 'promo', label: 'Promotions', icon: <Icons.PromotionsIcon />, href: '#promo' },
  { id: 'leagues', label: 'Leagues', icon: <Icons.LeaguesIcon />, href: '#leagues' },
];

/** Нижня навігація mobile (Tab bar): розділи продукту. */
export const tabItems: TabBarItem[] = [
  { id: 'home', label: 'Home', icon: <Icons.CoreMainNavigationHomeIcon />, href: '#home' },
  { id: 'casino', label: 'Casino', icon: <Icons.CasinoDefaultIcon />, href: '#casino' },
  { id: 'bets', label: 'Bets', icon: <Icons.BetsDefaultIcon />, href: '#bets' },
  { id: 'promo', label: 'Promotions', icon: <Icons.PromotionsIcon />, href: '#promo' },
  { id: 'menu', label: 'Menu', icon: <Icons.MenuIcon />, href: '#menu' },
];

/** Tab bar для шаблонів: поточний розділ — value (головна — home, кабінет — menu); onSelect — перехід кроком флоу. */
export const mobileTabBar = (value: string, onSelect?: (id: string) => void) => (
  <TabBar
    items={tabItems}
    value={value}
    aria-label="Main navigation"
    onSelect={
      onSelect &&
      ((id, e) => {
        e.preventDefault();
        onSelect(id);
      })
    }
  />
);

export const languages: CountryOption[] = [
  { value: 'en', label: 'English', country: 'greatbritain', hint: 'EN' },
  { value: 'uk', label: 'Українська', country: 'ukraine', hint: 'UA' },
];

export const phoneCodes: CountryOption[] = [
  { value: 'ua', label: 'Ukraine', country: 'ukraine', hint: '+380' },
  { value: 'pl', label: 'Poland', country: 'poland', hint: '+48' },
  { value: 'gb', label: 'United Kingdom', country: 'greatbritain', hint: '+44' },
  { value: 'in', label: 'India', country: 'india', hint: '+91' },
  // Міжнародний номер (глобус): без коду й маски — для заборонених (US, NL, RU) і невідомих країн.
  { value: 'intl', label: 'International', country: 'world' },
];

export type CabinetSection =
  | 'vip'
  | 'balance'
  | 'cashbox'
  | 'transactions'
  | 'verification'
  | 'payment-methods'
  | 'personal'
  | 'responsible'
  | 'security'
  | 'bets'
  | 'games';

const pending = (label: string) => (
  <Badge variant="warning" lowContrast leadingIcon={<Icons.WarningIcon />}>
    {label}
  </Badge>
);

/** Бейдж пункту меню: рядок — незавершений крок (warning), елемент — як є (наприклад, бонус CustomBadge). */
export type MenuBadges = Partial<Record<CabinetSection, ReactNode>>;

/**
 * Меню кабінету з Figma: баланс і каса, акаунт, історії, розділи. Незавершені кроки активації — бейджі warning.
 * vip — гравець у VIP-програмі: окремою групою після каси пункт «VIP club» (GGPROD-10119, ескіз 6178:4952); іншим гравцям його немає.
 */
function menuGroups(
  current: CabinetSection | undefined,
  badges: MenuBadges,
  balance: string,
  onItem?: (id: CabinetSection) => void,
  vip = false,
): ProfileMenuItem[][] {
  const item = (id: CabinetSection, label: string, icon: ReactNode, extra: Partial<ProfileMenuItem> = {}): ProfileMenuItem => {
    const badge = badges[id];
    return {
      id,
      label,
      icon,
      href: `#${id}`,
      selected: id === current,
      badge: typeof badge === 'string' ? pending(badge) : badge,
      onClick: onItem
        ? (e) => {
            e.preventDefault();
            onItem(id);
          }
        : undefined,
      ...extra,
    };
  };
  return [
    [
      item('balance', 'Balance', <Icons.WalletIcon />, { value: balance }),
      item('cashbox', 'Cashbox', <Icons.CashboxDefaultIcon />),
      item('transactions', 'Transactions', <Icons.TransactionIcon />),
    ],
    ...(vip ? [[item('vip', 'VIP club', <Icons.LeaguesIcon />)]] : []),
    [
      item('verification', 'Verification', <Icons.VerifiedShieldUserIcon />),
      item('payment-methods', 'Payment methods', <Icons.CardVerifDefaultIcon />),
      item('personal', 'Personal information', <Icons.NavigationProfileIcon />),
      item('responsible', 'Responsible gaming', <Icons.ShieldIcon />),
      item('security', 'Security', <Icons.LockIcon />),
    ],
    [item('bets', 'Bets history', <Icons.BetsTimerIcon />), item('games', 'Game history', <Icons.CasinoTimerIcon />)],
  ];
}

/** Меню профілю гравця: md — бічне меню кабінету (desktop), lg — окремий екран меню (mobile). */
const accountMenu = (size: 'md' | 'lg', groups: ProfileMenuItem[][]) => (
  <ProfileMenu
    size={size}
    aria-label="Account"
    widget={<GamificationWidget login name="anna_anna" userId="123456" avatar={avatar} league="Major" points="500/1 000" coins="100 000" />}
    groups={groups}
    onLogout={() => {}}
    logoutLabel="Logout"
  />
);

/**
 * Сторінка кабінету в шапці й меню. badges — незавершені кроки: { 'payment-methods': 'Verify info' }, або свій бейдж (бонус).
 * header — додаткові властивості шапки (наприклад, pre-hold: balanceIcon і balanceMenu).
 * balance — баланс гравця в шапці й пункті Balance меню (після депозиту — більший).
 * onMenuItem — пункти меню ведуть кроком флоу; onTab — вкладки Tab bar; vip — у меню є «VIP club» (гравець у VIP-програмі).
 */
export function CabinetChrome({
  current,
  badges = {},
  balance = '1 124.00 UAH',
  header,
  onMenuItem,
  onTab,
  vip = false,
  children,
}: {
  current?: CabinetSection;
  badges?: MenuBadges;
  balance?: string;
  header?: Partial<HeaderProps>;
  onMenuItem?: (id: CabinetSection) => void;
  onTab?: (id: string) => void;
  vip?: boolean;
  children: ReactNode;
}) {
  // Дії сторінки (StickyActions) на mobile-адаптиві — зафіксовані над Tab bar.
  return (
    <ActionsProvider>
      {(actions) => (
    <CabinetLayout
      tabBar={
        <>
          {actions}
          {mobileTabBar('menu', onTab)}
        </>
      }
      timeBar
      header={
        <Header
          login
          logoHref={LOGO_HREF}
          items={navItems}
          showGetApp
          getAppLabel="Get app"
          showLanguage
          language="greatbritain"
          languageLabel="Language: English"
          showNotifications
          balance={balance}
          depositLabel="Deposit"
          showUser
          userName="anna_anna"
          moreLabel="More"
          {...header}
        />
      }
      menu={accountMenu('md', menuGroups(current, badges, balance, onMenuItem, vip))}
    >
      {children}
    </CabinetLayout>
      )}
    </ActionsProvider>
  );
}

/**
 * Меню профілю на mobile — окремим екраном: Tab bar → «Menu». Пункти — кроки флоу (onMenuItem).
 * На desktop меню й так ліворуч, тож тут воно в колонці сторінки, без дубля.
 */
export function MenuPage({
  badges,
  balance,
  onMenuItem,
  onTab,
  vip = false,
}: {
  badges?: MenuBadges;
  balance?: string;
  onMenuItem: (id: CabinetSection) => void;
  onTab?: (id: string) => void;
  vip?: boolean;
}) {
  return (
    <CabinetChrome badges={badges} balance={balance} onMenuItem={onMenuItem} onTab={onTab} vip={vip}>
      <MobileOnly>{accountMenu('lg', menuGroups(undefined, badges ?? {}, balance ?? '1 124.00 UAH', onMenuItem, vip))}</MobileOnly>
    </CabinetChrome>
  );
}

/** Вміст лише на mobile: CabinetLayout ховає бічне меню вужче 64em (контейнер сторінки) — тут навпаки. */
const MobileOnly = styled.div`
  @container (min-width: 64em) {
    display: none;
  }
`;
