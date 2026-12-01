'use client';

import {
  Button,
  Checkbox,
  EmailOrPhoneInput,
  Flag,
  PromocodeInput,
  RadioCard,
  Select,
  useToast,
  type EmailOrPhoneMode,
  type SelectOption,
  type InputStatus,
} from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { phoneCodes } from '../shared';
import { HomePage } from '../home/Home';
import { AuthPage, CodeScreen, formatPhone, H1, Muted, PasswordField, passwordRules, SocialLogin, Stack, TextLink, WideButton, type AuthLang } from './parts';

// Figma «Реєстрація — Логін» → Promo Registration Bet (7460:17290).
// Шляхи: пошта / телефон / соцмережа → «Finish registration». Далі — вибір вітального бонусу,
// потім підтвердження пошти або телефону (залежно від того, що ввели) і перехід на головну.

/** Акаунт, введений на першому кроці: потрібен кроку підтвердження. */
interface Account {
  login: string;
  mode: EmailOrPhoneMode;
  country: string;
}
const EXAMPLE_EMAIL: Account = { login: 'testmail@gmail.com', mode: 'email', country: 'ua' };

/** Тестові промокоди: усі, що починаються з «SK» (як SK-IA-2244 з макета), застосовуються; решта (DD-SAS-8731) — «Incorrect promocode». */
const promoValid = (code: string) => code.trim().toUpperCase().startsWith('SK');

/** Валюта з прапором, як у макеті (language-flag): прапор у рядку списку й у полі. */
const currencies: SelectOption[] = [
  { value: 'EUR', label: 'EUR', icon: <Flag country="europe" /> },
  { value: 'UAH', label: 'UAH', icon: <Flag country="ukraine" /> },
  { value: 'USD', label: 'USD', icon: <Flag country="usa" /> },
];

const social = [
  { id: 'apple', label: 'Apple', src: '/core/social/apple.svg' },
  { id: 'google', label: 'Google', src: '/core/social/google.svg' },
  { id: 'steam', label: 'Steam', src: '/core/social/steam.svg' },
];

/** Тексти форми реєстрації: англійська — типово, українська — флоу задач GGBET.UA (lang="uk"). */
const copy = {
  en: {
    title: 'Sign up',
    signUp: 'Sign up',
    finish: 'Finish registration',
    haveAccount: 'Have an account?',
    login: 'Login',
    socialLabel: (name: string) => `Sign up with ${name}`,
    loginLabel: 'Email or Phone number',
    countryLabel: 'Country code',
    loginPlaceholder: 'Enter email or phone number',
    password: 'Password',
    passwordPlaceholder: 'Enter password',
    promo: 'Promocode',
    optional: 'Optional',
    promoPlaceholder: 'Enter promocode',
    apply: 'Apply',
    promoApplied: 'Promocode applied',
    promoWrong: 'Incorrect promocode',
    currency: 'Currency',
    marketing: 'I want to receive promotional offers, news and bonuses from GG.BET',
    orSocial: 'or sign up with',
  },
  uk: {
    title: 'Реєстрація',
    signUp: 'Зареєструватися',
    finish: 'Завершення реєстрації',
    haveAccount: 'Вже з нами?',
    login: 'Увійди',
    socialLabel: (name: string) => `Зареєструватися через ${name}`,
    loginLabel: 'Електронна пошта / Телефон',
    countryLabel: 'Код країни',
    loginPlaceholder: 'Введіть пошту або номер телефону',
    password: 'Пароль',
    passwordPlaceholder: 'Введіть пароль',
    promo: 'Промокод',
    optional: 'Необовʼязково',
    promoPlaceholder: 'Введіть промокод',
    apply: 'Застосувати',
    promoApplied: 'Промокод застосовано',
    promoWrong: 'Невірний промокод',
    currency: 'Валюта',
    marketing: 'Я погоджуюсь отримувати акційні пропозиції, новини та бонуси від GGBET.UA',
    orSocial: 'або реєструйся за допомогою',
  },
} satisfies Record<AuthLang, unknown>;

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const loginValid = (v: string, mode: EmailOrPhoneMode) => (mode === 'phone' ? v.replace(/\D/g, '').length >= 9 : isEmail(v));

