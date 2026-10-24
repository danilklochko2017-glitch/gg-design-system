import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import * as Icons from '../../icons/icons.generated';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Badge } from '../Badge/Badge';
import { GamificationWidget } from '../GamificationWidget/GamificationWidget';
import type { CountryOption } from '../Select/CountrySelect';
import { ProfileMenu, type ProfileMenuItem, type ProfileMenuProps } from './ProfileMenu';

const avatar = new URL('../../storybook/mock/avatar.png', import.meta.url).href;

const languages: CountryOption[] = [
  { value: 'uk', label: 'Українська', country: 'ukraine', hint: 'UA' },
  { value: 'en', label: 'English', country: 'greatbritain', hint: 'EN' },
  { value: 'pl', label: 'Polski', country: 'poland', hint: 'PL' },
];

type State = 'no-login' | 'login-new' | 'login-full';
type Device = 'desktop' | 'mobile';

/** Figma: menu-desktop / menu-mobile × states. Новий гравець (login-new) — без верифікації, тож розділи акаунта недоступні. */
const presetOf = (device: Device, state: State): ProfileMenuProps => {
  const login = state !== 'no-login';
  const full = state === 'login-full';
  const desktop = device === 'desktop';
  const item = (id: string, label: string, icon: ProfileMenuItem['icon'], extra: Partial<ProfileMenuItem> = {}): ProfileMenuItem => ({
    id,
    label,
    icon,
    href: `#${id}`,
    ...(desktop && login ? { counter: 999 } : {}),
    ...extra,
  });
  const account = [
    item('verification', 'Верифікація', <Icons.VerifiedUserIcon />, {
      disabled: !login,
      chevron: !desktop && login,
      badge: state === 'login-new' ? (
        <Badge variant="warning" size="xxs" lowContrast leadingIcon={<Icons.UserIcon />}>
          Підтвердіть особу
        </Badge>
      ) : undefined,
    }),
    item('personal', 'Особисті дані', <Icons.NavigationProfileIcon />, { disabled: !full, chevron: !desktop && full }),
    item('responsible', 'Відповідальна гра', <Icons.ShieldIcon />, { disabled: !full, chevron: !desktop && full }),
    item('security', 'Безпека', <Icons.LockIcon />, { disabled: !full, chevron: !desktop && full }),
  ];
  const nav = (id: string, label: string, icon: ProfileMenuItem['icon']) => [item(id, label, icon, { chevron: true })];
  const quickLinks = [
    { id: 'bets', label: 'Історія ставок', icon: <Icons.BetsTimerIcon />, href: '#bets' },
    { id: 'games', label: 'Історія ігор', icon: <Icons.CasinoTimerIcon />, href: '#games' },
    { id: 'transactions', label: 'Транзакції', icon: <Icons.TransactionIcon />, href: '#transactions' },
  ];

  return {
    size: desktop ? 'md' : 'lg',
    widget: login ? (
      <GamificationWidget
        login
        name="danylo"
        userId="123456"
        avatar={full ? avatar : undefined}
        indicator={full}
        league={full ? 'Майор' : 'Претендент'}
        points={full ? '500/1 000' : '0/100'}
        coins={full ? '100 000' : '0'}
      />
    ) : (
      <GamificationWidget />
    ),
    ...(desktop
      ? {
          groups: [
            ...(full
              ? [
                  [
                    item('balance', 'Баланс', <Icons.WalletIcon />, { value: '200 UAH' }),
                    item('cashbox', 'Каса', <Icons.CashboxDefaultIcon />),
                    item('transactions', 'Транзакції', <Icons.TransactionIcon />),
                  ],
                ]
              : []),
            account,
            [item('bets', 'Історія ставок', <Icons.BetsTimerIcon />, { disabled: !full }), item('games', 'Історія ігор', <Icons.CasinoTimerIcon />, { disabled: !full })],
            nav('promotions', 'Акції', <Icons.PromotionsIcon />),
            nav('results', 'Результати', <Icons.StatsIcon />),
            nav('news', 'Новини', <IconTemplate />),
          ],
        }
      : {
          balance: full ? { amount: '200 UAH' } : undefined,
          quickLinks,
          groups: [account, nav('promotions', 'Акції', <Icons.PromotionsIcon />), nav('results', 'Результати', <Icons.StatsIcon />), nav('info', 'Інформація', <Icons.InfoIcon />)],
          app: { kind: 'download', href: '#app' },
        }),
    onLogout: login ? () => {} : undefined,
  };
};

