import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import * as Icons from '../icons/icons.generated';
import { Header } from '../components/Header/Header';
import { ProfileMenu } from '../components/ProfileMenu/ProfileMenu';
import { AuthLayout } from './AuthLayout';
import { CabinetLayout } from './CabinetLayout';
import { HomeLayout } from './HomeLayout';

// Шаблони без вмісту: де стоять шапка, меню, форма й арт. Наповнені екрани команд — у apps/prototypes, не в Storybook.

const promo = new URL('../storybook/mock/auth/promo.png', import.meta.url).href;

const Slot = styled.div<{ $h?: number }>`
  display: grid;
  place-items: center;
  min-height: ${({ $h = 160 }) => $h}px;
  border: 1px dashed ${({ theme }) => theme.border.usual['w-raised-2']};
  border-radius: ${({ theme }) => theme.rounded.m};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const item = (id: string, label: string, icon: ReactNode, selected = false) => ({ id, label, icon, href: `#${id}`, selected });

const meta = {
  title: 'Templates/Layouts',
  parameters: {
    layout: 'fullscreen',
    fullBleed: true,
    docs: {
      description: {
        component:
          'Шаблони екранів: AuthLayout (вхід, реєстрація, підтвердження), CabinetLayout (шапка, меню профілю, сторінка) і HomeLayout (головна й вітрини: шапка, вміст 1280, підвал). Усі адаптивні за шириною контейнера. Екрани на них — у apps/prototypes.',
      },
    },
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** Панель форми 576 + арт; на вузькому — арт банером згори. */
export const Auth: Story = {
  render: () => (
    <AuthLayout art={<img src={promo} alt="" />} aside={<Slot $h={32}>Language</Slot>} onClose={() => {}} closeLabel="Close">
      <Slot $h={480}>Form: title, fields, actions</Slot>
    </AuthLayout>
  ),
};

/** Шапка, меню 280 і сторінка до 1008; на вузькому — без меню. */
export const Cabinet: Story = {
  render: () => (
    <CabinetLayout
      header={<Header login balance="1 124.00 UAH" userName="anna_anna" showUser showNotifications />}
      menu={
        <ProfileMenu
          size="md"
          aria-label="Account"
          groups={[
            [item('balance', 'Balance', <Icons.WalletIcon />), item('cashbox', 'Cashbox', <Icons.CashboxDefaultIcon />)],
            [item('personal', 'Personal information', <Icons.NavigationProfileIcon />, true), item('security', 'Security', <Icons.LockIcon />)],
          ]}
          onLogout={() => {}}
        />
      }
    >
      <Slot $h={32}>Page header</Slot>
      <Slot $h={480}>Page content</Slot>
    </CabinetLayout>
  ),
};

/** Шапка, секції 1280 по центру з відступом 24, підвал. */
export const Home: Story = {
  render: () => (
    <HomeLayout header={<Header login balance="1 124.00 UAH" userName="anna_anna" showUser showNotifications />} footer={<Slot $h={120}>Footer</Slot>}>
      <Slot $h={200}>Banner</Slot>
      <Slot $h={74}>Quick navigation</Slot>
      <Slot $h={250}>Content box: slots</Slot>
      <Slot $h={252}>Content box: featured matches</Slot>
    </HomeLayout>
  ),
};
