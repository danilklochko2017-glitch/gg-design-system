'use client';

import { ToastProvider } from '@gg/ui';
import type { ReactNode } from 'react';
import * as Login from './auth/Login';
import * as Registration from './auth/Registration';
import * as PaymentMethods from './cabinet/PaymentMethods';
import * as PersonalInformation from './cabinet/PersonalInformation';
import * as ResponsibleGaming from './cabinet/ResponsibleGaming';
import * as ResponsibleGamingWhite from './cabinet/ResponsibleGamingWhite';
import * as Security from './cabinet/Security';
import * as Balance from './cashbox/Balance';
import * as Home from './home/Home';
import * as Cashbox from './cashbox/Cashbox';
import type { FlowStep } from './flow';
import type { CoreFlow } from './slugs';

// Реєстр флоу Core: адреса /core/<flow>?step=<крок>, джерело в Figma, опис і кроки по порядку.
// Новий флоу — файл у src/core з `export const steps` і рядок тут (та id у slugs.ts).

export interface Flow {
  slug: CoreFlow;
  title: string;
  group: 'Home' | 'Auth' | 'Cabinet' | 'Cashbox';
  /** Що перевіряє флоу — один рядок для індексу й навігатора. */
  description: string;
  /** Посилання на флоу у Figma. */
  figma: string;
  steps: FlowStep[];
}

const figma = (file: string, node: string) => `https://www.figma.com/design/${file}/?node-id=${node.replace(':', '-')}`;

export const flows: Flow[] = [
  {
    slug: 'home',
    title: 'Home page',
    group: 'Home',
    description: 'Main page for a logged-in player: banner, games, featured and trending matches, promotions, GG League, apps.',
    figma: figma('JcVIrJ3PJju3OROWkoixdO', '11992:102107'),
    steps: Home.steps,
  },
  {
    slug: 'registration',
    title: 'Registration',
    group: 'Auth',
    description: 'Sign up by email, phone or social → welcome bonus → email or phone confirmation → home.',
    figma: figma('KaEDLcjy4h1YDaVY77UiM6', '7460:17290'),
    steps: Registration.steps,
  },
  {
    slug: 'login',
    title: 'Log in and password recovery',
    group: 'Auth',
    description: 'Log in → 2FA → home; forgot password → code → new password → log in with a toast.',
    figma: figma('KaEDLcjy4h1YDaVY77UiM6', '6996:33686'),
    steps: Login.steps,
  },
  {
    slug: 'personal-information',
    title: 'Personal information',
    group: 'Cabinet',
    description: 'Profile before and after verification: locked fields, saving changes.',
    figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '10105:7112'),
    steps: PersonalInformation.steps,
  },
  {
    slug: 'security',
    title: 'Security (2FA)',
    group: 'Cabinet',
    description: 'Turning 2FA methods on and off: verified contacts, disable confirmation.',
    figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '5033:83522'),
    steps: Security.steps,
  },
  {
    slug: 'responsible-gaming',
    title: 'Responsible gaming',
    group: 'Cabinet',
    description: 'New player modal with default limits, limits page, editing and confirmation.',
    figma: figma('TwlDgrBHHvB9CBsomKNaMk', '7473:59443'),
    steps: ResponsibleGaming.steps,
  },
  {
    slug: 'responsible-gaming-white',
    title: 'Responsible gaming — White version',
    group: 'Cabinet',
    description: 'No defaults: every limit is entered and validated (hours, income, % of income) → confirm → limits set.',
    figma: figma('TwlDgrBHHvB9CBsomKNaMk', '7458:33255'),
    steps: ResponsibleGamingWhite.steps,
  },
  {
    slug: 'payment-methods',
    title: 'Payment method verification',
    group: 'Cabinet',
    description: 'Methods grid → upload a bank statement → method under review; help modals.',
    figma: figma('68bItUXCd824bAJMs3wYY4', '14255:70127'),
    steps: PaymentMethods.steps,
  },
  {
    slug: 'balance',
    title: 'Balance and pre-hold',
    group: 'Cashbox',
    description: 'Deposit from an unverified method waits in Pending credit until the method is verified.',
    figma: figma('UNRJ1lwImYbqdfwVMEORYC', '8411:136109'),
    steps: Balance.steps,
  },
  {
    slug: 'cashbox',
    title: 'Cashbox: withdrawal, deposit, transactions',
    group: 'Cashbox',
    description: 'Withdrawal with profile check and terms → transaction history; deposit by the partner widget.',
    figma: figma('UNRJ1lwImYbqdfwVMEORYC', '9111:27039'),
    steps: Cashbox.steps,
  },
];

/** Обгортка всіх флоу: тости переживають перехід між кроками («Limits successfully set» після підтвердження). */
export function FlowProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider placement="bottom-right" label="Notifications">
      {children}
    </ToastProvider>
  );
}
