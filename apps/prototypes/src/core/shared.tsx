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
 */
export const InfoSlot = styled.span`
  display: inline-flex;
  align-items: center;
  height: ${({ theme }) => theme.size['20']};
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

/** Tab bar для шаблонів: поточний розділ — value (головна — home, кабінет — menu). */
export const mobileTabBar = (value: string) => <TabBar items={tabItems} value={value} aria-label="Main navigation" />;

export const languages: CountryOption[] = [
  { value: 'en', label: 'English', country: 'greatbritain', hint: 'EN' },
  { value: 'uk', label: 'Українська', country: 'ukraine', hint: 'UA' },
];

export const phoneCodes: CountryOption[] = [
  { value: 'ua', label: 'Ukraine', country: 'ukraine', hint: '+380' },
  { value: 'pl', label: 'Poland', country: 'poland', hint: '+48' },
  { value: 'gb', label: 'United Kingdom', country: 'greatbritain', hint: '+44' },
];

export type CabinetSection =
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

/** Меню кабінету з Figma: баланс і каса, акаунт, історії, розділи. Незавершені кроки активації — бейджі warning. */
function menuGroups(current: CabinetSection, badges: MenuBadges, balance: string): ProfileMenuItem[][] {
  const item = (id: CabinetSection, label: string, icon: ReactNode, extra: Partial<ProfileMenuItem> = {}): ProfileMenuItem => {
    const badge = badges[id];
    return {
      id,
      label,
      icon,
      href: `#${id}`,
      selected: id === current,
      badge: typeof badge === 'string' ? pending(badge) : badge,
      ...extra,
    };
  };
  return [
    [
      item('balance', 'Balance', <Icons.WalletIcon />, { value: balance }),
      item('cashbox', 'Cashbox', <Icons.CashboxDefaultIcon />),
      item('transactions', 'Transactions', <Icons.TransactionIcon />),
    ],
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

/**
 * Сторінка кабінету в шапці й меню. badges — незавершені кроки: { 'payment-methods': 'Verify info' }, або свій бейдж (бонус).
 * header — додаткові властивості шапки (наприклад, pre-hold: balanceIcon і balanceMenu).
 * balance — баланс гравця в шапці й пункті Balance меню (після депозиту — більший).
 */
export function CabinetChrome({
  current,
  badges = {},
  balance = '1 124.00 UAH',
  header,
  children,
}: {
  current: CabinetSection;
  badges?: MenuBadges;
  balance?: string;
  header?: Partial<HeaderProps>;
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
          {mobileTabBar('menu')}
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
      menu={
        <ProfileMenu
          size="md"
          aria-label="Account"
          widget={<GamificationWidget login name="anna_anna" userId="123456" avatar={avatar} league="Major" points="500/1 000" coins="100 000" />}
          groups={menuGroups(current, badges, balance)}
          onLogout={() => {}}
          logoutLabel="Logout"
        />
      }
    >
      {children}
    </CabinetLayout>
      )}
    </ActionsProvider>
  );
}
