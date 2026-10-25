'use client';

import { useToast } from '@gg/ui';
import { CashboxPage, WithdrawForm, type WithdrawTax } from '../cashbox/Cashbox';
import { money, parseAmount } from '../cashbox/TaxSummary';
import { useFlowData, type FlowStep } from '../flow';

// GGPROD-6778: редизайн секції Tax на сторінці виведення. Актуального макета немає — беремо форму виведення з флоу «Каса»
// з прапорцем tax і збираємо секцію з бібліотеки за задачею. Під полем суми — окрема плашка: спершу сума до зарахування,
// під нею «Details» (Accordion) — смуга «що прийде / комісія / податок» і легенда з сумами. Кейси — за складом балансу: без утримань, комісія 19.5%
// на невідіграний депозит, податок 23% на виграш, депозит і виграш — двома частинами. Підказка, як уникнути комісії, —
// у плашці (частина GGBET-5897 у цій задачі). Сума понад доступну — помилка поля, секцію не показуємо.
// Флоу задачі (група «Задачі»): кроки згруповані за екранами продукту через section.

const WITHDRAW = 'Каса · виведення';

/** Крок задачі: форма з секцією Tax; кожен крок — свій баланс і своє поле. «Withdraw» — тост заявки, форма лишається. */
function TaxStep({ id, amount, tax }: { id: string; amount: string; tax: WithdrawTax }) {
  const toast = useToast();
  const key = `withdraw-${id}`;
  const fallback = { amount, card: '' };
  const [form] = useFlowData(key, fallback);
  return (
    <CashboxPage tab="withdraw" onTab={() => {}}>
      <WithdrawForm
        dataKey={key}
        fallback={fallback}
        tax={tax}
        onWithdraw={() => toast.show({ variant: 'success', title: `Withdrawal request for ${money(parseAmount(form.amount))} created` })}
      />
    </CashboxPage>
  );
}

const NO_FEES: WithdrawTax = { balance: { winnings: 0, deposit: 1124, wagered: true } };
const COMMISSION: WithdrawTax = { balance: { winnings: 0, deposit: 1124, wagered: false, leftToBet: 1600 } };
const TAX: WithdrawTax = { balance: { winnings: 1124, deposit: 0, wagered: true } };
const TWO_PARTS: WithdrawTax = { balance: { winnings: 724, deposit: 400, wagered: false, leftToBet: 800 } };

const step = (id: string, label: string, note: string, amount: string, tax: WithdrawTax): FlowStep => ({
  id,
  section: WITHDRAW,
  label,
  note,
  Component: () => <TaxStep id={id} amount={amount} tax={tax} />,
});

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  step('no-fees', 'Без утримань', 'Депозит відіграно, виграшу немає: сума до зарахування = сума виведення, «No fees or taxes». Баланс 1 124.00 UAH.', '500', NO_FEES),
  step(
    'commission',
    'Комісія на депозит',
    'Лише невідіграний депозит 1 124.00 UAH: комісія 19.5% у «Details», «i» — чому (п. 8.15), підказка: залишилося поставити 1 600.00 UAH.',
    '1000',
    COMMISSION,
  ),
  step('tax', 'Податок на виграш', 'Лише виграш 1 124.00 UAH: податок 23% у «Details», «i» — ПДФО 18% і військовий збір 5% (п. 8.13).', '1000', TAX),
  step(
    'two-parts',
    'Дві частини',
    'Депозит 400.00 (не відіграно) і виграш 724.00 UAH: виведення двома транзакціями, загальна сума згори. Виграш списується першим.',
    '1124',
    TWO_PARTS,
  ),
  step('two-parts-details', 'Дві частини · деталі', '«Details» розгорнуто: смуга «що прийде / комісія / податок» і легенда з сумами, «i» — чому.', '1124', {
    ...TWO_PARTS,
    detailsOpen: true,
  }),
  step('no-card', 'Картку не введено', '«Withdraw» завжди активна: натиснули без картки — поле картки з помилкою «Enter your card number.» і фокус у ньому. Без суми — так само з полем суми.', '1000', { ...COMMISSION, submitted: true }),
  step('too-much', 'Сума понад доступну', 'Введено 1 500 UAH при 1 124.00 UAH: помилка поля, секцію Tax не показуємо; «Withdraw» ставить фокус у поле суми.', '1500', TWO_PARTS),
];
