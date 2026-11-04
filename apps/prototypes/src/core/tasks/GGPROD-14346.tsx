'use client';

import { ActionGroup, CardUnknownIllustration, FinanceTransactionsEmptyIllustration, Modal, useToast } from '@gg/ui';
import styled from 'styled-components';
import { CabinetTitle } from '../cabinet/parts';
import { VerifyForm } from '../cabinet/PaymentMethods';
import { money, pendingHeader, total, type Funds } from '../cashbox/Balance';
import { DepositPage } from '../cashbox/Cashbox';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';
import { CabinetChrome } from '../shared';

// GGPROD-14346: поп-ап про низький або нульовий реальний баланс → поповнення чи підтвердження картки, якщо кошти на прехолді.
// Логіка показу — схеми у FigJam (1h1G2X6SBnC6ZD7k3rRLpZ). Шість кейсів — п'ять поп-апів: A і B на схемі одне вікно.
// Тексти приблизні (фінальні уточнюють окремо), відрізняються лише текст і кнопки. Поки лише веб; застосунок iOS / Android — пізніше.

const WEB = 'Веб · desktop і адаптив';

/** Сума депозиту у формі партнера. */
const DEPOSIT = 100;

/** Кейси зі схеми. Прехолд — кошти на непідтвердженому методі. */
type CaseId = 'hold' | 'zero-returning' | 'zero-new' | 'low' | 'low-hold';

const funds = (real: number, pendingCredit = 0): Funds => ({ real, pendingCredit, pendingWithdrawal: 0, casino: 0, betting: 0, insta: 0 });

const CASES: Record<CaseId, { title: string; text: string; funds: Funds }> = {
  hold: {
    title: 'Your funds are almost in your account',
    text: 'Verify your card to get them credited. Can’t verify it? Contact support or make a new deposit.',
    funds: funds(0, 324),
  },
  'zero-returning': { title: 'You’re out of funds', text: 'Top up your balance to keep playing.', funds: funds(0) },
  'zero-new': { title: 'You’re with us now', text: 'Make your first deposit and start playing.', funds: funds(0) },
  low: { title: 'Your balance is running low', text: 'Top up your balance to keep playing without interruption.', funds: funds(120) },
  'low-hold': {
    title: 'You’re running low on funds',
    text: 'Part of your money is on hold. Verify your card to get it credited. Contact support or make a new deposit.',
    funds: funds(120, 324),
  },
};

/** Кейс, з якого прийшов гравець, і чи поповнив він баланс: баланс на наступних кроках. */
function usePlayer() {
  const [id, setCase] = useFlowData<CaseId>('case', 'zero-returning');
  const [paid, setPaid] = useFlowData<boolean>('paid', false);
  const base = CASES[id].funds;
  return { setCase, setPaid, funds: paid ? { ...base, real: base.real + DEPOSIT } : base };
}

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
 * Поп-ап large-image: прехолд — підтвердити метод або новий депозит, інакше — лише депозит.
 * Ілюстрації дві, за дією гравця: підтвердження картки — CardUnknown; депозит — поки заглушка, фінальну замовимо в графічних дизайнерів.
 */
function LowBalancePopup({ id }: { id: CaseId }) {
  const { go } = useFlow();
  const { setCase } = usePlayer();
  const { title, text, funds: f } = CASES[id];
  const to = (step: string) => () => {
    setCase(id);
    go(step);
  };
  const deposit = { label: f.pendingCredit > 0 ? 'Make a new deposit' : 'Deposit', onClick: to('deposit') };
  return (
    <Modal
      open
      onClose={to('home')}
      media={
        <Art>
          <img src={f.pendingCredit > 0 ? CardUnknownIllustration : FinanceTransactionsEmptyIllustration} alt="" />
        </Art>
      }
      mediaSize="large"
      mediaHug
      title={title}
      subtitle={text}
      closeLabel="Close"
      backLabel="Back"
      actions={f.pendingCredit > 0 ? <ActionGroup primary={{ label: 'Verify payment method', onClick: to('verify') }} secondary={deposit} /> : <ActionGroup primary={deposit} />}
    />
  );
}

