'use client';

import { AuthLayout, Button, CodeInput, CountrySelect } from '@gg/ui';
import { useState } from 'react';
import { languages } from '../shared';
import { H1, Muted, ResendCode, Stack, TextLink, promo, promoCaption } from './parts';

// Figma «Реєстрація — Логін» → OTP (3527:48720): завершення реєстрації за телефоном. Поле коду — бібліотечний CodeInput замість старих клітинок.

function PhoneConfirmation({ error }: { error?: boolean }) {
  const [code, setCode] = useState(error ? '1234' : '');
  return (
    <AuthLayout
      art={<img src={promo} alt="" />}
      artCaption={promoCaption}
      aside={<CountrySelect options={languages} defaultValue="en" aria-label="Language" size="md" align="end" />}
      onClose={() => {}}
      closeLabel="Close"
      logoLabel="GGBET home"
    >
      <Stack $gap="32">
        <Stack $gap="16">
          <H1>Finish registration</H1>
          <Muted>We sent a verification code to +380 66 123 45 67 via Viber or SMS.</Muted>
          <Muted>
            Wrong number? <TextLink href="#change-phone">Change phone number</TextLink>
          </Muted>
        </Stack>
        <Stack $gap="24">
          <CodeInput
            length={4}
            aria-label="Verification code"
            value={code}
            onChange={setCode}
            status={error ? 'error' : undefined}
            message={error ? 'Incorrect code. Check the message and try again.' : undefined}
            autoFocus
          />
          <ResendCode variant="outline" full />
          <Button variant="primary" size="xl" disabled={code.length < 4} style={{ width: '100%' }}>
            Next
          </Button>
        </Stack>
      </Stack>
    </AuthLayout>
  );
}



function DefaultState() {
  return <PhoneConfirmation />;
}


/** Невірний код. */
function WrongCodeState() {
  return <PhoneConfirmation error />;
}


/** Стани екрана для перемикача в прототипі. */
export const states = [
  { id: 'default', label: 'Default', note: '', Component: DefaultState },
  { id: 'wrong-code', label: 'Wrong Code', note: 'Невірний код.', Component: WrongCodeState },
];