type Args = { device: Device; state: State; showApp: boolean; showSupport: boolean };

const meta = {
  title: 'Organisms/Navigation/Profile menu',
  component: ProfileMenu as unknown as ComponentType<Args>,
  args: { device: 'mobile', state: 'login-full', showApp: true, showSupport: true },
  argTypes: {
    device: { control: 'inline-radio', options: ['desktop', 'mobile'], description: 'Figma: menu-desktop (рядки 40px) / menu-mobile (48px)' },
    state: { control: 'inline-radio', options: ['no-login', 'login-new', 'login-full'], description: 'Figma: states — без входу / новий гравець / верифікований' },
    showApp: { control: 'boolean', description: 'Figma: app banner — «Завантажити застосунок»' },
    showSupport: { control: 'boolean', description: 'Figma: support-widget — підтримка, мова й налаштування внизу' },
  },
  render: function Render({ device, state, showApp, showSupport }) {
    const preset = presetOf(device, state);
    const [language, setLanguage] = useState('uk');
    return (
      <div style={{ width: device === 'desktop' ? 'calc(var(--size-40) * 7)' : 'calc(var(--size-40) * 8 + var(--size-8))' }}>
        <ProfileMenu
          {...preset}
          app={showApp ? (preset.app ?? { kind: 'download', href: '#app' }) : undefined}
          {...(showSupport ? { onSupport: () => {}, languages, language, onLanguageChange: setLanguage, onSettings: () => {} } : {})}
        />
      </div>
    );
  },
  parameters: {
    docs: {
      // Динамічний код історії (JSX з поточних args) на глибоко вкладених елементах — пункти з бейджами в групах —
      // серіалізується так довго, що вішає сторінку при перемиканні state. Показуємо вихідний код історії.
      source: { type: 'code' },
      description: {
        component:
          'Figma: «Кабінет — Персональні дані» → menu-desktop (6838:31116) і menu-mobile (6838:42073); рядки — list-cell/menu-M / menu-L, баланс — balance-widget, плитки — quick nav, банер — app banner, низ — support-widget. Згори — GamificationWidget.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі назви обрізаються трикрапкою, значення праворуч лишається видимим. */
export const LongLabel: Story = {
  parameters: { controls: { disable: true } },
  name: 'Long label',
  render: () => (
    <div style={{ width: 'calc(var(--size-40) * 7)' }}>
      <ProfileMenu
        groups={[
          [
            { id: 'a', label: 'Відповідальна гра й обмеження депозитів', icon: <Icons.ShieldIcon />, href: '#a', value: '1 000 000 UAH', counter: 999 },
            {
              id: 'b',
              label: 'Верифікація особи гравця',
              icon: <Icons.VerifiedUserIcon />,
              href: '#b',
              chevron: true,
              badge: (
                <Badge variant="warning" size="xxs" lowContrast leadingIcon={<Icons.UserIcon />}>
                  Підтвердіть особу
                </Badge>
              ),
            },
          ],
        ]}
      />
    </div>
  ),
};

/** Figma: app banner — download, download-robot, update ios, update android. */
export const AppBanner: Story = {
  parameters: { controls: { disable: true } },
  name: 'App banner',
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--size-8)', width: 'calc(var(--size-40) * 8 + var(--size-8))' }}>
      {(['download', 'download-android', 'update-ios', 'update-android'] as const).map((kind) => (
        <ProfileMenu key={kind} size="lg" app={{ kind, href: '#app' }} />
      ))}
    </div>
  ),
};

/** Figma: menu-desktop login-new / login-full і menu-mobile no login / login-new / login-full. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['desktop', 'mobile'] as const).map((device) => (
        <MatrixRow key={device} label={`${device} · no-login / login-new / login-full`}>
          <div style={{ display: 'flex', gap: 'var(--size-32)', alignItems: 'flex-start' }}>
            {(['no-login', 'login-new', 'login-full'] as const).map((state) => (
              <div key={state} style={{ width: device === 'desktop' ? 'calc(var(--size-40) * 7)' : 'calc(var(--size-40) * 8 + var(--size-8))' }}>
                <ProfileMenu {...presetOf(device, state)} />
              </div>
            ))}
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
