'use client';

import { ActionGroup, CardUnknownIllustration, FinanceTransactionsEmptyIllustration, Modal } from '@gg/ui';
import styled from 'styled-components';
import { money, pendingHeader, total, type Funds } from '../cashbox/Balance';
import type { FlowStep } from '../flow';
import { HomePage } from '../home/Home';

// GGPROD-14346: поп-ап про низький або нульовий реальний баланс → поповнення чи підтвердження картки, якщо кошти на прехолді.
// Логіка показу — схеми у FigJam (1h1G2X6SBnC6ZD7k3rRLpZ). Поп-апи — «Модалка 1, 3, 4, 5» за документом текстів:
// модалку 2 (новий гравець без депозитів) прибрано, нумерацію збережено, як у документі. Поки лише веб; застосунок iOS / Android — пізніше.

const WEB = 'Веб · EN';
const UK = 'Веб · UA';
// UA-ринок англійською: ті самі чотири модалки, тексти — англійські з документа.
const UK_EN = 'Веб · UA англійською';

/** Кнопки й ✕ поп-апа в прототипі нікуди не ведуть: екрани депозиту й підтвердження в задачу не входять. */
const noop = () => {};

/** Кейси зі схеми. Прехолд — кошти на непідтвердженому методі. */
type CaseId = 'hold' | 'zero-returning' | 'low' | 'low-hold';

const funds = (real: number, pendingCredit = 0): Funds => ({ real, pendingCredit, pendingWithdrawal: 0, casino: 0, betting: 0, insta: 0 });

/** Тексти поп-апа дослівно з документа текстів (EN і UA): англійською — інтерфейс прототипів, українською — окремі кроки. */
interface Copy {
  title: string;
  text: string;
}

const CASES: Record<CaseId, Copy & { uk: Copy; funds: Funds }> = {
  hold: {
    title: 'Your funds are almost there!',
    text: 'Your deposit is already being processed — all that’s left is to verify your payment method. If you run into any issues, reach out to our support team or make a new deposit.',
    uk: {
      title: 'Кошти вже майже на рахунку!',
      text: 'Поповнення вже в обробці, залишилось тільки підтвердити метод оплати. Якщо виникнуть труднощі, звернись до служби підтримки або зроби новий депозит.',
    },
    funds: funds(0, 324),
  },
  'zero-returning': {
    title: 'Oops, your balance is at zero!',
    text: 'Your account is out of real funds. Make a deposit to continue.',
    uk: { title: 'Упс, баланс на нулі!', text: 'На рахунку закінчилися реальні кошти. Зроби депозит, щоб продовжити.' },
    funds: funds(0),
  },
  low: {
    title: 'You’re running low on real funds!',
    text: 'You can still play, but your money will run out soon. Make a deposit ahead of time so nothing interrupts your game.',
    uk: {
      title: 'На балансі обмаль реальних коштів!',
      text: 'Ти ще можеш грати — але гроші скоро закінчаться. Зроби депозит заздалегідь, щоб не переривати гру.',
    },
    funds: funds(120),
  },
  'low-hold': {
    title: 'Your funds are almost there!',
    text: 'Part of your money is still with your bank. Verify your payment method to have those funds credited, since your real-money balance is running low.',
    uk: {
      title: 'Кошти вже майже на рахунку!',
      text: 'Частина суми ще на боці банку. Підтвердь метод оплати, щоб зарахувати кошти, адже твій реальний баланс на мінімумі.',
    },
    funds: funds(120, 324),
  },
};

/** Ілюстрація в слоті large-image: 200×200 по центру; слот за висотою ілюстрації (mediaHug), без порожніх смуг. */
const Art = styled.div`
  display: grid;
  place-items: center;

  && img {
    width: calc(${({ theme }) => theme.size['40']} * 5);
    height: calc(${({ theme }) => theme.size['40']} * 5);
    object-fit: contain;
  }
`;

/**
 * Текст поп-апа — у слоті контенту, як у Figma, а не в subtitle: subtitle розрахований на 2 рядки, а тексти довші.
 * Шрифт і колір дає слот модалки (m-14, usual.regular); по центру — під заголовком large-image.
 */
const Text = styled.p`
  margin: 0;
  text-align: center;
`;

/**
 * Поп-ап large-image: прехолд — підтвердити метод або новий депозит, інакше — лише депозит. Депозит як головна дія — зелений (finance); у прехолді — Primary «Verify» і Secondary депозит.
 * uk — тексти й кнопки українською, дослівно з документа текстів.
 * Ілюстрації дві, за дією гравця: підтвердження картки — CardUnknown; депозит — поки заглушка, фінальну замовимо в графічних дизайнерів.
 */
