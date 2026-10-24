'use client';

import { Button, useCountdown } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';

// Спільні частини сторінок авторизації: заголовок форми, соцмережі, повторне надсилання коду.

export const promo = '/core/auth/promo.png';

const social = {
  google: '/core/social/google.svg',
  apple: '/core/social/apple.svg',
  steam: '/core/social/steam.svg',
  x: '/core/social/x.svg',
};

export const Stack = styled.div<{ $gap?: '8' | '12' | '16' | '24' | '32' }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $gap = '16' }) => theme.size[$gap]};
`;

export const H1 = styled.h1`
  margin: 0;
  font: ${({ theme }) => theme.typography.headline.h2};
`;

export const Muted = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

/** Посилання в тексті — брендовий колір, як у макетах. */
export const TextLink = styled.a`
  color: ${({ theme }) => theme.content.usual.brand};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};

  button {
    width: 100%;
  }

  img {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

const Divider = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-align: center;
`;

/** Вхід через соцмережі: Button secondary xl з логотипом (у макеті — старі social buttons). */
export function SocialLogin({ label = 'or log in with' }: { label?: string }) {
  return (
    <Stack $gap="16">
      <Divider>{label}</Divider>
      <Row>
        {(Object.keys(social) as (keyof typeof social)[]).map((key) => (
          <Button key={key} variant="secondary" size="xl" icon={<img src={social[key]} alt="" />} aria-label={`Log in with ${key === 'x' ? 'X' : key[0]!.toUpperCase() + key.slice(1)}`} />
        ))}
      </Row>
    </Stack>
  );
}

const Resend = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const two = (n: number) => String(n).padStart(2, '0');

/** Таймер до повторного надсилання і кнопка «Resend code» (доступна, коли час вийшов). */
export function ResendCode({ seconds = 59, variant = 'tertiary', full }: { seconds?: number; variant?: 'tertiary' | 'outline'; full?: boolean }) {
  const [end, setEnd] = useState(() => Date.now() + seconds * 1000);
  const { minutes, seconds: s, expired } = useCountdown(end);
  return (
    <Resend>
      <span aria-live="polite">{expired ? 'Didn’t get the code?' : `${two(minutes)}:${two(s)}`}</span>
      <Button variant={variant} size={full ? 'xl' : 'md'} disabled={!expired} onClick={() => setEnd(Date.now() + seconds * 1000)} style={full ? { width: '100%' } : undefined}>
        Resend code
      </Button>
    </Resend>
  );
}

/** Рядок «Питання? Підтримка» під кодом (2FA). */
export function SupportNote({ children }: { children: ReactNode }) {
  return <Muted>{children}</Muted>;
}

/** Текст над артом, як у продукті: ліцензія й бонус. */
export const promoCaption =
  'Licensed Ukrainian bookmaker with a wide range of sports and esports bets, reliable payouts and endless bonuses! Join ggbet.ua and get a bonus of up to 150,000 UAH + 15,000 UAH in free bets now.';
