'use client';

import { ActionGroup, AmountInput, Button, Icons, InlineAlert, Input, Modal, Pagination, SectionHeader, Table, Tabs, Tooltip, useToast } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import styled from 'styled-components';
import { transactionColumns, transactionRows } from '../transactions';
import { TextLink } from '../auth/parts';
import { CabinetTitle, Row } from '../cabinet/parts';
import { CabinetChrome } from '../shared';

// Figma «Депозит / Каса / S2P»: історія транзакцій (9111:27039), виведення (1862:13811), депозит (5869:75775).
// Блок полів депозиту робить аутсорс — показуємо його як є (знімок з макета), оновлюємо лише оболонку.

const { InfoIcon } = Icons;

const partnerDeposit = '/core/cashier/partner-deposit.png';

const Form = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
`;

/**
 * Місце для «i» в рядку тексту: заввишки як рядок (20) і притиснуте до його верху, кнопка 32 — по центру
 * (виходить на 6 угору й униз), тож іконка стоїть посередині тексту й не збільшує висоту рядка.
 */
const InfoSlot = styled.span`
  display: inline-flex;
  align-items: center;
  height: ${({ theme }) => theme.size['20']};
  vertical-align: top;
`;

/** Місце для віджета партнера: вміст не змінюємо, лише рамка сторінки навколо. */
const Partner = styled.div`
  display: flex;
  justify-content: center;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['b-base']};

  img {
    display: block;
    width: 100%;
    max-width: calc(${({ theme }) => theme.size['24']} * 37);
  }
`;

function CashboxTabs({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Tabs
      variant="segment"
      aria-label="Cashbox"
      value={value}
      onChange={onChange}
      items={[
        { value: 'deposit', label: 'Deposit' },
        { value: 'withdraw', label: 'Withdraw' },
      ]}
    />
  );
}

// Як у продукті: доступна сума й «Ліміти та умови» в одному рядку, поля на всю ширину вмісту, попередження, кнопка.
const Limits = styled(TextLink)`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  font: ${({ theme }) => theme.typography.text['m-14-base']};

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;


/** Введене у формі виведення: переживає перехід до умов і назад. */
interface WithdrawValues {
  amount: string;
  card: string;
}
const EMPTY_FORM: WithdrawValues = { amount: '', card: '' };

/** Сторінка каси з вкладками: перемикання вкладок — кроки флоу (deposit / withdraw). */
function CashboxPage({ tab, children }: { tab: 'deposit' | 'withdraw'; children: ReactNode }) {
  const { go } = useFlow();
  return (
    <CabinetChrome current="cashbox" badges={{ 'payment-methods': 'Verify info' }}>
      <CabinetTitle title="Cashbox" />
      <CashboxTabs value={tab} onChange={(v) => go(v === 'deposit' ? 'deposit' : 'withdraw')} />
      {children}
    </CabinetChrome>
  );
}

/**
 * Форма виведення як у продукті: доступна сума й «Limits and terms», поля на всю ширину, попередження, кнопка.
 * onWithdraw — що робить «Withdraw»: умови (профіль заповнено) чи «Complete profile setup».
 */
export function WithdrawForm({ onWithdraw, fallback = EMPTY_FORM, children }: { onWithdraw: () => void; fallback?: WithdrawValues; children?: ReactNode }) {
  const [form, setForm] = useFlowData<WithdrawValues>('withdraw', fallback);
  const [warning, setWarning] = useState(true);
  return (
    <Form>
      <SectionHeader
        title="Available to withdraw: 1 124 UAH"
        action={
          <Limits href="#limits">
            Limits and terms
            <InfoIcon aria-hidden />
          </Limits>
        }
      />
      <AmountInput
        label="Withdrawal amount"
        placeholder="Enter amount"
        currency="UAH"
        inputMode="decimal"
        value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
      />
      <Input label="Card number" placeholder="Enter card number" inputMode="numeric" value={form.card} onChange={(e) => setForm({ ...form, card: e.target.value })} />
      {warning && (
        <InlineAlert
          variant="warning"
          title="Please note"
          description="Withdrawals at GGBET usually take up to 1 hour. Withdrawals to MonoBank and PUMB cards may take up to 5 business days. UKRSIBBANK withdrawals are not credited by the bank."
          onClose={() => setWarning(false)}
          closeLabel="Close"
        />
      )}
      <Row>
        <Button variant="primary" size="xl" disabled={!form.amount || !form.card} onClick={onWithdraw}>
          Withdraw
        </Button>
      </Row>
      {children}
    </Form>
  );
}