const Socials = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};

  img {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }
`;

const Legal = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

/** Стан промокоду: введений код і результат перевірки (null — ще не застосовано). */
interface Promo {
  code: string;
  result: { status: InputStatus; message: string } | null;
}

/** Поле промокоду: «Apply» перевіряє код (пів секунди спінер), правка коду скидає результат. */
function Promocode({ value, onChange, lang = 'en' }: { value: Promo; onChange: (promo: Promo) => void; lang?: AuthLang }) {
  const t = copy[lang];
  const { code, result } = value;
  const [applying, setApplying] = useState(false);
  const setCode = (next: string) => onChange({ code: next, result: null });
  const setResult = (next: Promo['result']) => onChange({ code, result: next });
  return (
    <PromocodeInput
      label={t.promo}
      optional
      optionalLabel={t.optional}
      placeholder={t.promoPlaceholder}
      applyLabel={t.apply}
      value={code}
      onChange={(e) => setCode(e.target.value)}
      applying={applying}
      onApply={(entered) => {
        if (!entered.trim()) return;
        setApplying(true);
        setTimeout(() => {
          setApplying(false);
          setResult(promoValid(entered) ? { status: 'success', message: t.promoApplied } : { status: 'error', message: t.promoWrong });
        }, 500);
      }}
      status={result?.status}
      message={result?.message}
    />
  );
}

function Consent() {
  return (
    <Stack $gap="12">
      <Checkbox label={copy.en.marketing} defaultChecked />
      <Legal>
        By clicking “sign up” button I confirm that I am over 18 years of age or such higher minimum legal age for gambling as stipulated in the jurisdiction of my
        residence, legally capable, am not a gambling addict. I have read, accept and agree to the <TextLink href="#terms">Terms and Conditions</TextLink>. I have read
        and understood the <TextLink href="#privacy">Privacy Notice</TextLink>.
      </Legal>
    </Stack>
  );
}

/**
 * Згоди форми UA — дослівно з ggbet.ua: обовʼязкова юридична (без неї реєстрація недоступна) і маркетингова; обидві увімкнені.
 */
function ConsentUa({ legal, onLegalChange }: { legal: boolean; onLegalChange: (checked: boolean) => void }) {
  return (
    <Stack $gap="12">
      <Checkbox
        checked={legal}
        onChange={(e) => onLegalChange(e.target.checked)}
        label={
          <>
            Я підтверджую, що мені є 21 рік, не маю обмежень в участі в азартних іграх; приймаю <TextLink href="#organizer-rules">Правила організатора</TextLink>,{' '}
            <TextLink href="#gambling-rules">Правила азартних ігор</TextLink> та <TextLink href="#offer">Публічну оферту</TextLink>, а також ознайомлений (-на) з{' '}
            <TextLink href="#privacy">Політикою обробки даних</TextLink> та <TextLink href="#responsible-gaming">Відповідальною грою</TextLink>
          </>
        }
      />
      <Checkbox label={copy.uk.marketing} defaultChecked />
    </Stack>
  );
}

/** Що отримує слот дій форми: чи заповнена форма і як зберегти введене перед переходом далі. */
export interface SignUpActionsApi {
  /** Пошта чи телефон, пароль і промокод — за правилами: дії форми доступні. */
  ready: boolean;
  /** Зберегти акаунт у дані флоу й виконати next. */
  submit: (next: () => void) => void;
  lang: AuthLang;
}

/**
 * Форма реєстрації. finish — після входу через соцмережу: без пароля, валюти й кнопок соцмереж.
 * onSignUp — що після «Sign up» (типово — вітальний бонус; флоу задачі — одразу підтвердження пошти).
 * lang — мова текстів форми (типово англійська). actions — власні дії замість «Sign up» (варіанти CTA у флоу задачі).
 */
function SignUpForm({
  finish,
  onSignUp,
  lang = 'en',
  actions,
}: {
  finish?: boolean;
  onSignUp?: () => void;
  lang?: AuthLang;
  actions?: (api: SignUpActionsApi) => ReactNode;
}) {
  const t = copy[lang];
  const { go, goFlow } = useFlow();
  const [account, setAccount] = useFlowData<Account>('account', { login: '', mode: 'email', country: 'ua' });
  const [login, setLogin] = useState(account.login);
  const [mode, setMode] = useState<EmailOrPhoneMode>(account.mode);
  const [country, setCountry] = useState(account.country);
  const [password, setPassword] = useState('');
  const [promo, setPromo] = useState<Promo>({ code: '', result: null });
  const [currency, setCurrency] = useState('EUR');
  // Форма UA (ggbet.ua): лише пошта / телефон і пароль, згоди перед кнопкою, соцмережі внизу.
  const ua = lang === 'uk';
  const [legal, setLegal] = useState(true);
  const rules = passwordRules(password, lang);
  const passwordOk = rules.every((r) => r.met);
  // Введений промокод треба застосувати: доки його не перевірено або він невірний — реєстрація недоступна.
  const promoOk = !promo.code.trim() || promo.result?.status === 'success';
  const ready = loginValid(login, mode) && (finish || passwordOk) && promoOk && (!ua || legal);
  const submit = (next: () => void) => {
    setAccount({ login, mode, country });
    next();
  };

  return (
    <Stack $gap="32">
      <Stack $gap="16">
        <H1>{finish ? t.finish : t.title}</H1>
        {!finish && (
          <Muted>
            {t.haveAccount}{' '}
            <TextLink
              href="#login"
              onClick={(e) => {
                e.preventDefault();
                goFlow('login', 'login');
              }}
            >
              {t.login}
            </TextLink>
          </Muted>
        )}
      </Stack>
      {!finish && !ua && (
        <Socials>
          {social.map((s) => (
            <Button key={s.id} variant="secondary" size="lg" icon={<img src={s.src} alt="" />} aria-label={t.socialLabel(s.label)} onClick={() => go('finish')} />
          ))}
        </Socials>
      )}
      <Stack $gap="16">
        <EmailOrPhoneInput
          label={t.loginLabel}
          countries={phoneCodes}
          country={country}
          onCountryChange={setCountry}
          countryLabel={t.countryLabel}
          emailPlaceholder={t.loginPlaceholder}
          value={login}
          onValueChange={(value, m) => {
            setLogin(value);
            setMode(m);
          }}
        />
        {!finish && (
          <PasswordField
            label={t.password}
            placeholder={t.passwordPlaceholder}
            lang={lang}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            rules={rules}
            success={passwordOk}
          />
        )}
        {!ua && <Promocode value={promo} onChange={setPromo} lang={lang} />}
        {!finish && !ua && (
          <Select
            label={t.currency}
            options={currencies}
            value={currency}
            onChange={setCurrency}
          />
        )}
      </Stack>
      {ua && <ConsentUa legal={legal} onLegalChange={setLegal} />}
      {actions ? (
        actions({ ready, submit, lang })
      ) : (
        <WideButton variant="primary" size="xl" disabled={!ready} onClick={() => submit(onSignUp ?? (() => go('welcome')))}>
          {t.signUp}
        </WideButton>
      )}
      {ua ? (
        !finish && <SocialLogin label={t.orSocial} order={['apple', 'google', 'steam', 'x']} ariaLabel={t.socialLabel} />
      ) : (
        <Consent />
      )}
    </Stack>
  );
}

/**
 * Екран реєстрації: форма на AuthLayout з промо-артом. onSignUp — що після «Sign up» (флоу задачі);
 * lang — мова екрана; actions — власні дії замість «Sign up» (GGPROD-14899: варіанти CTA верифікації через Дію).
 */
export function SignUpScreen({ onSignUp, lang, actions }: { onSignUp?: () => void; lang?: AuthLang; actions?: (api: SignUpActionsApi) => ReactNode }) {
  return (
    <AuthPage lang={lang}>
      <SignUpForm onSignUp={onSignUp} lang={lang} actions={actions} />
    </AuthPage>
  );
}

function SignUpStep() {
  return <SignUpScreen />;
}

function FinishStep() {
  const { go } = useFlow();
  return (
    <AuthPage art={null} onClose={() => go('sign-up')}>
      <SignUpForm finish />
    </AuthPage>
  );
}

const Bonus = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};

  img {
    flex-shrink: 0;
    width: calc(${({ theme }) => theme.size['24']} * 2);
    height: calc(${({ theme }) => theme.size['24']} * 2);
    object-fit: contain;
  }

  strong {
    display: block;
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
  }

  small {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }
`;

