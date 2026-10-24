'use client';

import { Button, Icons, Loader, RoundedButton, TableCell, TableStatusIcon, Tooltip, type TableCellTone, type TableColumn, type TableRowData } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';

/** Кнопка дії в підрядку: однакова ширина 200 для всіх дій (Figma sub-row 9111:28983). */
const ActionButton = styled(Button)`
  width: calc(${({ theme }) => theme.size['40']} * 5);
`;

/** Copy ID: копіює номер і на кілька секунд показує зелену галочку й «Copied» (RoundedButton state=success). */
function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <RoundedButton
      variant={copied ? 'success' : 'default'}
      leadingIcon={copied ? <SuccessIcon /> : <CopyIcon />}
      aria-live="polite"
      onClick={() => {
        void navigator.clipboard?.writeText(id).catch(() => {});
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }}
    >
      {copied ? 'Copied' : 'Copy ID'}
    </RoundedButton>
  );
}

/** Рядок «іконка + текст» у підрядку транзакції; $accent — білий текст (стан «Canceling…»). */
const Inline = styled.span<{ $accent?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  color: ${({ theme, $accent }) => ($accent ? theme.content.usual.accent : 'inherit')};
`;

const { CashboxHoldIcon, CopyIcon, ErrorIcon, InfoIcon, SuccessIcon, TimerIcon, WithdrawalsProcessIcon } = Icons;

// Копія моку з packages/ui/src/storybook/mock/transactions.tsx — дані прототипу. Історія транзакцій з Figma «Депозит / Каса / S2P»: table row (9111:28982), sub-row (9111:28983), card row (9227:65115).
// transactionRow збирає рядок таблиці з типу, статусу й дії — для Controls, Matrix і сторінки каси.

export type TransactionType = 'deposit' | 'withdrawal';
/** Figma table row: success / warning (Pending credit) / neutral (New) / withdrawal hold / rejected. */
export type TransactionStatus = 'successful' | 'pending-credit' | 'new' | 'on-hold' | 'rejected';
/**
 * Figma sub-row: warning (термінова верифікація, primary + «i»), verify (secondary), rejected (Try again),
 * cancel witdrawal, cancel loading. auto — дія за статусом, none — без підрядка.
 */
export type TransactionAction = 'auto' | 'none' | 'verify-urgent' | 'verify' | 'try-again' | 'cancel' | 'canceling';

export interface TransactionOptions {
  id: string;
  type: TransactionType;
  status: TransactionStatus;
  action?: TransactionAction;
  /** Підсвітка рядка: auto — лише для статусу, що чекає дії гравця (Pending credit). */
  highlight?: 'auto' | 'on' | 'off';
  method?: string;
  amount?: string;
  currency?: string;
  date?: string;
  time?: string;
  /** Коротка дата для картки (mobile): «Apr 22 / 12:28». */
  shortDate?: string;
  /** Кнопка Copy ID. */
  copyId?: boolean;
  /** Кнопка «i» з поясненням біля тексту підрядка. */
  info?: boolean;
}

const STATUS: Record<TransactionStatus, { label: string; tone?: TableCellTone; icon: ReactNode; iconTone: 'success' | 'warning' | 'error' | 'neutral' }> = {
  successful: { label: 'Successful', tone: 'success', icon: <SuccessIcon />, iconTone: 'success' },
  'pending-credit': { label: 'Pending credit', tone: 'warning', icon: <CashboxHoldIcon />, iconTone: 'warning' },
  new: { label: 'New', icon: <TimerIcon />, iconTone: 'neutral' },
  'on-hold': { label: 'New', icon: <WithdrawalsProcessIcon />, iconTone: 'warning' },
  rejected: { label: 'Rejected', tone: 'error', icon: <ErrorIcon />, iconTone: 'error' },
};

/** Дія за статусом, як у Figma: що гравець може зробити з транзакцією в цьому стані. */
const AUTO_ACTION: Record<TransactionStatus, Exclude<TransactionAction, 'auto'>> = {
  successful: 'none',
  'pending-credit': 'verify-urgent',
  new: 'cancel',
  'on-hold': 'verify',
  rejected: 'try-again',
};

const CANCEL_NOTE = 'You can cancel your withdrawal request before it is processed and return the funds to your game balance.';

const ACTION: Record<Exclude<TransactionAction, 'auto' | 'none'>, { note: string; action: ReactNode }> = {
  'verify-urgent': {
    note: 'For funds to be credited to your game balance, please verify your payment method within 2 days.',
    action: (
      <ActionButton variant="primary" size="md">
        Verify payment method
      </ActionButton>
    ),
  },
  verify: {
    note: 'Verify your payment method, or your request will be canceled automatically.',
    action: (
      <ActionButton variant="secondary" size="md">
        Verify payment method
      </ActionButton>
    ),
  },
  'try-again': {
    note: 'Your deposit was not credited. Please try again to add funds to your game balance.',
    action: (
      <ActionButton variant="finance" size="md">
        Try again
      </ActionButton>
    ),
  },
  cancel: {
    note: CANCEL_NOTE,
    action: (
      <ActionButton variant="secondary" size="md">
        Cancel withdrawal
      </ActionButton>
    ),
  },
  canceling: {
    note: CANCEL_NOTE,
    action: (
      <Inline $accent role="status">
        <Loader size="20" />
        Canceling...
      </Inline>
    ),
  },
};

export const statusLabels: Record<TransactionStatus, string> = {
  successful: 'Successful',
  'pending-credit': 'Pending credit',
  new: 'New',
  'on-hold': 'On hold (New)',
  rejected: 'Rejected',
};

export const transactionColumns: TableColumn[] = [
  { key: 'status', srHeader: 'Status', header: 'Status', width: '64px' },
  { key: 'date', header: 'Date', width: '120px', mobile: 'top' },
  { key: 'type', header: 'Transaction type' },
  { key: 'details', header: 'Details', align: 'end', width: '280px' },
  { key: 'copy', srHeader: 'Transaction ID', align: 'end', width: '128px', mobile: 'top-end' },
];

/** Підрядок для дії: пояснення (з «i» для verify-urgent) і кнопка чи стан «Canceling…». none — без підрядка. */
export function transactionSubRow(action: Exclude<TransactionAction, 'auto'>, info = true): { note?: ReactNode; action?: ReactNode } {
  if (action === 'none') return {};
  const sub = ACTION[action];
  return {
    note: (
      <Inline>
        {sub.note}
        {info && action === 'verify-urgent' && (
          <Tooltip closeLabel="Close" content="Verification confirms that the payment method belongs to you. It is required by law.">
            <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label="Why verify?" />
          </Tooltip>
        )}
      </Inline>
    ),
    action: sub.action,
  };
}

/** Дія за статусом, якщо action = auto. */
export const resolveAction = (status: TransactionStatus, action: TransactionAction = 'auto') => (action === 'auto' ? AUTO_ACTION[status] : action);

/** Рядок історії транзакцій з типу, статусу й дії. */
export function transactionRow({
  id,
  type,
  status,
  action = 'auto',
  highlight = 'auto',
  method = 'Bank Cards',
  amount = '324.00',
  currency = 'UAH',
  date = '22.04.2025',
  time = '12:28:58',
  shortDate = 'Apr 22 / 12:28',
  copyId = true,
  info = true,
}: TransactionOptions): TableRowData {
  const s = STATUS[status];
  const lit = highlight === 'on' || (highlight === 'auto' && status === 'pending-credit');
  return {
    id,
    tone: lit ? 'warning' : undefined,
    cells: {
      status: <TableStatusIcon tone={s.iconTone} icon={s.icon} label={s.label} />,
      date: <TableCell primary={date} secondary={time} />,
      type: <TableCell primary={type === 'deposit' ? 'Deposit' : 'Withdrawal'} secondary={method} />,
      details: <TableCell primary={`${amount} ${currency}`} secondary={s.label} tone={s.tone} />,
      copy: copyId ? <CopyId id={`TX-${id}`} /> : null,
    },
    mobileCells: { date: shortDate },
    ...transactionSubRow(resolveAction(status, action), info),
  };
}

/** Усі комбінації з Figma: тип × статус × дія. */
export const designedTransactions: (Omit<TransactionOptions, 'id'> & { title: string })[] = [
  { title: 'Deposit · Pending credit', type: 'deposit', status: 'pending-credit' },
  { title: 'Withdrawal · On hold', type: 'withdrawal', status: 'on-hold' },
  { title: 'Deposit · Successful', type: 'deposit', status: 'successful' },
  { title: 'Deposit · Rejected', type: 'deposit', status: 'rejected' },
  { title: 'Withdrawal · New', type: 'withdrawal', status: 'new' },
  { title: 'Withdrawal · New · canceling', type: 'withdrawal', status: 'new', action: 'canceling' },
  { title: 'Withdrawal · Successful', type: 'withdrawal', status: 'successful' },
];

export const transactionRows: TableRowData[] = designedTransactions.map((o, i) => transactionRow({ ...o, id: String(i + 1) }));
