'use client';

import { ActionGroup, BonusBanner, CodeInput, CustomBadge, Modal, useToast, type BonusBannerButton, type InputAction } from '@gg/ui';
import { useEffect, useState } from 'react';
import { Muted, ResendCode, Stack, WRONG_CODE } from '../auth/parts';
import { ConfirmPhoneScreen } from '../auth/Registration';
import { PersonalInformation } from '../cabinet/PersonalInformation';
import { useFlow, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';

// GGPROD-14123: бонус за підтвердження контактів на BET (на UA фіча вже є на проді). Макета немає — екрани зібрані
// з бібліотеки за задачею. Умови на BET: підтвердити телефон і пошту (або один контакт, якщо другий уже підтверджено) і зробити депозит.
// Частина 1 — банер бонусу з «i» на екрані підтвердження телефону після реєстрації; після коду — головна з тостом успіху.
// Частини 2 і 3 — «Personal information»: у меню біля пункту — бонус (Badge/Custom bonus), угорі сторінки — банер бонусу й поля
// телефону та пошти з «Confirm» у кожному. У банері — умови бейджами (виконані — success з галочкою) і кнопка наступної умови:
// телефон → пошта → депозит, тож усе можна пройти з банера. Код — лише для цього контакту; після коду — тост, бейдж стає зеленим.
// Флоу задачі (група «Задачі»): кроки згруповані за екранами продукту через section.

/** Бонус гравця: сума приходить з бекенду, валюта — валюта акаунта. */
interface Bonus {
  amount: number;
  currency: string;
}

/** Сума у форматі шапки: 1 124.00 EUR. */
const money = ({ amount, currency }: Bonus) => `${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0${currency}`;

const BONUS: Bonus = { amount: 5, currency: 'EUR' };

type Contact = 'phone' | 'email';

/** Підтверджені контакти. */
type Confirmed = Partial<Record<Contact, boolean>>;

/** Деталі бонусу для «i» в банері: на desktop — підказка, на mobile — bottom sheet (Tooltip). */
const bonusInfo = (bonus: Bonus) => (
  <>
    <p>Get {money(bonus)} to your bonus balance. To claim it:</p>
    <ul>
      <li>confirm your phone number;</li>
      <li>confirm your email;</li>
      <li>make a deposit.</li>
    </ul>
    <p>If one of your contacts is already confirmed, you only need to confirm the other one.</p>
  </>
);

/** Умови бонусу бейджами по порядку виконання: виконана — «… confirmed», решта — назвою. Депозит у прототипі ще не зроблено. */
const conditions = ({ phone, email }: Confirmed) => [
  { label: phone ? 'Phone confirmed' : 'Phone', done: Boolean(phone) },
  { label: email ? 'Email confirmed' : 'Email', done: Boolean(email) },
  { label: 'Deposit', done: false },
];

/**
 * Банер бонусу за контакти: сума, «i» з деталями, умови бейджами й кнопка наступної умови праворуч
 * («Confirm phone» → «Confirm email» → «Deposit»).
 * steps={false} — без бейджів, умови повністю в описі: на екрані, де можна виконати лише одну умову (код для телефону після реєстрації).
 */
function ContactBonusBanner({ confirmed = {}, button, steps = true }: { confirmed?: Confirmed; button?: BonusBannerButton; steps?: boolean }) {
  return (
    <BonusBanner
      role="note"
      aria-label="Bonus for confirming contacts"
      title={`Get ${money(BONUS)} bonus`}
      description={steps ? 'Confirm your contacts and make a deposit to claim it.' : 'Confirm your phone number and email, then make a deposit to claim it.'}
      steps={steps ? conditions(confirmed) : undefined}
      stepsLabel="Bonus conditions"
      info={bonusInfo(BONUS)}
      infoTitle="Bonus details"
      closeLabel="Close"
      button={button}
    />
  );
}

/** Крок: підтвердження телефону після реєстрації з банером бонусу. ✕ — головна без тосту; «Change phone number» — у форму реєстрації. */
function ConfirmPhoneStep() {
  const { goFlow } = useFlow();
  return (
    <ConfirmPhoneScreen
      bonus={<ContactBonusBanner steps={false} />}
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

/** Бонус у меню біля «Personal information»: Badge/Custom bonus — подарунок і тло бонусу, сума у валюті гравця. */
const menuBonus = { verification: 'Verify info', personal: <CustomBadge variant="bonus">{money(BONUS)}</CustomBadge> };

const CODE = {
  phone: { title: 'Confirm phone number', sent: 'by Viber or SMS to', to: '+380 66 123 45 67', done: 'Phone number confirmed' },
  email: { title: 'Confirm email', sent: 'to', to: 'design@example.com', done: 'Email confirmed' },
} as const;

/** Код підтвердження одного контакту. 000000 — невірний код; інші 6 цифр — onDone. */
function ConfirmCodeModal({ contact, onClose, onDone }: { contact: Contact; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const c = CODE[contact];
  return (
    <Modal
      open
      onClose={onClose}
      title={c.title}
      closeLabel="Close"
      backLabel="Back"
      actions={<ActionGroup primary={{ label: 'Confirm', disabled: code.length < 6, onClick: () => (code === WRONG_CODE ? setWrong(true) : onDone()) }} />}
    >
      <Stack $gap="16">
        <Muted>
          We sent a verification code {c.sent} <strong>{c.to}</strong>.
        </Muted>
        <CodeInput
          aria-label="Verification code"
          value={code}
          onChange={(v) => {
            setCode(v);
            setWrong(false);
          }}
          status={wrong ? 'error' : undefined}
          message={wrong ? 'Incorrect code. Check the message and try again.' : undefined}
          autoFocus
        />
        <ResendCode onResend={() => toast.show({ variant: 'info', title: 'A new code has been sent' })} />
      </Stack>
    </Modal>
  );
}

/**
 * «Personal information» з бонусом за контакти: у меню — бонус біля пункту, угорі — банер і поля телефону та пошти.
 * Кнопка банера — наступна умова: «Confirm phone» → «Confirm email» → «Deposit» (каса). «Confirm» — і в кожному непідтвердженому полі.
 * Код — лише для цього контакту. Після коду — тост, бейдж умови зелений, під полем — підказка про зміну.
 * Обидва підтверджено — контакти на звичному місці внизу, на банері «Deposit».
 * initial — підтверджене раніше; open — модалка відкрита на коді для цього контакту.
 */
function BonusContactsPage({ initial = {}, open }: { initial?: Confirmed; open?: Contact }) {
  const { goFlow } = useFlow();
  const toast = useToast();
  const [confirmed, setConfirmed] = useState<Confirmed>(initial);
  const [modal, setModal] = useState<Contact | undefined>(open);
  const action = (c: Contact): InputAction | undefined => (confirmed[c] ? undefined : { label: 'Confirm', opensDialog: true, onClick: () => setModal(c) });
  const next: Contact | undefined = !confirmed.phone ? 'phone' : !confirmed.email ? 'email' : undefined;
  const button: BonusBannerButton = next
    ? { label: next === 'phone' ? 'Confirm phone' : 'Confirm email', opensDialog: true, onClick: () => setModal(next) }
    : { label: 'Deposit', onClick: () => goFlow('cashbox', 'deposit') };
  return (
    <PersonalInformation
      badges={menuBonus}
      contactsConfirmed={confirmed}
      contactActions={{ phone: action('phone'), email: action('email') }}
      bonusWithContacts={!(confirmed.phone && confirmed.email)}
      bonus={<ContactBonusBanner confirmed={confirmed} button={button} />}
    >
      {modal && (
        <ConfirmCodeModal
          key={modal}
          contact={modal}
          onClose={() => setModal(undefined)}
          onDone={() => {
            setModal(undefined);
            setConfirmed((s) => ({ ...s, [modal]: true }));
            toast.show({ variant: 'success', title: CODE[modal].done });
          }}
        />
      )}
    </PersonalInformation>
  );
}

const REGISTRATION = 'Реєстрація · підтвердження телефону';
const PERSONAL = 'Персональні дані';

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'confirm-phone',
    section: REGISTRATION,
    label: 'Банер бонусу',
    note: `Після реєстрації телефоном. Банер бонусу: сума з бекенду, валюта — акаунта (тут 5.00 EUR); «i» за заголовком — умови в підказці (на mobile — bottom sheet); без бейджів умов — тут можна підтвердити лише телефон, умови — в описі. Код 000000 — помилка, будь-які інші 6 цифр — головна з тостом. ✕ — головна без тосту. Тексти банера й підказки — чернетка, на вичитку.`,
    Component: ConfirmPhoneStep,
  },
  { id: 'home', section: REGISTRATION, label: 'Після підтвердження', note: 'Код підтверджено — авторизована головна й тост «Phone number confirmed».', Component: HomeStep },
  {
    id: 'pi-bonus',
    section: PERSONAL,
    label: 'Бонус доступний',
    note: `У меню біля «Personal information» — Badge/Custom bonus із сумою (тут 5.00 EUR), доки бонус не отримано.
Угорі сторінки — банер з «i», умовами бейджами (Phone · Email · Deposit) і кнопкою «Confirm phone»; під ним поля телефону та пошти з «Confirm».
Кнопка банера чи поля → код лише для цього контакту. Код 000000 — помилка, інші 6 цифр — тост, бейдж зелений, кнопка банера — наступна умова.`,
    Component: () => <BonusContactsPage />,
  },
  { id: 'pi-phone-code', section: PERSONAL, label: 'Код для телефону', note: 'Код із Viber чи SMS. Після коду — тост «Phone number confirmed», бейдж Phone зелений, на банері «Confirm email».', Component: () => <BonusContactsPage open="phone" /> },
  {
    id: 'pi-email',
    section: PERSONAL,
    label: 'Телефон підтверджено',
    note: 'Телефон підтверджено (раніше чи щойно): бейдж «Phone confirmed» зелений, на банері «Confirm email»; під телефоном — підказка про зміну, «Confirm» лише біля пошти.',
    Component: () => <BonusContactsPage initial={{ phone: true }} />,
  },
  { id: 'pi-email-code', section: PERSONAL, label: 'Код для пошти', note: 'Код із листа. Після коду — тост «Email confirmed», обидва контакти підтверджено, на банері «Deposit».', Component: () => <BonusContactsPage initial={{ phone: true }} open="email" /> },
  {
    id: 'pi-contacts-done',
    section: PERSONAL,
    label: 'Контакти підтверджено',
    note: 'Бейджі Phone і Email зелені, на банері «Deposit» → каса. Банер угорі сам, контакти — на звичному місці внизу з підказками; бонус у меню лишається до депозиту.',
    Component: () => <BonusContactsPage initial={{ phone: true, email: true }} />,
  },
];