const BONUSES = [
  { id: 'casino', title: 'Casino welcome bonus', text: 'Get 150% bonus and up to 75 FS', img: '/core/auth/bonus-casino.png' },
  { id: 'betting', title: 'Betting welcome bonus', text: 'Get a 150% bonus up to 30000 UAH', img: '/core/auth/bonus-betting.png' },
];

/** Крок: реєстрація успішна — вибір бонусу; далі підтвердження того, що ввели (пошта чи телефон). */
function WelcomeStep() {
  const { go } = useFlow();
  const toast = useToast();
  const [account] = useFlowData<Account>('account', EXAMPLE_EMAIL);
  const [bonus, setBonus] = useState('casino');
  const next = () => go(account.mode === 'phone' ? 'confirm-phone' : 'confirm-email');
  return (
    <AuthPage art="/core/auth/warrior.webp" caption={null}>
      <Stack $gap="32">
        <Stack $gap="16">
          <H1>Sign up is successful!</H1>
          <Muted>Choose your bonus and start the game</Muted>
        </Stack>
        <Stack $gap="12" role="radiogroup" aria-label="Welcome bonus">
          {BONUSES.map((b) => (
            <RadioCard
              key={b.id}
              name="bonus"
              value={b.id}
              checked={bonus === b.id}
              onChange={() => setBonus(b.id)}
              label={
                <Bonus>
                  <img src={b.img} alt="" />
                  <span>
                    <strong>{b.title}</strong>
                    <small>
                      {b.text} <TextLink href="#bonus-rules">Read more</TextLink>
                    </small>
                  </span>
                </Bonus>
              }
            />
          ))}
        </Stack>
        <Stack $gap="16">
          <WideButton
            variant="primary"
            size="xl"
            onClick={() => {
              toast.show({ variant: 'success', title: `${BONUSES.find((b) => b.id === bonus)!.title} activated` });
              next();
            }}
          >
            Activate and continue
          </WideButton>
          <WideButton variant="tertiary" size="xl" onClick={next}>
            Continue without bonuses
          </WideButton>
        </Stack>
      </Stack>
    </AuthPage>
  );
}

