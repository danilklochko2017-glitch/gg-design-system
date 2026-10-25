'use client';

import { AppBalancePage, BalancePage } from '../cashbox/Balance';
import type { FlowStep } from '../flow';

// GGPROD-12433: уніфікувати вигляд балансу — на всіх платформах однакова інформація без зміни UI, лише додати те, чого бракує:
// загальний баланс, реальний баланс, доступно до виведення, виведення в очікуванні, бонуси (як зараз).
// «Pending withdrawal» показуємо завжди, навіть 0.00 UAH; у загальний баланс не входить (сума вже списана із заявкою).
// Макети задачі — Figma 10753:5 (сторінки Web, iOS, Android задачі).
// Веб (desktop і адаптив) — картка з Figma 8411:136109: додано плитку «Pending withdrawal», «Withdrawal» → «Available for withdrawal»,
// так само у вікні балансу в шапці; на вузькому екрані плитки — одна під одною.
// Застосунок iOS / Android — UI застосунку не змінюємо: «My balance», рядки рахунків, «Withdraw» і «Deposit», картки бонусів, Tab bar
// на компонентах бібліотеки; додано «Total balance» і «Pending withdrawal», «Реальні гроші» → «Real balance».
// Поки що лише екран з усіма полями; стани (заявка на виведення, pre-hold) — у BalancePage / AppBalancePage, коли знадобляться.

const WEB = 'Веб · desktop і адаптив';
const APP = 'Застосунок iOS / Android';

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'balance',
    section: WEB,
    label: 'Усі поля балансу',
    note: 'Total, Real balance, Available for withdrawal, Pending withdrawal (0.00 UAH — заявок немає) і бонуси. Вузьке вікно — адаптив.',
    Component: () => <BalancePage pending={false} unified />,
  },
  {
    id: 'app-balance',
    section: APP,
    platform: 'app',
    label: 'Усі поля балансу',
    note: 'Екран застосунку (iPhone 16): Total balance (зелений), Real balance, Bonuses, Available for withdrawal, Pending withdrawal.',
    Component: () => <AppBalancePage pending={false} />,
  },
];