function LowBalancePopup({ id, uk = false }: { id: CaseId; uk?: boolean }) {
  const { funds: f, ...c } = CASES[id];
  const { title, text } = uk ? c.uk : c;
  const deposit = {
    label: f.pendingCredit > 0 ? (uk ? 'Зробити новий депозит' : 'Make a new deposit') : uk ? 'Зробити депозит' : 'Make a deposit',
    onClick: noop,
    // Депозит — головна дія: зелений, як усі кнопки депозиту; поруч із «Verify» (прехолд) — звичайна Secondary.
    finance: f.pendingCredit === 0,
  };
  const verify = { label: uk ? 'Підтвердити метод оплати' : 'Verify payment method', onClick: noop };
  return (
    <Modal
      open
      onClose={noop}
      media={
        <Art>
          <img src={f.pendingCredit > 0 ? CardUnknownIllustration : FinanceTransactionsEmptyIllustration} alt="" />
        </Art>
      }
      mediaSize="large"
      mediaHug
      title={title}
      closeLabel={uk ? 'Закрити' : 'Close'}
      backLabel={uk ? 'Назад' : 'Back'}
      actions={f.pendingCredit > 0 ? <ActionGroup primary={verify} secondary={deposit} /> : <ActionGroup primary={deposit} />}
    >
      <Text>{text}</Text>
    </Modal>
  );
}

/** Головна під поп-апом: баланс кейсу, за наявності прехолду — іконка й розбивка рахунків у шапці. */
function Home({ balance }: { balance: Funds }) {
  return <HomePage balance={money(total(balance))} headerProps={balance.pendingCredit > 0 ? pendingHeader(balance, true) : {}} />;
}

const popupStep = (id: CaseId, uk = false) => () => (
  <>
    <Home balance={CASES[id].funds} />
    <LowBalancePopup id={id} uk={uk} />
  </>
);

/** Поп-апи в порядку документа текстів; модалки 2 немає. */
const POPUPS: { id: CaseId; label: string; note: string }[] = [
  {
    id: 'hold',
    label: 'Модалка 1 · баланс 0, є кошти на утриманні',
    note: 'Реальний баланс 0, KYC пройдено, є кошти на прехолді; і новий, і старий гравець — те саме вікно. У відкритій грі й на депозиті не показуємо — відкладаємо до виходу. Ще на рішенні: прапорець «підказка в грі вже була» й ліміт показів (key-value X).',
  },
  { id: 'zero-returning', label: 'Модалка 3 · баланс 0, депозити вже були', note: 'Реальний баланс 0, KYC пройдено, без прехолду, успішний депозит уже був. Умови показу — як у модалці 1.' },
  {
    id: 'low',
    label: 'Модалка 4 · баланс близький до нуля',
    note: 'Тестово 120.00 UAH: на схемі діапазон 200–50 грн, від 1 000 грн не показуємо, межі ще не погоджено. У відкритій грі й на депозиті не показуємо; ліміт показів не вичерпано; гравець витрачав після останнього депозиту (ще на технічній перевірці).',
  },
  { id: 'low-hold', label: 'Модалка 5 · баланс закінчується, є кошти на утриманні', note: 'Умови — як у модалці 4, але частина коштів на прехолді: 120.00 UAH реального балансу й 324.00 UAH на прехолді.' },
];

/** Модалки EN-версії: 3 і 4. UA — усі чотири (1, 3, 4, 5). */
const EN_CASES: CaseId[] = ['zero-returning', 'low'];

/** Кроки флоу — лише поп-апи. */
export const steps: FlowStep[] = [
  // EN-ринок — лише модалки 3 і 4: без прехолду (модалок 1 і 5) там немає.
  ...POPUPS.filter(({ id }) => EN_CASES.includes(id)).map(({ id, label, note }) => ({ id, section: WEB, label, note, Component: popupStep(id) })),
  ...POPUPS.map(({ id, label }) => ({
    id: `uk-${id}`,
    section: UK,
    label,
    note: 'Тексти й кнопки дослівно з документа текстів (UA); решта екрана — англійською, як увесь прототип.',
    Component: popupStep(id, true),
  })),
  ...POPUPS.map(({ id, label }) => ({
    id: `uk-en-${id}`,
    section: UK_EN,
    label,
    note: 'UA-ринок, мова інтерфейсу — англійська: тексти й кнопки — англійські з документа текстів.',
    Component: popupStep(id),
  })),
];