const Email = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Benefits = styled.ul`
  margin: 0;
  padding-left: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Strong = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

/** Крок: підтвердження пошти. «Resend confirmation» — тост, «Check email» — лист відкрито, гравець на головній. */
function ConfirmEmailStep() {
  const { go } = useFlow();
  return <ConfirmEmailScreen onConfirm={() => go('home')} onClose={() => go('home')} />;
}

/** Екран підтвердження пошти: переваги підтвердженої пошти, «Resend confirmation» — тост, «Check email» — onConfirm. */
/** bonus — блок під адресою: бонус за підтвердження контактів (флоу задачі GGPROD-14123). */
export function ConfirmEmailScreen({ onConfirm, onClose, bonus }: { onConfirm: () => void; onClose: () => void; bonus?: ReactNode }) {
  const toast = useToast();
  const [account] = useFlowData<Account>('account', EXAMPLE_EMAIL);
  const email = account.mode === 'email' ? account.login : EXAMPLE_EMAIL.login;
  return (
    <AuthPage art="/core/auth/envelope.png" caption={null} onClose={onClose}>
      <Stack $gap="32">
        <Stack $gap="16">
          <H1>Email Confirmation</H1>
          <Email>{email}</Email>
        </Stack>
        {bonus}
        <Stack $gap="16">
          <Strong>A confirmed email address allows you to:</Strong>
          <Benefits>
            <li>Receive bonuses</li>
            <li>Protect your account</li>
            <li>Be the first to know about new promotions and updates</li>
          </Benefits>
        </Stack>
        <Stack $gap="16">
          <WideButton variant="outline" size="xl" onClick={() => toast.show({ variant: 'success', title: `Confirmation email sent to ${email}` })}>
            Resend confirmation
          </WideButton>
          <WideButton variant="finance" size="xl" onClick={onConfirm}>
            Check email
          </WideButton>
        </Stack>
      </Stack>
    </AuthPage>
  );
}

/** Крок: код з Viber чи SMS. */
function ConfirmPhoneStep() {
  return <ConfirmPhoneScreen />;
}

/**
 * Екран коду з Viber чи SMS. 000000 — невірний код; будь-які інші 6 цифр — далі на головну.
 * bonus — блок під текстом про номер: бонус за підтвердження контактів (флоу задачі GGPROD-14123);
 * onChangeNumber — куди веде «Change phone number» з іншого флоу (типово — крок форми реєстрації);
 * onClose — куди веде ✕ без підтвердження (типово — крок головної цього флоу);
 * onSuccess — що після правильного коду (типово — головна; з персональних даних — назад у кабінет).
 */
export function ConfirmPhoneScreen({
  bonus,
  onChangeNumber,
  onClose,
  onSuccess,
}: {
  bonus?: ReactNode;
  onChangeNumber?: () => void;
  onClose?: () => void;
  onSuccess?: () => void;
}) {
  const { go } = useFlow();
  const [account] = useFlowData<Account>('account', { login: '(67) 123-4567', mode: 'phone', country: 'ua' });
  const dial = phoneCodes.find((c) => c.value === account.country)?.hint ?? '';
  return (
    <AuthPage art="/core/auth/lock.png" caption={null} onClose={onClose ?? (() => go('home'))}>
      <CodeScreen title="Confirm phone number" onSuccess={onSuccess ?? (() => go('home'))}>
        <Muted>
          A message with a verification code has been sent to your number{' '}
          <strong>
            {dial} {formatPhone(account.login)}
          </strong>{' '}
          via Viber or SMS.
        </Muted>
        <Muted>
          Wrong number?{' '}
          <TextLink
            href="#change-phone"
            onClick={(e) => {
              e.preventDefault();
              if (onChangeNumber) onChangeNumber();
              else go('sign-up');
            }}
          >
            Change phone number
          </TextLink>
        </Muted>
        {bonus}
      </CodeScreen>
    </AuthPage>
  );
}

/** Крок: редирект після реєстрації — головна (Figma «Main Page», авторизований). */
function HomeStep() {
  // Після реєстрації гравець уже авторизований — головна з балансом.
  return <HomePage />;
}

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'sign-up',
    label: 'Реєстрація',
    note: `Поле стає телефоном з першою цифрою. Пароль: цифра, лише латинські літери (хоча б одна), ≥ 6 символів — тоді зелена галочка.
