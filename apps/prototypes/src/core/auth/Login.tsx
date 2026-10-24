'use client';

import { ActionGroup, Button, CalloutMini, CodeInput, EmailOrPhoneInput, Modal, useToast, type EmailOrPhoneMode } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { CabinetTitle } from '../cabinet/parts';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';
import { CabinetChrome, phoneCodes } from '../shared';
import {
  AuthPage,
  CodeScreen,
  formatPhone,
  H1,
  WideButton,
  Muted,
  PasswordField,
  passwordRules,
  passwordValid,
  ResendCode,
  SocialLogin,
  Stack,
  TextLink,
  WRONG_CODE,
} from './parts';

// Figma «Реєстрація — Логін» → With 2FA (6996:33686): вхід → 2FA → головна, як після реєстрації.
// Відновлення пароля — як у продукті: пошта чи телефон → код з Viber / SMS → новий пароль → вхід із тостом.
// Старі компоненти замінено бібліотечними.

/** Тестовий невірний пароль: «Log in» з ним — помилка поля. */
const WRONG_PASSWORD = 'Wrong123';

/** Логін, введений у формі входу чи відновлення: потрібен екрану коду. */
interface Login {
  value: string;
  mode: EmailOrPhoneMode;
  country: string;
}
const EMPTY_LOGIN: Login = { value: '', mode: 'email', country: 'ua' };
const EXAMPLE_PHONE: Login = { value: '963280359', mode: 'phone', country: 'ua' };

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const loginValid = (l: Login) => (l.mode === 'phone' ? l.value.replace(/\D/g, '').length >= 9 : isEmail(l.value));

const Forgot = styled.div`
  display: flex;
  justify-content: flex-end;
`;

/** Поле «Email / Phone»: стає телефоном з першою цифрою. */
function LoginInput({ value, onChange, disabled }: { value: Login; onChange: (l: Login) => void; disabled?: boolean }) {
  return (
    <EmailOrPhoneInput
      label="Email / Phone"
      countries={phoneCodes}
      country={value.country}
      onCountryChange={(country) => onChange({ ...value, country })}
      countryLabel="Country code"
      emailPlaceholder="Enter email or phone number"
      value={value.value}
      onValueChange={(v, mode) => onChange({ ...value, value: v, mode })}
      disabled={disabled}
    />
  );
}

/**
 * Форма входу. «Log in» — пів секунди перевірки (поля й кнопка недоступні, спінер), потім 2FA.
 * Пароль Wrong123 — помилка поля; правка пароля її скидає.
 */
function LoginForm({ onSuccess }: { onSuccess?: () => void }) {
  const { go, goFlow } = useFlow();
  const [login, setLogin] = useFlowData<Login>('login', EMPTY_LOGIN);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);
  const submit = () => {
    setChecking(true);
    setTimeout(() => {
      setChecking(false);
      if (password === WRONG_PASSWORD) setError('Incorrect email, phone number or password');
      else onSuccess?.();
    }, 500);
  };
  return (
    <Stack $gap="32">
      <Stack $gap="16">
        <H1>Log in</H1>
        <Muted>
          New here?{' '}
          <TextLink
            href="#sign-up"
            onClick={(e) => {
              e.preventDefault();
              goFlow('registration');
            }}
          >
            Sign up
          </TextLink>
        </Muted>
      </Stack>
      <Stack $gap="16">
        <LoginInput value={login} onChange={setLogin} disabled={checking} />
        <Stack $gap="12">
          <PasswordField
            label="Password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setError(undefined);
            }}
            error={error}
            disabled={checking}
          />
          <Forgot>
            <Button variant="tertiary" size="md" disabled={checking} onClick={() => go('recovery')}>
              Forgot password?
            </Button>
          </Forgot>
        </Stack>
      </Stack>
      <Stack $gap="16">
        <WideButton variant="primary" size="xl" disabled={!login.value || !password || Boolean(error)} loading={checking} onClick={submit}>
          Log in
        </WideButton>
        <SocialLogin />
      </Stack>
    </Stack>
  );
}

