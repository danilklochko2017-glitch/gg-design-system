'use client';

import { ActionGroup, AmountInput, Button, Icons, InlineAlert, Input, Modal, PageHeader, Pagination, SectionHeader, Table, Tabs, Tooltip, useToast } from '@gg/ui';
import { useRef, useState, type ReactNode } from 'react';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import styled from 'styled-components';
import { transactionColumns, transactionRows } from '../transactions';
import { TextLink } from '../auth/parts';
import { CabinetTitle, Row } from '../cabinet/parts';
import { StickyActions } from '../actions';
import { AppChrome } from '../app';
import { CabinetChrome, InfoSlot, type MenuBadges } from '../shared';
import { money, parseAmount, TaxSummary, type WithdrawBalance } from './TaxSummary';

// Figma «Депозит / Каса / S2P»: історія транзакцій (9111:27039), виведення (1862:13811), депозит (5869:75775).
// Блок полів депозиту робить аутсорс — показуємо його як є (знімок з макета), оновлюємо лише оболонку.

const { CheckMarkIcon, HistoryIcon, InfoIcon } = Icons;

/** Знімки заповненої форми партнера: гривня й євро (EUR — для флоу задач з бонусом у євро). */
const partnerDeposit = { UAH: '/core/cashier/partner-deposit.png', EUR: '/core/cashier/partner-deposit-eur.png' } as const;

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
`;

/** Знімок форми партнера в натуральну ширину (363) — над ним прозора кнопка «ОПЛАТИТИ». */
const PartnerForm = styled.div`
  position: relative;
  width: 100%;
  max-width: 363px;

  img {
    display: block;
    width: 100%;
  }
`;

/** Кнопка поверх «ОПЛАТИТИ» на знімку (відсотки від його розмірів): невидима, з видимим фокусом. */
const PayHotspot = styled.button`
  position: absolute;
  top: 84.3%;
  left: 1.7%;
  width: 91.8%;
  height: 6.5%;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: transparent;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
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

/** Поле з помилкою — на середину екрана (не під зафіксованими діями й Tab bar), потім фокус без ще одного стрибка. */
function reveal(field: HTMLInputElement | null) {
  if (!field) return;
  field.scrollIntoView({ block: 'center', behavior: 'smooth' });
  field.focus({ preventScroll: true });
}

/**
 * Сторінка каси з вкладками: перемикання вкладок — кроки флоу (deposit / withdraw). onTab — інша реакція на вкладку (флоу задачі).
 * badges — бейджі меню кабінету замість типового «Verify info» біля Payment methods; balance — баланс у шапці й меню.
 */
export function CashboxPage({
  tab,
  onTab,
  badges,
  balance,
  children,
}: {
  tab: 'deposit' | 'withdraw';
  onTab?: (tab: string) => void;
  badges?: MenuBadges;
  balance?: string;
  children: ReactNode;
}) {
  const { go } = useFlow();
  return (
    <CabinetChrome current="cashbox" badges={badges ?? { 'payment-methods': 'Verify info' }} balance={balance}>
      <CabinetTitle title="Cashbox" />
      <CashboxTabs value={tab} onChange={onTab ?? ((v) => go(v === 'deposit' ? 'deposit' : 'withdraw'))} />
      {children}
    </CabinetChrome>
  );
}

/** Прапорець GGPROD-6778: секція Tax під полем суми за складом балансу. */
export interface WithdrawTax {
  balance: WithdrawBalance;
  /** «Details» розгорнуто на старті. */
  detailsOpen?: boolean;
  /** Форму вже надсилали: порожні поля одразу з помилкою (огляд стану). */
  submitted?: boolean;
}

/**
 * Каса в застосунку iOS / Android: без шапки GGBET — «назад» і «Cashbox» по центру на всю ширину екрана, вкладки, вміст;
 * знизу Tab bar з годинником. onTab — реакція на вкладку.
 */