Промокод на «SK…» (SK-IA-2244) — «Promocode applied», будь-який інший (DD-SAS-8731) — «Incorrect promocode». Введений промокод треба застосувати.
«Sign up» активна: коректна пошта або ≥ 9 цифр телефону + пароль за правилами + промокод порожній чи застосований.
Кнопки соцмереж → «Finish registration».`,
    Component: SignUpStep,
  },
  { id: 'finish', label: 'Завершення реєстрації (соцмережа)', note: 'Після соцмережі: лише пошта чи телефон і промокод.', Component: FinishStep },
  { id: 'welcome', label: 'Вітальний бонус', note: 'Вибір бонусу. Далі — підтвердження пошти або телефону, залежно від введеного.', Component: WelcomeStep },
  { id: 'confirm-email', label: 'Підтвердження пошти', note: 'Шлях пошти. «Check email» чи ✕ → головна.', Component: ConfirmEmailStep },
  { id: 'confirm-phone', label: 'Підтвердження телефону', note: `Шлях телефону. Код 000000 — помилка, будь-які інші 6 цифр — далі.\nТаймер 30 с; на 00:00 стає доступною «Resend code».`, Component: ConfirmPhoneStep },
  { id: 'home', label: 'Головна', note: 'Авторизована головна з балансом — та сама, що у флоу «Головна» (крок «Авторизований · PGT Mix»).', Component: HomeStep },
];
