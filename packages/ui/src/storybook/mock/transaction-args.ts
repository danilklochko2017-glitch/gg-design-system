import { statusLabels, type TransactionAction, type TransactionOptions, type TransactionStatus, type TransactionType } from './transactions';

// Спільні Controls транзакції для історій частин таблиці (Row, Sub-row, Card row) і самої таблиці.

export type TransactionArgs = Required<Omit<TransactionOptions, 'id'>>;

export const transactionStatuses = Object.keys(statusLabels) as TransactionStatus[];
export const transactionActions: TransactionAction[] = ['auto', 'none', 'verify-urgent', 'verify', 'try-again', 'cancel', 'canceling'];

export const transactionDefaults: TransactionArgs = {
  type: 'deposit' as TransactionType,
  status: 'pending-credit',
  action: 'auto',
  highlight: 'auto',
  method: 'Bank Cards',
  amount: '324.00',
  currency: 'UAH',
  date: '22.04.2025',
  time: '12:28:58',
  shortDate: 'Apr 22 / 12:28',
  copyId: true,
  info: true,
};

const content = { category: 'Вміст' };
const tx = { category: 'Транзакція' };
const sub = { category: 'Підрядок' };

/** Тип і статус: статус задає іконку, колір і дію за замовчуванням. */
export const statusArgTypes = {
  type: { control: 'inline-radio', options: ['deposit', 'withdrawal'], description: 'Тип транзакції', table: tx },
  status: {
    control: 'select',
    options: transactionStatuses,
    labels: statusLabels,
    description: 'Figma table row: success / warning (Pending credit) / neutral (New) / withdrawal hold (On hold) / rejected',
    table: tx,
  },
  highlight: { control: 'inline-radio', options: ['auto', 'on', 'off'], description: 'Підсвітка; auto — лише Pending credit', table: tx },
} as const;

/** Підрядок: дія, «i». */
export const subRowArgTypes = {
  action: {
    control: 'select',
    options: transactionActions,
    description:
      'Figma sub-row. auto — за статусом (Pending credit → verify-urgent, On hold → verify, Rejected → try-again, New → cancel, Successful → none); canceling — спінер після скасування',
    table: sub,
  },
  info: { control: 'boolean', description: 'Кнопка «i» з поясненням (лише verify-urgent)', table: sub },
} as const;

/** Вміст комірок. */
export const contentArgTypes = {
  method: { control: 'text', description: 'Метод оплати', table: content },
  amount: { control: 'text', description: 'Сума', table: content },
  currency: { control: 'inline-radio', options: ['UAH', 'USD', 'EUR'], description: 'Валюта', table: content },
  date: { control: 'text', description: 'Дата (таблиця)', table: content },
  time: { control: 'text', description: 'Час (таблиця)', table: content },
  shortDate: { control: 'text', description: 'Коротка дата в шапці картки', table: content },
  copyId: { control: 'boolean', description: 'Кнопка Copy ID', table: content },
} as const;