/** Крок: форма виведення (після «Continue withdrawal»). «Withdraw» — заявка, тост і історія транзакцій. */
function WithdrawFormStep() {
  const { go } = useFlow();
  const toast = useToast();
  const [form, setForm] = useFlowData<WithdrawValues>('withdraw', EMPTY_FORM);
  return (
    <CashboxPage tab="withdraw">
      <WithdrawForm
        onWithdraw={() => {
          toast.show({ variant: 'success', title: `Withdrawal request for ${form.amount} UAH created` });
          setForm(EMPTY_FORM);
          go('transactions');
        }}
      />
    </CashboxPage>
  );
}

/** Крок: профіль не заповнено — вікно одразу при вході у виведення; «Complete profile» веде в особисті дані. */
function ProfileIncompleteStep() {
  const { goFlow } = useFlow();
  const [open, setOpen] = useState(true);
  return (
    <CashboxPage tab="withdraw">
      <WithdrawForm onWithdraw={() => setOpen(true)}>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Complete profile setup"
          closeLabel="Close"
          actions={<ActionGroup primary={{ label: 'Complete profile', onClick: () => goFlow('personal-information') }} />}
        >
          To proceed, please verify your email address and complete all fields in the ‘Personal Info’ section.
        </Modal>
      </WithdrawForm>
    </CashboxPage>
  );
}

/** Крок: вхід у виведення — завжди спершу умови з податком. Головна дія — безпечна «Cancel» (назад до депозиту); «Continue withdrawal» — форма. */
function TermsStep() {
  const { go } = useFlow();
  return (
    <CashboxPage tab="withdraw">
      <WithdrawForm onWithdraw={() => {}}>
        <Modal
          open
          onClose={() => go('deposit')}
          title="Withdrawal terms"
          closeLabel="Close"
          actions={
            <ActionGroup
              align="horizontal-centred"
              primary={{ label: 'Cancel', onClick: () => go('deposit') }}
              secondary={{ label: 'Continue withdrawal', onClick: () => go('withdraw-form') }}
            />
          }
        >
          <span>
            Please note: the withdrawal will be made in two transactions. A 23% tax will be charged on the winnings. Maximum tax amount: 1.65 UAH.{' '}
            <InfoSlot>
              <Tooltip content="Personal income tax 18% and military levy 5% are withheld from winnings, as required by Ukrainian law.">
                <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label="How the tax is calculated" />
              </Tooltip>
            </InfoSlot>
          </span>
        </Modal>
      </WithdrawForm>
    </CashboxPage>
  );
}

/** Крок: історія транзакцій — рядки, що чекають дії гравця, підсвічені; під рядком — що зробити. */
function TransactionsStep() {
  return (
    <CabinetChrome current="transactions" badges={{ 'payment-methods': 'Verify info' }}>
      <CabinetTitle title="Transactions" />
      <Table caption="Transactions" columns={transactionColumns} rows={transactionRows} />
      <Pagination label="1–10" hasPrev={false} prevLabel="Previous page" nextLabel="Next page" />
    </CabinetChrome>
  );
}

/** Крок: депозит — оболонка каси бібліотечна, поля — віджет партнера (знімок з макета). */
function DepositStep() {
  return (
    <CashboxPage tab="deposit">
      <Partner role="region" aria-label="Deposit form by payment partner">
        <img src={partnerDeposit} alt="Deposit form: payment method, amount, card details" />
      </Partner>
    </CashboxPage>
  );
}

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  { id: 'withdraw', label: 'Withdrawal terms', note: 'Вхід у виведення — завжди спершу умови. Cancel — назад до депозиту; Continue withdrawal — форма.', Component: TermsStep },
  { id: 'withdraw-form', label: 'Withdrawal', note: '«Withdraw» активна, коли є сума й номер картки → тост і історія транзакцій.', Component: WithdrawFormStep },
  { id: 'transactions', label: 'Transaction history', note: 'Рядки, що чекають дії гравця, підсвічені; під рядком — що зробити.', Component: TransactionsStep },
  { id: 'profile-incomplete', label: 'Withdrawal · profile incomplete', note: 'Вікно одразу при вході. «Complete profile» → флоу «Personal information».', Component: ProfileIncompleteStep },
  { id: 'deposit', label: 'Deposit', note: 'Поля депозиту — віджет партнера (аутсорс), показаний як є.', Component: DepositStep },
];