function LoginStep() {
  const { go } = useFlow();
  return (
    <AuthPage>
      <LoginForm onSuccess={() => go('two-factor')} />
    </AuthPage>
  );
}

/** Крок: 2FA після входу — код з SMS, таймер, повторне надсилання. 000000 — невірний код, інші 6 цифр — головна. */
function TwoFactorStep() {
  const { go } = useFlow();
  const toast = useToast();
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <AuthPage>
      <LoginForm />
      <Modal
        open
        onClose={() => go('login')}
        title="Two-factor authentication"
        closeLabel="Close" backLabel="Back"
        actions={
          <ActionGroup
            primary={{ label: 'Confirm', disabled: code.length < 6, onClick: () => (code === WRONG_CODE ? setWrong(true) : go('home')) }}
            secondary={{ label: 'Change method', onClick: () => toast.show({ variant: 'info', title: 'Code sent to your email instead' }) }}
          />
        }
      >
        <Stack $gap="16">
          <Muted>
            We sent a verification code by SMS to <strong>+38 099 *** ** 05</strong>.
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
          <CalloutMini variant="info">
            Having trouble? Contact our <TextLink href="#support">support team</TextLink>.
          </CalloutMini>
        </Stack>
      </Modal>
    </AuthPage>
  );
}

/** Крок: після входу чи зміни пароля — головна, як після реєстрації. */
function HomeStep() {
  return <HomePage />;
}

/** Крок: відновлення пароля — пошта чи телефон, на який прийде код. */
function RecoveryStep() {
  const { go } = useFlow();
  const [login, setLogin] = useFlowData<Login>('login', EMPTY_LOGIN);
  return (
    <AuthPage onClose={() => go('login')}>
      <Stack $gap="32">
        <Stack $gap="16">
          <H1>Password recovery</H1>
          <Muted>Enter the email or phone number linked to your account. We’ll send you a verification code.</Muted>
        </Stack>
        <LoginInput value={login} onChange={setLogin} />
        <Stack $gap="16">
          <WideButton variant="primary" size="xl" disabled={!loginValid(login)} onClick={() => go('recovery-code')}>
            Next
          </WideButton>
          <WideButton variant="tertiary" size="xl" onClick={() => go('login')}>
            Back to log in
          </WideButton>
        </Stack>
      </Stack>
    </AuthPage>
  );
}

/** Крок: код для відновлення. 000000 — невірний код, інші 6 цифр — новий пароль. */
function RecoveryCodeStep() {
  const { go } = useFlow();
  const [login] = useFlowData<Login>('login', EXAMPLE_PHONE);
  const l = loginValid(login) ? login : EXAMPLE_PHONE;
  const dial = phoneCodes.find((c) => c.value === l.country)?.hint ?? '';
  return (
    <AuthPage art="/core/auth/lock.png" caption={null} onClose={() => go('login')}>
      <CodeScreen title="Password recovery" onSuccess={() => go('new-password')}>
        {l.mode === 'phone' ? (
          <Muted>
            A message with a verification code has been sent to your number{' '}
            <strong>
              {dial} {formatPhone(l.value)}
            </strong>{' '}
            via Viber or SMS.
          </Muted>
        ) : (
          <Muted>
            A verification code has been sent to <strong>{l.value}</strong>.
          </Muted>
        )}
      </CodeScreen>
    </AuthPage>
  );
}

/**
 * Крок: новий пароль. Правила — як у реєстрації (усі виконано — галочка); підтвердження має збігатися.
 * «Change» — тост про успішну зміну й форма входу.
 */
