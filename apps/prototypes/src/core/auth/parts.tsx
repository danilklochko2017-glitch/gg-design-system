'use client';

import {
  AuthLayout,
  Button,
  CodeInput,
  CountrySelect,
  PasswordInput,
  useCountdown,
  useToast,
  type InputStatus,
  type PasswordInputProps,
  type PasswordRule,
} from '@gg/ui';
import { useState, type KeyboardEvent, type ReactNode } from 'react';
import styled from 'styled-components';
import { languages, LOGO_HREF } from '../shared';

// Спільні частини сторінок авторизації: заголовок форми, соцмережі, код з SMS, поле пароля з усіма станами.

export const promo = '/core/auth/promo.png';

const social = {
  google: '/core/social/google.svg',
  apple: '/core/social/apple.svg',
  steam: '/core/social/steam.svg',
  x: '/core/social/x.svg',
};

export const Stack = styled.div<{ $gap?: '4' | '8' | '12' | '16' | '24' | '32' }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $gap = '16' }) => theme.size[$gap]};
`;

/** Кнопка на всю ширину форми (у Button такої властивості немає). */
export const WideButton = styled(Button)`
  width: 100%;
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
/**
 * order — порядок кнопок (на ggbet.ua: Apple, Google, Steam, X); ariaLabel — підпис кнопки за назвою мережі
 * (типово «Log in with …»; у реєстрації UA — «Зареєструватися через …»).
 */
