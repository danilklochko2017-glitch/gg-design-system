'use client';

import { AmountInput, Button, Icons, InlineAlert, Input, Pagination, SectionHeader, Table, Tabs } from '@gg/ui';
import { useState } from 'react';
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

function Withdraw() {
  const [amount, setAmount] = useState('');
  const [card, setCard] = useState('');
  const [warning, setWarning] = useState(true);
  return (
    <Form>
      <SectionHeader
        title="Available to withdraw: 0 UAH"
        action={
          <Limits href="#limits">
            Limits and terms
            <InfoIcon aria-hidden />
          </Limits>
        }
      />
      <AmountInput label="Withdrawal amount" placeholder="Enter amount" currency="UAH" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <Input label="Card number" placeholder="Enter card number" inputMode="numeric" value={card} onChange={(e) => setCard(e.target.value)} />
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
        <Button variant="primary" size="xl" disabled={!amount || !card}>
          Withdraw
        </Button>
      </Row>
    </Form>
  );
}

function Cashbox({ tab: initial }: { tab: 'deposit' | 'withdraw' }) {
  const [tab, setTab] = useState<string>(initial);
  return (
    <CabinetChrome current="cashbox" badges={{ 'payment-methods': 'Verify info' }}>
      <CabinetTitle title="Cashbox" />
      <CashboxTabs value={tab} onChange={setTab} />
      {tab === 'withdraw' ? (
        <Withdraw />
      ) : (
        <Partner role="region" aria-label="Deposit form by payment partner">
          <img src={partnerDeposit} alt="Deposit form: payment method, amount, card details" />
        </Partner>
      )}
    </CabinetChrome>
  );
}

function Transactions() {
  return (
    <CabinetChrome current="transactions" badges={{ 'payment-methods': 'Verify info' }}>
      <CabinetTitle title="Transactions" />
      <Table caption="Transactions" columns={transactionColumns} rows={transactionRows} />
      <Pagination label="1–10" hasPrev={false} prevLabel="Previous page" nextLabel="Next page" />
    </CabinetChrome>
  );
}



/** Історія транзакцій: рядки, що чекають дії гравця, підсвічені; під рядком — що зробити. */
function TransactionHistoryState() {
  return <Transactions />;
}


function WithdrawalState() {
  return <Cashbox tab="withdraw" />;
}


/** Депозит: оболонка каси бібліотечна, поля — віджет партнера (знімок з макета). */
function DepositState() {
  return <Cashbox tab="deposit" />;
}


/** Стани екрана для перемикача в прототипі. */
export const states = [
  { id: 'transaction-history', label: 'Transaction history', note: 'Історія транзакцій: рядки, що чекають дії гравця, підсвічені; під рядком — що зробити.', Component: TransactionHistoryState },
  { id: 'withdrawal', label: 'Withdrawal', note: '', Component: WithdrawalState },
  { id: 'deposit', label: 'Deposit', note: 'Депозит: оболонка каси бібліотечна, поля — віджет партнера (знімок з макета).', Component: DepositState },
];
