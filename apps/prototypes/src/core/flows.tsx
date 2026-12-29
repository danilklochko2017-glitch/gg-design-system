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
import * as GGPROD10119 from './tasks/GGPROD-10119';
import * as GGPROD12433 from './tasks/GGPROD-12433';
import * as GGPROD14005 from './tasks/GGPROD-14005';
import * as GGPROD14123 from './tasks/GGPROD-14123';
import * as GGPROD14346 from './tasks/GGPROD-14346';
import * as GGPROD14448 from './tasks/GGPROD-14448';
import * as GGPROD14899 from './tasks/GGPROD-14899';
import * as GGPROD15016 from './tasks/GGPROD-15016';
import * as GGPROD15192 from './tasks/GGPROD-15192';
import * as GGPROD15256 from './tasks/GGPROD-15256';
import * as GGPROD6778 from './tasks/GGPROD-6778';
import type { FlowStep } from './flow';
import type { CoreFlow } from './slugs';

// Реєстр флоу Core: адреса /core/<flow>?step=<крок>, джерело в Figma, опис і кроки по порядку.
// Новий флоу — файл у src/core з `export const steps` і рядок тут (та id у slugs.ts).
// Задачі Jira — група «Задачі» першою: флоу на задачу (src/core/tasks/<KEY>.tsx, slug — ключ малими літерами),
// назва й кроки українською, кроки згруповані за екранами (section). Флоу розділів нижче — еталон продукту.

/** Стан задачі: у роботі → на рев'ю → готово (зроблено й закрито в Jira); на паузі — відкладена. */
export type TaskStatus = 'in-progress' | 'review' | 'paused' | 'done';

export const taskStatusLabel: Record<TaskStatus, string> = { 'in-progress': 'В роботі', review: "На рев'ю", paused: 'На паузі', done: 'Готово' };

/** Задача Jira, за якою зібрано флоу. */
export interface FlowTask {
  /** Ключ: GGPROD-14123. */
  key: string;
  status: TaskStatus;
}

export const jiraUrl = (key: string) => `https://ggbet.atlassian.net/browse/${key}`;

export interface Flow {
  slug: CoreFlow;
  title: string;
  group: 'Задачі' | 'Головна' | 'Вхід і реєстрація' | 'Кабінет' | 'Каса';
  /** Флоу задачі Jira: ключ і стан — у картці індексу й навігаторі. */
  task?: FlowTask;
  /** Що перевіряє флоу — один рядок для індексу й навігатора. */
  description: string;
  /** Посилання на флоу у Figma. Немає — флоу зібрано з бібліотеки за задачею, без макета. */
  figma?: string;
  steps: FlowStep[];
}

const figma = (file: string, node: string) => `https://www.figma.com/design/${file}/?node-id=${node.replace(':', '-')}`;

