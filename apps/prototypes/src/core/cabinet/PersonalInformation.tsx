'use client';

import { ActionGroup, Button, CalloutMini, Icons, Input, Modal, PhoneInput, RadioCard, Select, useToast, type InputAction } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { PasswordField, passwordRules, passwordValid, Stack } from '../auth/parts';
import { StickyActions } from '../actions';
import { useFlow } from '../flow';
import type { FlowStep } from '../flow';
import { CabinetChrome, phoneCodes, type MenuBadges } from '../shared';
import { Block, CabinetTitle, Caption, Fields, Label, Panel, Row } from './parts';

// Figma «Кабінет — Персональні дані» → core/personal-info (10181:47624). Поля, вибори й кнопки — бібліотечні.

const social = {
  google: '/core/social/google.svg',
  steam: '/core/social/steam.svg',
  x: '/core/social/x.svg',
};

const days = Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: String(i + 1).padStart(2, '0') }));
const months = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: String(i + 1).padStart(2, '0') }));
const years = Array.from({ length: 80 }, (_, i) => ({ value: String(2008 - i), label: String(2008 - i) }));
const countries = [
  { value: 'ua', label: 'Ukraine' },
  { value: 'pl', label: 'Poland' },
];
const statuses = [
  { value: 'employed', label: 'Employed' },
  { value: 'self', label: 'Self-employed' },
  { value: 'student', label: 'Student' },
  { value: 'other', label: 'Other' },
];

/** Тестовий невірний старий пароль. */
const WRONG_PASSWORD = 'Wrong123';

/**
 * Зміна пароля: старий, новий (правила як у реєстрації → галочка) і підтвердження. «Change» активна, коли все заповнено
 * за правилами; старий Wrong123 — помилка поля, новий такий самий, як старий, — помилка. Успіх — тост і модалка закривається.
 */
function ChangePasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [currentError, setCurrentError] = useState<string>();
  const [checking, setChecking] = useState(false);
  const valid = passwordValid(next);
  const same = Boolean(next) && next === current;
  const match = confirm === next;
  const mismatch = Boolean(confirm) && !match && (confirmTouched || !next.startsWith(confirm));
  const ready = Boolean(current) && valid && !same && match && !currentError;
  const submit = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (current === WRONG_PASSWORD) return setCurrentError('Incorrect password');
      toast.show({ variant: 'success', title: 'Password successfully changed' });
      onClose();
    }, 500);
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Please enter a new password"
      closeLabel="Close" backLabel="Back"
      actions={<ActionGroup primary={{ label: 'Change', disabled: !ready, loading: checking, onClick: submit }} />}
    >
      <Stack $gap="16">
        <PasswordField
          label="Old password"
          placeholder="Enter old password"
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            setCurrentError(undefined);
          }}
          error={currentError}
          disabled={checking}
          autoComplete="current-password"
        />
        <PasswordField
          label="New password"
          placeholder="Enter new password"
          value={next}
          onChange={(e) => setNext(e.target.value)}
          rules={passwordRules(next)}
          error={same ? 'The new password must be different from the old one' : undefined}
          success={valid && !same}
          disabled={checking}
          autoComplete="new-password"
        />
        <PasswordField
          label="Confirm new password"
          placeholder="Repeat new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onBlur={() => setConfirmTouched(true)}
          error={mismatch ? 'Passwords do not match' : undefined}
          success={valid && !same && Boolean(confirm) && match}
          disabled={checking}
          autoComplete="new-password"
        />
      </Stack>
    </Modal>
  );
}

/**
/**
 * Галочка підтвердженого контакту — як у Input status=success (CheckMarkIcon 20, content/marker/feedback/success).
 * Не через status: у success підказка під полем стає зеленою, а підказка про зміну контакту має лишитись сірою.
 */
const ConfirmedMark = styled(Icons.CheckMarkIcon)`
  flex: none;
  width: ${({ theme }) => theme.size['20']};
  height: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.marker.feedback.success};
`;

/** Примітка під полем контакту: 8 від поля — 4 gap поля й ще 4 зверху. */
const FieldNote = styled(CalloutMini)`
  margin-top: ${({ theme }) => theme.size['4']};
`;