/** Головна: баланс кейсу, за наявності прехолду — іконка й розбивка рахунків у шапці; кнопка депозиту. */
function Home({ balance }: { balance: Funds }) {
  const { go } = useFlow();
  return <HomePage balance={money(total(balance))} headerProps={{ ...(balance.pendingCredit > 0 && pendingHeader(balance, true)), onDeposit: () => go('deposit') }} />;
}

const popupStep = (id: CaseId) => () => (
  <>
    <Home balance={CASES[id].funds} />
    <LowBalancePopup id={id} />
  </>
);

/** Поп-ап закрито, картку надіслано чи баланс поповнено: та сама головна без вікна. */
function HomeStep() {
  const { funds: f } = usePlayer();
  return <Home balance={f} />;
}

/** Оплата: баланс поповнено, тост, назад на головну. */
function DepositStep() {
  const { go } = useFlow();
  const { funds: f, setPaid } = usePlayer();
  const toast = useToast();
  const pay = () => {
    setPaid(true);
    toast.show({ variant: 'success', title: 'Deposit successful' });
    go('home');
  };
  return <DepositPage badges={{}} balance={money(total(f))} onTab={() => {}} onPay={pay} />;
}

function VerifyStep() {
  const { go } = useFlow();
  const { funds: f } = usePlayer();
  return (
    <CabinetChrome current="payment-methods" badges={{ 'payment-methods': 'Verify info' }} balance={money(total(f))}>
      <CabinetTitle title="Verify payment method" onBack={() => go('home')} />
      <VerifyForm onSubmit={() => go('home')} />
    </CabinetChrome>
  );
}

/** П'ять поп-апів у порядку схеми. */
const POPUPS: { id: CaseId; label: string; note: string }[] = [
  {
    id: 'hold',
    label: 'A / B · кошти на прехолді',
    note: 'Реальний баланс 0, KYC пройдено, є кошти на прехолді; і новий, і старий гравець — те саме вікно. У відкритій грі й на депозиті не показуємо — відкладаємо до виходу. Ще на рішенні: прапорець «підказка в грі вже була» й ліміт показів (key-value X).',
  },
  { id: 'zero-returning', label: 'C · старий гравець, баланс 0', note: 'Реальний баланс 0, KYC пройдено, без прехолду, успішний депозит уже був. Умови показу — як у A / B.' },
  { id: 'zero-new', label: 'D · новий гравець, баланс 0', note: 'Реальний баланс 0, KYC пройдено, без прехолду, успішного депозиту ще не було. Умови показу — як у A / B.' },
  {
    id: 'low',
    label: 'E · баланс близько до нуля',
    note: 'Тестово 120.00 UAH: на схемі діапазон 200–50 грн, від 1 000 грн не показуємо, межі ще не погоджено. У відкритій грі й на депозиті не показуємо; ліміт показів не вичерпано; гравець витрачав після останнього депозиту (ще на технічній перевірці).',
  },
  { id: 'low-hold', label: 'F · близько до нуля, є прехолд', note: 'Умови — як в E, але частина коштів на прехолді: 120.00 UAH реального балансу й 324.00 UAH на прехолді.' },
];

/** Кроки флоу: поп-апи й екрани, куди ведуть їхні кнопки. */
export const steps: FlowStep[] = [
  ...POPUPS.map(({ id, label, note }) => ({ id, section: WEB, label, note, Component: popupStep(id) })),
  { id: 'deposit', section: WEB, label: 'Депозит', note: '«Deposit» чи «Make a new deposit» у поп-апі. Оплата → тост і головна з поповненим балансом.', Component: DepositStep },
  { id: 'verify', section: WEB, label: 'Підтвердження методу', note: '«Verify payment method» у поп-апі. Один PDF до 5 МБ → тост і головна.', Component: VerifyStep },
  { id: 'home', section: WEB, label: 'Головна без поп-апа', note: 'Поп-ап закрито ✕ чи дію виконано; баланс кейсу, з якого прийшов гравець.', Component: HomeStep },
];