export function SocialLogin({
  label = 'or log in with',
  order = Object.keys(social) as (keyof typeof social)[],
  ariaLabel = (name) => `Log in with ${name}`,
}: {
  label?: string;
  order?: (keyof typeof social)[];
  ariaLabel?: (name: string) => string;
}) {
  return (
    <Stack $gap="16">
      <Divider>{label}</Divider>
      <Row>
        {order.map((key) => (
          <Button key={key} variant="secondary" size="xl" icon={<img src={social[key]} alt="" />} aria-label={ariaLabel(key === 'x' ? 'X' : key[0]!.toUpperCase() + key.slice(1))} />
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
export function ResendCode({ seconds = 59, variant = 'tertiary', full, onResend }: { seconds?: number; variant?: 'tertiary' | 'outline'; full?: boolean; onResend?: () => void }) {
  const [end, setEnd] = useState(() => Date.now() + seconds * 1000);
  const { minutes, seconds: s, expired } = useCountdown(end);
  return (
    <Resend>
      <span aria-live="polite">{expired ? 'Didn’t get the code?' : `${two(minutes)}:${two(s)}`}</span>
      <Button variant={variant} size={full ? 'xl' : 'md'} disabled={!expired} onClick={() => {
          setEnd(Date.now() + seconds * 1000);
          onResend?.();
        }} style={full ? { width: '100%' } : undefined}>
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

/** Мова екранів авторизації: типово англійська; uk — флоу задач GGBET.UA, де тексти погоджують українською. */
export type AuthLang = 'en' | 'uk';

/** Підпис над промо-артом українською — для lang="uk". */
const promoCaptionUk =
  'Ліцензований український букмекер з широкою лінією ставок на спорт і кіберспорт, надійними виплатами й безліччю бонусів! Приєднуйтеся до ggbet.ua й отримайте бонус до 150 000 UAH + 15 000 UAH фрібетами.';

/**
 * Сторінка авторизації: AuthLayout з вибором мови. art — картинка праворуч (типово промо з підписом), null — без арту.
 * lang — мова обгортки (вибір мови, ✕, підпис арту); типово англійська.
 */
export function AuthPage({
  art = promo,
  caption,
  onClose,
  lang = 'en',
  children,
}: {
  art?: string | null;
  caption?: ReactNode;
  onClose?: () => void;
  lang?: AuthLang;
  children: ReactNode;
}) {
  const uk = lang === 'uk';
  return (
    <AuthLayout
      art={art ? <img src={art} alt="" /> : undefined}
      artCaption={caption ?? (art === promo ? (uk ? promoCaptionUk : promoCaption) : undefined)}
      // Вибір мови lg-40 — одна висота з кнопкою ✕ поруч у рядку лого.
      aside={<CountrySelect options={languages} defaultValue={lang} aria-label={uk ? 'Мова' : 'Language'} size="lg" align="end" />}
      onClose={onClose ?? (() => {})}
      closeLabel={uk ? 'Закрити' : 'Close'}
      logoHref={LOGO_HREF}
      logoLabel={uk ? 'Головна GGBET' : 'GGBET home'}
    >
      {children}
    </AuthLayout>
  );
}

/** Правила пароля — як у продукті: цифра, лише латинські літери (і хоча б одна), щонайменше 6 символів. */
export const passwordRules = (v: string, lang: AuthLang = 'en') => {
  const uk = lang === 'uk';
  return [
    { label: uk ? 'Пароль має містити хоча б одну цифру' : 'Password must contain at least one digit', met: /\d/.test(v) },
    {
      label: uk
        ? 'Пароль має містити лише латинські літери (A–Z, a–z), хоча б одну'
        : 'Password must contain only Latin letters (A–Z, a–z), and at least one Latin letter is required',
      met: /[A-Za-z]/.test(v) && !/[^\P{L}A-Za-z]/u.test(v),
    },
    { label: uk ? 'Пароль має містити щонайменше 6 символів' : 'Password must be at least 6 characters', met: v.length >= 6 },
  ];
};

export const passwordValid = (v: string) => passwordRules(v).every((r) => r.met);

/**
 * Поле пароля з усіма станами inputs/password: правила у фокусі, error (повідомлення ззовні), warning — увімкнено Caps Lock,
 * success — зелена галочка, disabled. Пріоритет: error → warning → success.
 */
export function PasswordField({
  error,
  success,
  rules,
  lang = 'en',
  ...rest
}: Omit<PasswordInputProps, 'status' | 'message' | 'rules'> & { error?: string; success?: boolean; rules?: PasswordRule[]; lang?: AuthLang }) {
  const uk = lang === 'uk';
  const [caps, setCaps] = useState(false);
  const status: InputStatus | undefined = error ? 'error' : caps ? 'warning' : success ? 'success' : undefined;
  const message = error ?? (caps ? (uk ? 'Увімкнено Caps Lock' : 'Caps Lock is on') : undefined);
  const checkCaps = (e: KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState('CapsLock'));
  return (
    <PasswordInput
      revealLabel={uk ? 'Показати пароль' : 'Show password'}
      metLabel={uk ? 'Виконано' : 'Done'}
      unmetLabel={uk ? 'Не виконано' : 'Not done'}
      rules={rules}
      status={status}
      message={message}
      onKeyDown={checkCaps}
      onKeyUp={checkCaps}
      onBlur={() => setCaps(false)}
      {...rest}
    />
  );
}

const Timer = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  text-align: center;
`;


/** Тестовий невірний код для всіх кодів у прототипі. */
export const WRONG_CODE = '000000';
const RESEND_SECONDS = 30;

/**
 * Екран коду з Viber / SMS (підтвердження телефону, відновлення пароля). Як у продукті: код → 8 → таймер,
 * 24 до кнопок, між кнопками 16; «Resend code» доступна, коли таймер дійшов до 00:00, і перезапускає його.
 * 000000 — «невірний код», будь-які інші 6 цифр — onSuccess.
 */
export function CodeScreen({ title, children, onSuccess }: { title: ReactNode; children: ReactNode; onSuccess: () => void }) {
  const toast = useToast();
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  const [end, setEnd] = useState(() => Date.now() + RESEND_SECONDS * 1000);
  const { minutes, seconds, expired } = useCountdown(end);
  return (
    <Stack $gap="32">
      <Stack $gap="16">
        <H1>{title}</H1>
        {children}
      </Stack>
      <Stack $gap="24">
        <Stack $gap="8">
          <CodeInput
            length={6}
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
          <Timer aria-live="polite">{`${two(minutes)}:${two(seconds)}`}</Timer>
        </Stack>
        <Stack $gap="16">
          <WideButton
            variant="outline"
            size="xl"
            disabled={!expired}
            onClick={() => {
              setEnd(Date.now() + RESEND_SECONDS * 1000);
              setCode('');
              setWrong(false);
              toast.show({ variant: 'info', title: 'A new code has been sent' });
            }}
          >
            Resend code
          </WideButton>
          <WideButton variant="primary" size="xl" disabled={code.length < 6} onClick={() => (code === WRONG_CODE ? setWrong(true) : onSuccess())}>
            Next
          </WideButton>
        </Stack>
      </Stack>
    </Stack>
  );
}

/** Номер для показу — за маскою з макета (UA). Бібліотечну маску PhoneInput не експортовано, тож тут коротка копія. */
export const formatPhone = (raw: string, mask = '(XX) XXX-XXXX') => {
  const d = raw.replace(/\D/g, '').split('');
  return d.length ? mask.replace(/X/g, () => d.shift() ?? '').replace(/\D+$/, '') + d.join('') : raw;
};