export const flows: Flow[] = [
  {
    slug: 'ggprod-15256',
    title: 'Стікі віджет Welcome bonus: розмір і поведінка',
    group: 'Задачі',
    task: { key: 'GGPROD-15256', status: 'in-progress' },
    description: 'Менший віджет із таймером на головній, у ставках і казино: на скролі вниз згортається в язичок біля краю, угору — повертається; не перекриває купон, підказку BetBuilder, Back to top, Cookie Banner і Tab Bar.',
    figma: figma('GvQ08De0lVnQxF4o7bYPnp', '10802:48969'),
    steps: GGPROD15256.steps,
  },
  {
    slug: 'ggprod-15192',
    title: 'Модалки мотивації до 2-го депозиту (і наступних) з бонусами',
    group: 'Задачі',
    task: { key: 'GGPROD-15192', status: 'review' },
    description: 'Баланс близький до нуля → баланс 0: модалка з подарунком, вибором Casino / Betting, дорожкою депозитів дугою навколо подарунка і чотирма бонусами-квитками 2-го, 3-го чи 4-го депозиту; напрямок уже обрано — без вибору, кнопка лише веде на депозит; закрили — на головній лишається стікі віджет із таймером.',
    figma: figma('UNRJ1lwImYbqdfwVMEORYC', '11515:3'),
    steps: GGPROD15192.steps,
  },
  {
    slug: 'ggprod-15016',
    title: 'Модалка мотивації до першого депозиту за тригером',
    group: 'Задачі',
    task: { key: 'GGPROD-15016', status: 'in-progress' },
    description: 'Верифікований без депозиту: модалка поточного депозиту (first / second / …) з вибором напрямку й чотирма бонусами з кубками → каса з обраним бонусом; перші 3 години — підвищений бонус із таймером, далі — звичайні умови; варіант B — інші рішення правок за коментарями (підписи біля елементів, таймер у смузі, розділення Boosted / Standard); окремо (UA) — прехолд «Підтвердь картку».',
    // Основа — приклад «Welcome bonus» (картки сходинок, стрічка LIMITED OFFER); кубки — 75:14606.
    figma: figma('VjfOHuiJXco5CZTkCHush1', '62:20702'),
    steps: GGPROD15016.steps,
  },
  {
    slug: 'ggprod-14899',
    title: 'Варіанти CTA для верифікації через Дію у формі реєстрації',
    group: 'Задачі',
    task: { key: 'GGPROD-14899', status: 'in-progress' },
    description: 'Форма реєстрації UA: 5 варіантів кнопки переходу в Дію після створення акаунта (рекомендований — 4) і екран переходу в Дію.',
    // Макети задачі: секція Web (desktop і mobile) у файлі «Реєстрація — Логін»; поруч сторінки iOS і Android задачі.
    figma: figma('KaEDLcjy4h1YDaVY77UiM6', '7875:9'),
    steps: GGPROD14899.steps,
  },
  {
    slug: 'ggprod-10119',
    title: 'VIP-дашборд',
    group: 'Задачі',
    task: { key: 'GGPROD-10119', status: 'in-progress' },
    description: 'VIP club у кабінеті: переваги рівня, наступний рівень, динамічний кешбек (2–10% за день тижня, не на UA), VIP-менеджер і матриця рівнів.',
    figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '11066:1653'),
    steps: GGPROD10119.steps,
  },
  {
    slug: 'ggprod-14005',
    title: 'NY декор для головної',
    group: 'Задачі',
    task: { key: 'GGPROD-14005', status: 'review' },
    description: 'Новорічна головна: смуги декору по боках (1440 — 80, 1920 — 260) і дві нові плитки навігації — Christmas jackpot і Advent calendar.',
    figma: figma('JcVIrJ3PJju3OROWkoixdO', '18173:87424'),
    steps: GGPROD14005.steps,
  },
  {
    slug: 'ggprod-14448',
    title: 'Оновлення дизайну редагування лімітів витрат',
    group: 'Задачі',
    task: { key: 'GGPROD-14448', status: 'review' },
    description: 'Ліміти витрат: перше встановлення в модалці й у кабінеті, редагування встановлених — перерахунок від доходу, warning у фокусі, «Max», валідація, підтвердження.',
    figma: figma('TwlDgrBHHvB9CBsomKNaMk', '9007:23766'),
    steps: GGPROD14448.steps,
  },
  {
    slug: 'ggprod-14346',
    title: 'Низький або нульовий реальний баланс',
    group: 'Задачі',
    task: { key: 'GGPROD-14346', status: 'in-progress' },
    // Макети задачі: сторінки Web (desktop і mobile, EN / UA), iOS і Android задачі у файлі «Депозит / Каса / S2P».
    figma: figma('UNRJ1lwImYbqdfwVMEORYC', '10989:4'),
    description: 'Поп-ап із пропозицією поповнення чи підтвердження картки: EN — модалки 3 і 4, UA — 1, 3, 4, 5.',
    steps: GGPROD14346.steps,
  },
  {
    slug: 'ggprod-14123',
    title: 'Бонуси за контакти на BET',
    group: 'Задачі',
    task: { key: 'GGPROD-14123', status: 'in-progress' },
    description: 'Бонус за підтвердження пошти й телефону та депозит: реєстрація, меню, персональні дані, виведення, попап успіху.',
    figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '10255:2858'),
    steps: GGPROD14123.steps,
  },
  {
    slug: 'ggprod-12433',
    title: 'Уніфікувати вигляд балансу',
    group: 'Задачі',
    task: { key: 'GGPROD-12433', status: 'in-progress' },
    description: 'Однакові поля балансу на всіх платформах: веб (desktop і адаптив) і застосунок iOS / Android — додано Total і Pending withdrawal.',
    // Макети задачі — секція «GGPROD-12433 · Desktop: баланс» на сторінці Web задачі (не pre-hold 8411:136109).
    figma: figma('UNRJ1lwImYbqdfwVMEORYC', '10753:5'),
    steps: GGPROD12433.steps,
  },
  {
    slug: 'ggprod-6778',
    title: 'Редизайн секції Tax',
    group: 'Задачі',
    task: { key: 'GGPROD-6778', status: 'in-progress' },
    description: 'Під сумою виведення — скільки гравець отримає; комісія на невідіграний депозит і податок на виграш — смугою в «Details»; веб і застосунок iOS / Android.',
    steps: GGPROD6778.steps,
  },
  {
    slug: 'home',
    title: 'Головна',
    group: 'Головна',
    description: 'Головна для авторизованого гравця: банер, ігри, топ і популярні матчі, акції, GG League, застосунки.',
    figma: figma('JcVIrJ3PJju3OROWkoixdO', '11992:102107'),
    steps: Home.steps,
  },
  {
    slug: 'registration',
    title: 'Реєстрація',
    group: 'Вхід і реєстрація',
    description: 'Реєстрація поштою, телефоном чи через соцмережу → вітальний бонус → підтвердження пошти чи телефону → головна.',
    figma: figma('KaEDLcjy4h1YDaVY77UiM6', '7460:17290'),
    steps: Registration.steps,
  },
  {
    slug: 'login',
    title: 'Вхід і відновлення пароля',
    group: 'Вхід і реєстрація',
    description: 'Вхід → 2FA → головна; забули пароль → код → новий пароль → вхід із тостом.',
    figma: figma('KaEDLcjy4h1YDaVY77UiM6', '6996:33686'),
    steps: Login.steps,
  },
  {
    slug: 'personal-information',
    title: 'Персональні дані',
    group: 'Кабінет',
    description: 'Профіль до й після верифікації: заблоковані поля, збереження змін.',
    figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '10105:7112'),
    steps: PersonalInformation.steps,
  },
  {
    slug: 'security',
    title: 'Безпека (2FA)',
    group: 'Кабінет',
    description: 'Увімкнення й вимкнення методів 2FA: підтверджені контакти, підтвердження вимкнення.',
    figma: figma('8a0Bjtsbu6tWIuzVFdtm4Y', '5033:83522'),
    steps: Security.steps,
  },
  {
    slug: 'responsible-gaming',
    title: 'Відповідальна гра',
    group: 'Кабінет',
    description: 'Модалка нового гравця зі стандартними лімітами, сторінка лімітів, редагування й підтвердження.',
    figma: figma('TwlDgrBHHvB9CBsomKNaMk', '7473:59443'),
    steps: ResponsibleGaming.steps,
  },
  {
    slug: 'responsible-gaming-white',
    title: 'Відповідальна гра — White version',
    group: 'Кабінет',
    description: 'Без стандартних лімітів: кожен ліміт вводить гравець, з перевіркою (години, дохід, % доходу) → підтвердження → ліміти встановлено.',
    figma: figma('TwlDgrBHHvB9CBsomKNaMk', '7458:33255'),
    steps: ResponsibleGamingWhite.steps,
  },
  {
    slug: 'payment-methods',
    title: 'Верифікація платіжного методу',
    group: 'Кабінет',
    description: 'Сітка методів → завантаження банківської виписки → метод на перевірці; довідкові модалки.',
    figma: figma('68bItUXCd824bAJMs3wYY4', '14255:70127'),
    steps: PaymentMethods.steps,
  },
  {
    slug: 'balance',
    title: 'Баланс і pre-hold',
    group: 'Каса',
    description: 'Депозит з непідтвердженого методу чекає в Pending credit, доки метод не підтвердять.',
    figma: figma('UNRJ1lwImYbqdfwVMEORYC', '8411:136109'),
    steps: Balance.steps,
  },
  {
    slug: 'cashbox',
    title: 'Каса: виведення, депозит, транзакції',
    group: 'Каса',
    description: 'Виведення з перевіркою профілю й умовами → історія транзакцій; депозит — віджет партнера.',
    figma: figma('UNRJ1lwImYbqdfwVMEORYC', '9111:27039'),
    steps: Cashbox.steps,
  },
];

/**
 * Обгортка всіх флоу: тости переживають перехід між кроками («Limits successfully set» після підтвердження).
 * Тости — у правому верхньому куті поверх контенту, під шапкою (offsetTop 64: Header desktop 64, на mobile — годинник 16 і шапка 48),
 * праворуч урівень із вмістом шапки — і на екрані, ширшому за сторінку (contentWidth 32 × 62, як у HomeLayout і CabinetLayout);
 * на mobile — згори по центру.
 */
export function FlowProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider label="Notifications" offsetTop="calc(var(--size-32) * 2)" contentWidth="calc(var(--size-32) * 62)">
      {children}
    </ToastProvider>
  );
}