function NewPasswordStep() {
  const { go } = useFlow();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [confirmTouched, setConfirmTouched] = useState(false);
  const valid = passwordValid(password);
  const match = confirm === password;
  // Розбіжність показуємо, коли підтвердження вже не може збігтися (не початок пароля) або поле покинули.
  const mismatch = Boolean(confirm) && !match && (confirmTouched || !password.startsWith(confirm));
  return (
    <AuthPage art={null} onClose={() => go('login')}>
      <Stack $gap="32">
        <Stack $gap="16">
          <H1>Add your credentials</H1>
          <Muted>Please enter a new password:</Muted>
        </Stack>
        <Stack $gap="16">
          <PasswordField
            label="New password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            rules={passwordRules(password)}
            success={valid}
            autoComplete="new-password"
          />
          <PasswordField
            label="Confirm new password"
            placeholder="Repeat new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => setConfirmTouched(true)}
            error={mismatch ? 'Passwords do not match' : undefined}
            success={valid && Boolean(confirm) && match}
            autoComplete="new-password"
          />
        </Stack>
        <WideButton
          variant="primary"
          size="xl"
          disabled={!valid || !match}
          onClick={() => {
            toast.show({ variant: 'success', title: 'Password successfully changed' });
            go('home');
          }}
        >
          Change
        </WideButton>
      </Stack>
    </AuthPage>
  );
}

/** Каса за вікном «Please log in again». */
function CashboxBehind({ children }: { children?: ReactNode }) {
  return (
    <CabinetChrome current="cashbox">
      <CabinetTitle title="Cashbox" />
      {children}
    </CabinetChrome>
  );
}

/** Крок: «Withdraw» у касі — сесія ненадійна, треба увійти заново. Cancel — виведення скасовано, гравець проінформований. */
function ReloginStep() {
  const { go } = useFlow();
  const toast = useToast();
  const [open, setOpen] = useState(true);
  return (
    <CashboxBehind>
      <div>
        <Button variant="primary" size="xl" onClick={() => setOpen(true)}>
          Withdraw
        </Button>
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Please log in again"
        closeLabel="Close" backLabel="Back"
        actions={
          <ActionGroup
            primary={{ label: 'Log in again', onClick: () => go('login') }}
            secondary={{
              label: 'Cancel',
              onClick: () => {
                setOpen(false);
                toast.show({ variant: 'info', title: 'Withdrawal cancelled. Your funds are safe.' });
              },
            }}
          />
        }
      >
        This keeps your funds safe. After logging in again, you’ll be taken to the withdrawal page.
      </Modal>
    </CashboxBehind>
  );
}

const PASSWORD_STATES = 'Поле пароля: правила у фокусі, Caps Lock — warning «Caps Lock is on», помилка — error, під час перевірки — disabled.';

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'login',
    label: 'Вхід',
    note: `Поле стає телефоном з першою цифрою. Пароль ${WRONG_PASSWORD} — помилка «Incorrect email, phone number or password», будь-який інший → 2FA.\n${PASSWORD_STATES}\n«Forgot password?» → відновлення.`,
    Component: LoginStep,
  },
  { id: 'two-factor', label: 'Двофакторна автентифікація', note: 'Код 000000 — помилка, будь-які інші 6 цифр → головна.', Component: TwoFactorStep },
  { id: 'home', label: 'Головна', note: 'Після 2FA чи зміни пароля — головна для авторизованого гравця.', Component: HomeStep },
  { id: 'recovery', label: 'Відновлення пароля', note: 'Пошта чи телефон — «Next» активна, коли значення коректне.', Component: RecoveryStep },
  { id: 'recovery-code', label: 'Код відновлення', note: 'Код 000000 — помилка, інші 6 цифр → новий пароль. Таймер 30 с; на 00:00 стає доступною «Resend code».', Component: RecoveryCodeStep },
  {
    id: 'new-password',
    label: 'Новий пароль',
    note: 'Правила як у реєстрації → галочка. Підтвердження не збігається — «Passwords do not match». «Change» → тост і головна.',
    Component: NewPasswordStep,
  },
  { id: 're-login', label: 'Повторний вхід перед виведенням', note: '«Withdraw» у касі: сесія ненадійна. «Log in again» → вхід, Cancel — тост.', Component: ReloginStep },
];
