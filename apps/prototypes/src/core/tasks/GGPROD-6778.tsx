'use client';

import { useToast } from '@gg/ui';
import { AppCashboxPage, CashboxPage, WithdrawForm, type WithdrawTax } from '../cashbox/Cashbox';
import { money, parseAmount } from '../cashbox/TaxSummary';
import { useFlowData, type FlowStep } from '../flow';

// GGPROD-6778: редизайн секції Tax на сторінці виведення. Актуального макета немає — беремо форму виведення з флоу «Каса»
// з прапорцем tax і збираємо секцію з бібліотеки за задачею. Під полем суми — окрема плашка: спершу сума до зарахування,
// під нею «Details» (Accordion) — смуга «що прийде / комісія / податок» і легенда з сумами. Кейси — за складом балансу: без утримань, комісія 19.5%
// на невідіграний депозит, податок 23% на виграш, депозит і виграш — двома частинами. Підказка, як уникнути комісії, —
// у плашці (частина GGBET-5897 у цій задачі). Сума понад доступну — помилка поля, секцію не показуємо.
// Ті самі кейси — у застосунку iOS / Android: без шапки GGBET, «Cashbox» по центру, «Withdraw» на всю ширину, знизу Tab bar з годинником.
// Флоу задачі (група «Задачі»): кроки згруповані за екранами продукту через section.

const WEB = 'Веб · каса · виведення';
const APP = 'Застосунок iOS / Android · каса · виведення';

/** Крок задачі: форма з секцією Tax; кожен крок — свій баланс і своє поле. «Withdraw» — тост заявки, форма лишається. */
function TaxStep({ id, amount, tax, app = false }: { id: string; amount: string; tax: WithdrawTax; app?: boolean }) {
  const toast = useToast();
  const key = `withdraw-${id}`;
  const fallback = { amount, card: '' };
  const [form] = useFlowData(key, fallback);
  const Page = app ? AppCashboxPage : CashboxPage;
  return (
    <Page tab="withdraw" onTab={() => {}}>
      <WithdrawForm
        dataKey={key}
        fallback={fallback}
        tax={tax}
        onWithdraw={() => toast.show({ variant: 'success', title: `Withdrawal request for ${money(parseAmount(form.amount))} created` })}
      />
    </Page>
  );
}

const NO_FEES: WithdrawTax = { balance: { winnings: 0, deposit: 1124, wagered: true } };
const COMMISSION: WithdrawTax = { balance: { winnings: 0, deposit: 1124, wagered: false, leftToBet: 1600 } };
const TAX: WithdrawTax = { balance: { winnings: 1124, deposit: 0, wagered: true } };
const TWO_PARTS: WithdrawTax = { balance: { winnings: 724, deposit: 400, wagered: false, leftToBet: 800 } };

/** Кейс задачі: однаковий на вебі й у застосунку. */
interface Case {
  id: string;
  label: string;
  note: string;
  amount: string;
  tax: WithdrawTax;
}

const cases: Case[] = [
  { id: 'no-fees', label: 'Без утримань', note: 'Депозит відіграно, виграшу немає: сума до зарахування = сума виведення, «No fees or taxes». Баланс 1 124.00 UAH.', amount: '500', tax: NO_FEES },
  {
    id: 'commission',
    label: 'Комісія на депозит',
    note: 'Лише невідіграний депозит 1 124.00 UAH: комісія 19.5% у «Details», «i» — чому (п. 8.15), підказка: залишилося поставити 1 600.00 UAH.',
    amount: '1000',
    tax: COMMISSION,
  },
  { id: 'tax', label: 'Податок на виграш', note: 'Лише виграш 1 124.00 UAH: податок 23% у «Details», «i» — ПДФО 18% і військовий збір 5% (п. 8.13).', amount: '1000', tax: TAX },
  {
    id: 'two-parts',
    label: 'Дві частини',
    note: 'Депозит 400.00 (не відіграно) і виграш 724.00 UAH: виведення двома транзакціями, загальна сума згори. Виграш списується першим.',
    amount: '1124',
    tax: TWO_PARTS,
  },
  {
    id: 'two-parts-details',
    label: 'Дві частини · деталі',
    note: '«Details» розгорнуто: смуга «що прийде / комісія / податок» і легенда з сумами, «i» — чому.',
    amount: '1124',
    tax: { ...TWO_PARTS, detailsOpen: true },
  },
  {
    id: 'no-card',
    label: 'Картку не введено',
    note: '«Withdraw» завжди активна: натиснули без картки — поле картки з помилкою «Enter your card number.» і фокус у ньому. Без суми — так само з полем суми.',
    amount: '1000',
    tax: { ...COMMISSION, submitted: true },
  },
  {
    id: 'too-much',
    label: 'Сума понад доступну',
    note: 'Введено 1 500 UAH при 1 124.00 UAH: помилка поля, секцію Tax не показуємо; «Withdraw» ставить фокус у поле суми.',
    amount: '1500',
    tax: TWO_PARTS,
  },
];

/** Кроки флоу в порядку проходження: спершу веб (desktop і адаптив), потім застосунок (iPhone 16). */
export const steps: FlowStep[] = [
  ...cases.map(({ id, label, note, amount, tax }): FlowStep => ({
    id,
    section: WEB,
    label,
    note,
    Component: () => <TaxStep id={id} amount={amount} tax={tax} />,
  })),
  ...cases.map(({ id, label, note, amount, tax }): FlowStep => ({
    id: `app-${id}`,
    section: APP,
    platform: 'app',
    label,
    note,
    Component: () => <TaxStep id={`app-${id}`} amount={amount} tax={tax} app />,
  })),
];
