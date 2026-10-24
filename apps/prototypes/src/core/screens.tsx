'use client';

import { ToastProvider } from '@gg/ui';
import type { ComponentType, ReactNode } from 'react';
import * as Login from './auth/Login';
import * as PhoneConfirmation from './auth/PhoneConfirmation';
import * as PersonalInformation from './cabinet/PersonalInformation';
import * as ResponsibleGaming from './cabinet/ResponsibleGaming';
import * as Security from './cabinet/Security';
import * as Cashbox from './cashbox/Cashbox';
import type { CoreSlug } from './slugs';

// Реєстр екранів Core: адреса /core/<slug>?state=<id>, джерело в Figma й стани. Новий екран — файл у src/core і рядок тут.

export interface ScreenState {
  id: string;
  label: string;
  note: string;
  Component: ComponentType;
}

export interface Screen {
  slug: CoreSlug;
  title: string;
  group: 'Auth' | 'Cabinet' | 'Cashbox';
  /** Посилання на флоу у Figma. */
  figma: string;
  states: ScreenState[];
  /** Обгортка екрана: провайдери, яких потребує екран (тости). */
  wrap?: (children: ReactNode) => ReactNode;
}

const figma = (file: string, node: string) => `https://www.figma.com/design/${file}/?node-id=${node.replace(':', '-')}`;

export const screens: Screen[] = [
  { slug: 'login', title: 'Login and 2FA', group: 'Auth', figma: figma('KaEDLcjy4h1YDaVY77UiM6', '6996:33686'), states: Login.states },
  { slug: 'phone-confirmation', title: 'Phone confirmation', group: 'Auth', figma: figma('KaEDLcjy4h1YDaVY77UiM6', '3527:48720'), states: PhoneConfirmation.states },
  { slug: 'personal-information', title: 'Personal information', group: 'Cabinet', figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '10105:7112'), states: PersonalInformation.states },
  {
    slug: 'security',
    title: 'Security (2FA)',
    group: 'Cabinet',
    figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '5033:83522'),
    states: Security.states,
    wrap: (children) => (
      <ToastProvider placement="bottom-right" label="Notifications">
        {children}
      </ToastProvider>
    ),
  },
  { slug: 'responsible-gaming', title: 'Responsible gaming', group: 'Cabinet', figma: figma('TwlDgrBHHvB9CBsomKNaMk', '7473:59443'), states: ResponsibleGaming.states },
  { slug: 'cashbox', title: 'Cashbox and transactions', group: 'Cashbox', figma: figma('UNRJ1lwImYbqdfwVMEORYC', '9111:27039'), states: Cashbox.states },
];