export function AppCashboxPage({ tab, onTab, children }: { tab: 'deposit' | 'withdraw'; onTab?: (tab: string) => void; children: ReactNode }) {
  const { go } = useFlow();
  return (
    <AppChrome>
      <AppTitle>
        <PageHeader layout="center" title="Cashbox" onBack={() => {}} backLabel="Back" />
      </AppTitle>
      <CashboxTabs value={tab} onChange={onTab ?? ((v) => go(v === 'deposit' ? 'deposit' : 'withdraw'))} />
      {children}
    </AppChrome>
  );
}

/** Шапка екрана застосунку на всю ширину (поля вмісту 16 — назовні). */
const AppTitle = styled.div`
  margin: 0 calc(-1 * ${({ theme }) => theme.size['16']}) calc(-1 * ${({ theme }) => theme.size['16']});
`;

/**
 * Форма виведення як у продукті: доступна сума й «Limits and terms», поля на всю ширину, попередження, кнопка.
 * onWithdraw — що робить «Withdraw»: умови (профіль заповнено) чи «Complete profile setup».
 * tax — секція Tax (GGPROD-6778): доступна сума — з балансу, сума понад доступну — помилка поля, без помилки — що гравець отримає.
 * З tax «Withdraw» завжди активна: натискання з порожнім полем підсвічує його помилкою, гортає до нього й ставить у нього фокус.
 * dataKey — ключ введеного у флоу (кроки з різним балансом не ділять одне поле); currency — валюта рахунку (флоу задачі в EUR).
 */
