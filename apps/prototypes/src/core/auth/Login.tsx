'use client';

import { ActionGroup, AuthLayout, Button, Callout, CalloutMini, CodeInput, CountrySelect, EmailOrPhoneInput, Modal, PasswordInput } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { languages, phoneCodes } from '../shared';
import { H1, Muted, ResendCode, SocialLogin, Stack, TextLink, promo, promoCaption } from './parts';

// Figma «Реєстрація — Логін» → With 2FA (6996:33686): повторний вхід перед виведенням, вхід за телефоном, 2FA. Старі компоненти замінено бібліотечними.

const Forgot = styled.div`
  display: flex;
  justify-content: flex-end;
`;

function LoginForm({ filled }: { filled?: boolean }) {
  // Пошта чи телефон: поле саме стає телефоном з першою цифрою.
  const [login, setLogin] = useState(filled ? '66 123 45 67' : '');
  const [password, setPassword] = useState(filled ? 'password123' : '');
  return (
    <Stack $gap="32">
      <Stack $gap="16">
        <H1>Log in</H1>
        <Muted>
          New here? <TextLink href="#sign-up">Sign up</TextLink>
        </Muted>
      </Stack>
      <Stack $gap="24">
        <Callout
          variant="warning"
          title="Log in with your phone number"
          description="This unlocks your funds and takes you back to the withdrawal request. Other login methods won’t open the withdrawal page."
        />
        <Stack $gap="16">
          <EmailOrPhoneInput label="Email / Phone" countries={phoneCodes} defaultCountry="ua" countryLabel="Country code" value={login} onValueChange={setLogin} />
          <Stack $gap="12">
            <PasswordInput label="Password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password" revealLabel="Show password" />
            <Forgot>
              <Button variant="tertiary" size="md">
                Forgot password?
              </Button>
            </Forgot>
          </Stack>
        </Stack>
      </Stack>
      <Stack $gap="16">
        <Button variant="primary" size="xl" disabled={!login || !password} style={{ width: '100%' }}>
          Log in
        </Button>
        <SocialLogin />
      </Stack>
    </Stack>
  );
}

const layout = (children: ReactNode) => (
  <AuthLayout
    art={<img src={promo} alt="" />}
      artCaption={promoCaption}
    aside={<CountrySelect options={languages} defaultValue="en" aria-label="Language" size="md" align="end" />}
    onClose={() => {}}
    closeLabel="Close"
    logoLabel="GGBET home"
  >
    {children}
  </AuthLayout>
);



/** Порожня форма: кнопка входу недоступна, доки немає телефону й пароля. */
function EmptyState() {
  return layout(<LoginForm />);
}


function FilledState() {
  return layout(<LoginForm filled />);
}


/**
 * Перед виведенням просимо увійти заново (сесія ненадійна). «Cancel» — усе скасовується, гравець проінформований.
 * Figma: Pop-up (6996:33687).
 */
function ReloginPopupState() {
    const [open, setOpen] = useState(true);
    return (
      <>
        <div style={{ padding: 24 }}>
          <Button variant="secondary" size="lg" onClick={() => setOpen(true)}>
            Withdraw
          </Button>
        </div>
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Please log in again"
          closeLabel="Close"
          actions={<ActionGroup primary={{ label: 'Log in again', onClick: () => setOpen(false) }} tertiary={{ label: 'Cancel', onClick: () => setOpen(false) }} />}
        >
          This keeps your funds safe. After logging in again, you’ll be taken to the withdrawal page.
        </Modal>
      </>
    );
  }


/**
 * 2FA після входу: код з SMS, таймер і повторне надсилання, підтримка; «Change method» — інший спосіб 2FA.
 * Figma: 2FA - empty / filled (6996:37112, 6996:37198).
 */
function TwoFactorState() {
    const [code, setCode] = useState('');
    const [open, setOpen] = useState(true);
    return layout(
      <>
        <LoginForm filled />
        <Modal
          open={open}
          onClose={() => setOpen(false)}
          title="Two-factor authentication"
          closeLabel="Close"
          actions={
            <ActionGroup
              primary={{ label: 'Confirm', disabled: code.length < 6, onClick: () => setOpen(false) }}
              tertiary={{ label: 'Change method', onClick: () => {} }}
            />
          }
        >
          <Stack $gap="16">
            <Muted>
              We sent a verification code by SMS to <strong>+38 099 *** ** 05</strong>.
            </Muted>
            <CodeInput aria-label="Verification code" value={code} onChange={setCode} autoFocus />
            <ResendCode />
            <CalloutMini variant="info">
              Having trouble? Contact our <TextLink href="#support">support team</TextLink>.
            </CalloutMini>
          </Stack>
        </Modal>
      </>,
    );
  }


/** Стани екрана для перемикача в прототипі. */
export const states = [
  { id: 'empty', label: 'Empty', note: 'Порожня форма: кнопка входу недоступна, доки немає телефону й пароля.', Component: EmptyState },
  { id: 'filled', label: 'Filled', note: '', Component: FilledState },
  { id: 're-login-popup', label: 'Re-login popup', note: 'Перед виведенням просимо увійти заново (сесія ненадійна). «Cancel» — усе скасовується, гравець проінформований. Figma: Pop-up (6996:33687).', Component: ReloginPopupState },
  { id: 'two-factor-authentication', label: 'Two-factor authentication', note: '2FA після входу: код з SMS, таймер і повторне надсилання, підтримка; «Change method» — інший спосіб 2FA. Figma: 2FA - empty / filled (6996:37112, 6996:37198).', Component: TwoFactorState },
];
