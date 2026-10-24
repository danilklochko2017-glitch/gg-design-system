'use client';

import { ActionGroup, BonusBanner, Modal, useToast } from '@gg/ui';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { ConfirmPhoneScreen } from '../auth/Registration';
import { useFlow, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';

// GGPROD-14123: бонус за підтвердження контактів на BET (на UA фіча вже є на проді). Макета немає — екрани зібрані
// з бібліотеки за задачею. Умови на BET: підтвердити пошту й телефон (або один, якщо другий уже підтверджено) і зробити депозит.
// Частина 1 — банер бонусу на екрані підтвердження телефону після реєстрації; «Details» — модалка з умовами; після коду — тост успіху.
// Флоу задачі (група «Задачі»): кроки згруповані за екранами продукту через section.

/** Бонус гравця: сума приходить з бекенду, валюта — валюта акаунта. */
interface Bonus {
  amount: number;
  currency: string;
}

/** Число у форматі шапки: 1 124.00. */
const amountText = ({ amount }: Bonus) => amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Сума у форматі шапки: 1 124.00 EUR. */
const money = (bonus: Bonus) => `${amountText(bonus)} ${bonus.currency}`;

const BONUS: Bonus = { amount: 5, currency: 'EUR' };

/** Сума в сірому тексті модалки — білим, валюта лишається сірою. */
const Accent = styled.span`
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Conditions = styled.ul`
  margin: ${({ theme }) => theme.size['8']} 0;
  padding-left: ${({ theme }) => theme.size['20']};
`;

/** Модалка з умовами бонусу (у задачі — «тултіп»): що треба зробити, щоб отримати бонус. Одна кнопка — Primary. */
function BonusDetailsModal({ bonus, open, onClose }: { bonus: Bonus; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Bonus for confirming contacts" closeLabel="Close" backLabel="Back" actions={<ActionGroup primary={{ label: 'Close', onClick: onClose }} />}>
      Get <Accent>{amountText(bonus)}</Accent> {bonus.currency} to your bonus balance. To claim it:
      <Conditions>
        <li>confirm your phone number;</li>
        <li>confirm your email;</li>
        <li>make a deposit.</li>
      </Conditions>
      If one of your contacts is already confirmed, you only need to confirm the other one. The bonus is credited as soon as all conditions are met.
    </Modal>
  );
}

/** Банер бонусу: «Details» в описі відкриває модалку з умовами. */
function ContactBonusBanner({ bonus }: { bonus: Bonus }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <BonusBanner
        role="note"
        aria-label="Bonus for confirming contacts"
        title={`Get ${money(bonus)} bonus`}
        description="Confirm your phone number and email, then make a deposit to claim it."
        action={{ label: 'Details', opensDialog: true, onClick: () => setOpen(true) }}
      />
      <BonusDetailsModal bonus={bonus} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** Крок: підтвердження телефону після реєстрації з банером бонусу. ✕ — головна без тосту; «Change phone number» — у форму реєстрації. */
function ConfirmPhoneStep() {
  const { goFlow } = useFlow();
  return (
    <ConfirmPhoneScreen
      bonus={<ContactBonusBanner bonus={BONUS} />}
      onChangeNumber={() => goFlow('registration', 'sign-up')}
      onClose={() => goFlow('home', 'authorized')}
    />
  );
}

/** Крок: код підтверджено — головна з тостом успіху. Той самий id — повторний показ (StrictMode, «Назад») оновлює тост, а не множить. */
function HomeStep() {
  const toast = useToast();
  useEffect(() => {
    toast.show({ id: 'phone-confirmed', variant: 'success', title: 'Phone number confirmed' });
  }, [toast]);
  return <HomePage />;
}

const REGISTRATION = 'Реєстрація · підтвердження телефону';

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'confirm-phone',
    section: REGISTRATION,
    label: 'Банер бонусу',
    note: `Після реєстрації телефоном. Банер бонусу: сума з бекенду, валюта — акаунта (тут 5.00 EUR). «Details» в описі — модалка з умовами.
Код 000000 — помилка, будь-які інші 6 цифр — головна з тостом. ✕ — головна без тосту. Тексти банера й модалки — чернетка, на вичитку.`,
    Component: ConfirmPhoneStep,
  },
  { id: 'home', section: 'Головна', label: 'Після підтвердження', note: 'Код підтверджено — авторизована головна й тост «Phone number confirmed».', Component: HomeStep },
];