/** Посилання в Callout mini — колір і вигляд тексту примітки, без підкреслення; підкреслення лише при наведенні. */
const NoteLink = styled.a`
  color: inherit;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/** Безпека в кабінеті — там вмикають 2FA. */
const SECURITY_HREF = '/core/security?step=default';

/** Примітка під підтвердженим контактом: 2FA цим методом уже доступна — Callout mini success із замком і посиланням у «Security». */
function TwoFaNote({ method }: { method: 'SMS' | 'email' }) {
  return (
    <FieldNote variant="success" icon={<Icons.LockIcon />}>
      2FA via {method} is now available. <NoteLink href={SECURITY_HREF}>Enable it</NoteLink> to protect your account.
    </FieldNote>
  );
}

/**
 * Сторінка Personal information. badges — бейджі меню кабінету (типово «Verify info» до верифікації);
 * contactActions — дія в полі телефону чи пошти («Confirm», флоу задачі GGPROD-14123); під заповненим заблокованим контактом — підказка про зміну;
 * bonus — банер бонусу за контакти: тоді він і контакти — першим блоком сторінки;
 * children — модалка іншого флоу поверх сторінки (Responsible gaming).
 */
export function PersonalInformation({
  verified,
  changePassword = false,
  badges,
  contactActions,
  bonus,
  restricted = false,
  emailEntry,
  email = 'design@example.com',
  onSave,
  balance,
  phoneNote,
  confirmed,
  phone = '66 123 45 67',
  phoneEntry,
  phoneCountry = 'ua',
  twoFa,
  children,
}: {
  verified?: boolean;
  changePassword?: boolean;
  badges?: MenuBadges;
  contactActions?: { phone?: InputAction; email?: InputAction };
  bonus?: ReactNode;
  /** Змінювати можна лише Display name і Social status, решту полів (і ID) заблоковано (флоу задачі GGPROD-14123). */
  restricted?: boolean;
  /** Пошти ще немає: поле порожнє й редаговане, без «Confirm» і підказки; «Save changes» її зберігає. */
  emailEntry?: { value: string; onChange: (value: string) => void; error?: string };
  /** Збережена пошта гравця (заблоковане поле); типово — design@example.com. */
  email?: string;
  /** Що робить «Save changes»; типово — тост «Changes saved». */
  onSave?: () => void;
  /** Баланс у шапці й меню кабінету (валюта флоу задачі). */
  balance?: string;
  /** Примітка під телефоном — Callout mini замість підказки про зміну: чому немає «Confirm» (країни, де телефон — лише після першого депозиту). */
  phoneNote?: string;
  /** Підтверджені контакти — зелена галочка в полі (флоу задачі GGPROD-14123). */
  confirmed?: { phone?: boolean; email?: boolean };
  /** Збережений номер (заблоковане поле); null — номера ще немає: порожнє заблоковане поле з плейсхолдером. */
  phone?: string | null;
  /** Номера ще немає, але його вже можна ввести: поле редаговане, без «Confirm»; «Save changes» його зберігає. */
  phoneEntry?: { value: string; onChange: (value: string) => void; error?: string };
  /** Країна телефону (код з phoneCodes): прапор, код і маска номера; типово — Україна. */
  phoneCountry?: string;
  /** 2FA ще не ввімкнено: під підтвердженим контактом — примітка, що 2FA цим методом доступна (флоу задачі GGPROD-14123). */
  twoFa?: boolean;
  children?: ReactNode;
}) {
  // Після верифікації ім'я, дата народження й стать заблоковані — змінює лише підтримка.
  const locked = verified || restricted;
  const toast = useToast();
  const { go } = useFlow();
  const base = verified ? 'verified' : 'default';
  const contacts = (
    <Fields>
      {phoneEntry ? (
        <PhoneInput
          // Різні key: після збереження поле монтується наново (кероване → заблоковане з defaultValue).
          key="phone-entry"
          label="Phone number"
          countries={phoneCodes}
          defaultCountry={phoneCountry}
          countryLabel="Country code"
          value={phoneEntry.value}
          onValueChange={(formatted) => phoneEntry.onChange(formatted)}
          status={phoneEntry.error ? 'error' : undefined}
          message={phoneEntry.error}
        />
      ) : (
        <PhoneInput
          key={phone ? 'phone-saved' : 'phone-empty'}
          label="Phone number"
          countries={phoneCodes}
          defaultCountry={phoneCountry}
          countryLabel="Country code"
          // Номера ще немає (реєстрація поштою) — порожнє заблоковане поле з плейсхолдером-маскою країни.
          defaultValue={phone ?? undefined}
          disabled
          // «Confirm» — Input action, як «Apply» у PromocodeInput; поле лишається заблокованим, кнопка — активна.
          action={contactActions?.phone}
          trailing={confirmed?.phone ? <ConfirmedMark aria-label="Confirmed" role="img" /> : undefined}
          // Заповнений контакт заблоковано — під ним підказка про зміну, і з «Confirm», і після підтвердження; phoneNote — Callout mini замість неї.
          helpText={!phoneNote && phone ? 'To change your phone number, please contact our Customer Support team.' : undefined}
          details={
            phoneNote ? <FieldNote variant="info">{phoneNote}</FieldNote> : twoFa && confirmed?.phone ? <TwoFaNote method="SMS" /> : undefined
          }
        />
      )}
      {emailEntry ? (
        <Input
          // Різні key: після збереження поле монтується наново (кероване → заблоковане з defaultValue).
          key="email-entry"
          label="E-mail"
          type="email"
          placeholder="Enter your email"
          autoComplete="email"
          value={emailEntry.value}
          onChange={(e) => emailEntry.onChange(e.target.value)}
          status={emailEntry.error ? 'error' : undefined}
          message={emailEntry.error}
        />
      ) : (
        <Input
          key="email-saved"
          label="E-mail"
          defaultValue={email}
          disabled
          action={contactActions?.email}
          trailing={confirmed?.email ? <ConfirmedMark aria-label="Confirmed" role="img" /> : undefined}
          helpText="To change your e-mail address, please contact our Customer Support team."
          details={twoFa && confirmed?.email ? <TwoFaNote method="email" /> : undefined}
        />
      )}
    </Fields>
  );
  return (
    <CabinetChrome current="personal" badges={badges ?? (verified ? {} : { verification: 'Verify info' })} balance={balance}>
      <CabinetTitle title="Personal information" />
      <Panel $split>
        {/* Бонус за контакти доступний (поки не виконано всі умови, з депозитом) — банер і контакти вгорі сторінки;
            бонус отримано — контакти на звичному місці внизу. */}
        {bonus && (
          <Block>
            {bonus}
            {contacts}
          </Block>
        )}
        <Block>
          <Fields>
            <Input label="ID" value="32432E32" readOnly copyable copyLabel="Copy ID" disabled={restricted} />
            <Input label="Display name" defaultValue="rar***" />
          </Fields>
        </Block>
        <Block>
          {/* Порядок у DOM — ім'я, прізвище, дата народження, стать: так поля йдуть стовпчиком на mobile.
              На desktop сітка заповнюється по колонках — ліворуч ім'я й прізвище, праворуч дата й стать. */}
          <Fields $byColumn>
            <Input label="First name" defaultValue="Michael" disabled={locked} />
            <Input label="Last name" defaultValue="Brown" disabled={locked} />
            <Fields $cols={3}>
              <Select label="Date of birth" aria-label="Day" options={days} defaultValue="15" disabled={locked} />
              <Select label={<span aria-hidden>&nbsp;</span>} aria-label="Month" options={months} defaultValue="1" disabled={locked} />
              <Select label={<span aria-hidden>&nbsp;</span>} aria-label="Year" options={years} defaultValue="1990" disabled={locked} />
            </Fields>
            <Stack $gap="4" role="radiogroup" aria-label="Sex">
              <Caption>Sex</Caption>
              <Fields>
                {/* size md (40) — висота як у полів поруч (Last name). */}
                <RadioCard size="md" name="sex" label="Female" disabled={locked} />
                <RadioCard size="md" name="sex" label="Male" defaultChecked disabled={locked} />
              </Fields>
            </Stack>
          </Fields>
        </Block>
        <Block>
          <Fields>
            <Select label="Country" options={countries} defaultValue="ua" disabled={restricted} />
            <Input label="City / Town" defaultValue="Kyiv" disabled={restricted} />
          </Fields>
          <Input label="Address" defaultValue="22 Khreshchatyk St" disabled={restricted} />
        </Block>
        <Block>
          <Select label="Social status" options={statuses} defaultValue="employed" />
        </Block>
        {!bonus && <Block>{contacts}</Block>}
        <Block $gap="8">
          <Label>Link your account to social networks:</Label>
          <Row>
            {(Object.keys(social) as (keyof typeof social)[]).map((key) => (
              <Button key={key} variant="secondary" size="md" icon={<img src={social[key]} alt="" />} aria-label={`Link ${key === 'x' ? 'X' : key}`} />
            ))}
          </Row>
        </Block>
        {/* Дії сторінки — Action group окремою плашкою: розділи Panel $split ідуть через зазор 2px, тому без власного divider.
            Ширина сама обирає розкладку: на desktop — праворуч рядком, на mobile — стовпчиком на всю ширину, зафіксовано над Tab bar. */}
        <StickyActions>
          <ActionGroup
            divider={false}
            primary={{ label: 'Save changes', onClick: onSave ?? (() => toast.show({ variant: 'success', title: 'Changes saved' })) }}
            secondary={{ label: 'Change password', onClick: () => go('change-password') }}
          />
        </StickyActions>
      </Panel>
      <ChangePasswordModal open={changePassword} onClose={() => go(base)} />
      {children}
    </CabinetChrome>
  );
}



/** До верифікації: дані можна редагувати, у меню — бейдж «Verify info». */
function DefaultState() {
  return <PersonalInformation />;
}


/** Після верифікації: ім'я, дата народження й стать заблоковані. */
function VerifiedState() {
  return <PersonalInformation verified />;
}


/** «Change password»: модалка зміни пароля. */
function ChangePasswordState() {
  return <PersonalInformation changePassword />;
}

/** Кроки флоу: стартові стани екрана, далі — взаємодія на самому екрані. */
export const steps: FlowStep[] = [
  { id: 'default', label: 'Типовий стан', note: 'До верифікації: дані можна редагувати, у меню — бейдж «Verify info».', Component: DefaultState },
  { id: 'verified', label: 'Після верифікації', note: 'Після верифікації: ім\'я, дата народження й стать заблоковані.', Component: VerifiedState },
  {
    id: 'change-password',
    label: 'Зміна пароля',
    note: `Старий пароль ${WRONG_PASSWORD} — «Incorrect password». Новий — правила як у реєстрації (цифра, латиниця, ≥ 6), не такий, як старий; підтвердження має збігатися. «Change» → тост і закриття.`,
    Component: ChangePasswordState,
  },
];