export function WithdrawForm({
  onWithdraw,
  fallback = EMPTY_FORM,
  tax,
  dataKey = 'withdraw',
  currency = 'UAH',
  children,
}: {
  onWithdraw: () => void;
  fallback?: WithdrawValues;
  tax?: WithdrawTax;
  dataKey?: string;
  currency?: string;
  children?: ReactNode;
}) {
  const [form, setForm] = useFlowData<WithdrawValues>(dataKey, fallback);
  const [warning, setWarning] = useState(true);
  const available = tax ? tax.balance.winnings + tax.balance.deposit : 1124;
  const amount = parseAmount(form.amount);
  const tooMuch = tax !== undefined && amount > available;
  // GGPROD-6778: після натискання «Withdraw» порожні поля — з помилкою; помилка зникає, щойно поле заповнено.
  const [submitted, setSubmitted] = useState(tax?.submitted ?? false);
  const amountRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLInputElement>(null);
  const noAmount = tax !== undefined && submitted && !amount;
  const noCard = tax !== undefined && submitted && !form.card.trim();
  const amountError = tooMuch ? `The amount exceeds your available balance. Enter up to ${money(available, currency)}.` : noAmount ? 'Enter the withdrawal amount.' : undefined;
  const disabled = !tax && (!form.amount || !form.card);
  const withdraw = () => {
    if (!tax) return onWithdraw();
    setSubmitted(true);
    if (!amount || tooMuch) return reveal(amountRef.current);
    if (!form.card.trim()) return reveal(cardRef.current);
    onWithdraw();
  };
  return (
    <Form>
      <SectionHeader
        title={`Available to withdraw: ${money(available, currency)}`}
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
        currency={currency}
        inputMode="decimal"
        value={form.amount}
        ref={amountRef}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
        status={amountError ? 'error' : undefined}
        message={amountError}
      />
      {tax && amount > 0 && !tooMuch && <TaxSummary amount={amount} balance={tax.balance} detailsOpen={tax.detailsOpen} />}
      <Input
        ref={cardRef}
        label="Card number"
        placeholder="Enter card number"
        inputMode="numeric"
        value={form.card}
        onChange={(e) => setForm({ ...form, card: e.target.value })}
        status={noCard ? 'error' : undefined}
        message={noCard ? 'Enter your card number.' : undefined}
      />
      {warning && (
        <InlineAlert
          variant="warning"
          title="Please note"
          description="Withdrawals at GGBET usually take up to 1 hour. Withdrawals to MonoBank and PUMB cards may take up to 5 business days. UKRSIBBANK withdrawals are not credited by the bank."
          onClose={() => setWarning(false)}
          closeLabel="Close"
        />
      )}
      {/* На телефоні (застосунок і mobile-адаптив) — ActionGroup на всю ширину, зафіксований над Tab bar; на desktop — кнопка в рядку. */}
      <StickyActions sticky={<ActionGroup align="vertical-centred" primary={{ label: 'Withdraw', onClick: withdraw, disabled }} />}>
        <Row>
          <Button variant="primary" size="xl" disabled={disabled} onClick={withdraw}>
            Withdraw
          </Button>
        </Row>
      </StickyActions>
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

/** Текст вікна й бонус — стовпчиком, між ними 16. */
const ProfileModalBody = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
`;

/**
 * Виведення з незаповненим профілем: вікно «Complete profile setup» одразу при вході й після «Withdraw» (логіка й тригери — як у продукті).
 * bonus — банер під текстом вікна (бонус за контакти, GGPROD-14123); onComplete — куди веде «Complete profile»;
 * badges, balance, onTab, currency — бейджі меню, баланс, вкладки й валюта форми виведення флоу задачі.
 */
export function ProfileIncompletePage({
  bonus,
  onComplete,
  badges,
  balance,
  onTab,
  currency,
}: {
  bonus?: ReactNode;
  onComplete: () => void;
  badges?: MenuBadges;
  balance?: string;
  onTab?: (tab: string) => void;
  currency?: string;
}) {
  const [open, setOpen] = useState(true);
  return (
    <CashboxPage tab="withdraw" badges={badges} balance={balance} onTab={onTab}>
      <WithdrawForm onWithdraw={() => setOpen(true)} currency={currency}>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Complete profile setup"
          closeLabel="Close"
          backLabel="Back"
          actions={<ActionGroup primary={{ label: 'Complete profile', onClick: onComplete }} />}
        >
          <ProfileModalBody>
            To proceed, please verify your email address and complete all fields in the ‘Personal Info’ section.
            {bonus}
          </ProfileModalBody>
        </Modal>
      </WithdrawForm>
    </CashboxPage>
  );
}

/** Крок: профіль не заповнено — вікно одразу при вході у виведення; «Complete profile» веде в особисті дані. */
function ProfileIncompleteStep() {
  const { goFlow } = useFlow();
  return <ProfileIncompletePage onComplete={() => goFlow('personal-information')} />;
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
          closeLabel="Close" backLabel="Back"
          actions={
            <ActionGroup
              align="horizontal-centred"
              primary={{ label: 'Cancel', onClick: () => go('deposit') }}
              secondary={{ label: 'Continue withdrawal', onClick: () => go('withdraw-form') }}
            />
          }
        >
          <span>
            Please note: the withdrawal will be made in two transactions. A 23% tax will be charged on the winnings. Maximum tax amount: 1.65 UAH.
            <InfoSlot>
              <Tooltip closeLabel="Close" content="Personal income tax 18% and military levy 5% are withheld from winnings, as required by Ukrainian law.">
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

/**
 * Депозит: оболонка каси бібліотечна, поля — віджет партнера (знімок заповненої форми: картка, 100 UAH, власник).
 * onPay — «ОПЛАТИТИ»; badges — бейджі меню кабінету; balance — баланс у шапці й меню; currency — валюта форми;
 * bonus — банер обраного бонусу над віджетом (GGPROD-15016); children — модалка поверх (результат оплати).
 */
export function DepositPage({
  onPay,
  badges,
  balance,
  currency = 'UAH',
  onTab,
  bonus,
  children,
}: {
  onPay: () => void;
  badges?: MenuBadges;
  balance?: string;
  currency?: keyof typeof partnerDeposit;
  /** Інша реакція на вкладки каси (флоу задачі). */
  onTab?: (tab: string) => void;
  bonus?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <CashboxPage tab="deposit" badges={badges} balance={balance} onTab={onTab}>
      {bonus}
      <Partner role="region" aria-label="Deposit form by payment partner">
        <PartnerForm>
          <img src={partnerDeposit[currency]} alt={`Deposit form: card, 100 ${currency}, card details filled in`} />
          <PayHotspot type="button" aria-label={`Pay 100 ${currency}`} onClick={onPay} />
        </PartnerForm>
      </Partner>
      {children}
    </CashboxPage>
  );
}

/** Крок: депозит — «ОПЛАТИТИ» → екран успіху в касі: «Back to the game» — головна, «Transaction history» — історія. */
function DepositStep() {
  const { go, goFlow } = useFlow();
  const [paid, setPaid] = useState(false);
  if (paid) {
    return (
      <CashboxPage tab="deposit" balance="1 224.00 UAH">
        <DepositSuccess
          added="100.00 UAH"
          details="Visa · #2301661-5521"
          playLabel="Back to the game"
          onPlay={() => goFlow('home', 'authorized')}
          onHistory={() => go('transactions')}
        />
      </CashboxPage>
    );
  }
  return <DepositPage onPay={() => setPaid(true)} />;
}

/** Екран успіху депозиту (Каса v.2, крок «Успіх»): у тому ж чорному блоці, що й форма партнера, по центру, до 400 завширшки. */
const Success = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.size['24']};
  width: 100%;
  max-width: calc(${({ theme }) => theme.size['40']} * 10);
  margin: 0 auto;
  /* Поля 24 з боків: на mobile кнопки не впираються в краї чорного блока. */
  padding: calc(${({ theme }) => theme.size['40']} * 2) ${({ theme }) => theme.size['24']};
  text-align: center;
`;

/** Зелене коло 56 з галочкою. */
const SuccessIcon = styled.span`
  display: grid;
  place-items: center;
  width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['16']});
  height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['16']});
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.marker.feedback.success};
  color: ${({ theme }) => theme.content.usual['on-light']};

  svg {
    width: ${({ theme }) => theme.size['32']};
    height: ${({ theme }) => theme.size['32']};
  }
`;

const SuccessText = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};

  h2 {
    margin: 0;
    font: ${({ theme }) => theme.typography.headline.h2};
    color: ${({ theme }) => theme.content.usual.accent};
  }

  p {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const SuccessActions = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};
  width: 100%;

  button {
    width: 100%;
  }
`;

const SuccessNote = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/**
 * Успішний депозит (Каса v.2, «6 · Успіх»): галочка, «+сума added», метод і номер;
 * головна дія — назад (до гри чи на головну), друга — історія транзакцій; підпис, куди поверне гравця.
 */
export function DepositSuccess({
  added,
  details,
  playLabel,
  onPlay,
  onHistory,
}: {
  added: string;
  details: string;
  playLabel: string;
  onPlay: () => void;
  onHistory: () => void;
}) {
  return (
    <Partner>
    <Success role="status" aria-labelledby="deposit-success-title">
      <SuccessIcon aria-hidden>
        <CheckMarkIcon />
      </SuccessIcon>
      <SuccessText>
        <h2 id="deposit-success-title">+{added} added</h2>
        <p>Deposit successful · {details}</p>
      </SuccessText>
      <SuccessActions>
        <Button variant="primary" size="xl" onClick={onPlay}>
          {playLabel}
        </Button>
        <Button variant="secondary" size="xl" leadingIcon={<HistoryIcon />} onClick={onHistory}>
          Transaction history
        </Button>
      </SuccessActions>
      <SuccessNote>We’ll take you back to where you opened the cashbox</SuccessNote>
    </Success>
    </Partner>
  );
}

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  { id: 'withdraw', label: 'Умови виведення', note: 'Вхід у виведення — завжди спершу умови. Cancel — назад до депозиту; Continue withdrawal — форма.', Component: TermsStep },
  { id: 'withdraw-form', label: 'Виведення', note: '«Withdraw» активна, коли є сума й номер картки → тост і історія транзакцій.', Component: WithdrawFormStep },
  { id: 'transactions', label: 'Історія транзакцій', note: 'Рядки, що чекають дії гравця, підсвічені; під рядком — що зробити.', Component: TransactionsStep },
  { id: 'profile-incomplete', label: 'Виведення · профіль не заповнено', note: 'Вікно одразу при вході. «Complete profile» → флоу «Персональні дані».', Component: ProfileIncompleteStep },
  { id: 'deposit', label: 'Депозит', note: 'Поля депозиту — віджет партнера (аутсорс), показаний як є.', Component: DepositStep },
];
