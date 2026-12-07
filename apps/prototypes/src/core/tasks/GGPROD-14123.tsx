'use client';

import { ActionGroup, BonusGiftIllustration, CodeInput, CustomBadge, Modal, useToast, type BonusBannerButton, type InputAction } from '@gg/ui';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Muted, ResendCode, Stack, TextLink, WRONG_CODE } from '../auth/parts';
import { ConfirmEmailScreen, ConfirmPhoneScreen, SignUpScreen } from '../auth/Registration';
import { PersonalInformation } from '../cabinet/PersonalInformation';
import { CashboxPage, DepositPage, DepositSuccess, ProfileIncompletePage } from '../cashbox/Cashbox';
import { useFlow, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';
import { AnimatedGiftBanner, GiftAnimationsPage } from './GGPROD-14123-gift';
import { GiftLottieHandoffPage } from './GGPROD-14123-lottie';
import { MenuPage } from '../shared';

// GGPROD-14123: бонус за підтвердження контактів на BET (на UA фіча вже є на проді). Макета немає — екрани зібрані
// з бібліотеки за задачею. Умови на BET: підтвердити телефон і пошту (або один контакт, якщо другий уже підтверджено) і зробити депозит.
// Частина 1 — банер бонусу з «i» на екрані підтвердження телефону після реєстрації; після коду — головна з тостом успіху.
// Частини 2 і 3 — «Personal information»: у меню біля пункту — бонус (Badge/Custom bonus), угорі сторінки — банер бонусу й поля
// телефону та пошти з «Confirm» у кожному. У банері — умови бейджами (виконані — success з галочкою) і кнопка наступної умови:
// телефон → пошта → депозит, тож усе можна пройти з банера. Телефон — кодом, пошта — посиланням у листі; після підтвердження — тост, бейдж стає зеленим.
// Флоу задачі (група «Задачі»): кроки згруповані за екранами продукту через section.

/** Бонус гравця: сума приходить з бекенду, валюта — валюта акаунта. */
interface Bonus {
  amount: number;
  currency: string;
}

/** Сума у форматі шапки: 1 124.00 EUR. */
const money = ({ amount, currency }: Bonus) => `${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0${currency}`;

const BONUS: Bonus = { amount: 5, currency: 'EUR' };

/** Рахунок гравця у валюті бонусу (EUR): баланс до депозиту й після — депозит 100 EUR і бонус 5 EUR. */
const BALANCE = money({ amount: 1124, currency: 'EUR' });
const DEPOSIT_AMOUNT: Bonus = { amount: 100, currency: 'EUR' };
const BALANCE_AFTER_DEPOSIT = money({ amount: 1124 + DEPOSIT_AMOUNT.amount + BONUS.amount, currency: 'EUR' });
/** Депозит зроблено, але бонус ще не нараховано (телефон не підтверджено). */
const BALANCE_DEPOSIT_ONLY = money({ amount: 1124 + DEPOSIT_AMOUNT.amount, currency: 'EUR' });

type Contact = 'phone' | 'email';

/** Виконані умови бонусу: підтверджені контакти й депозит. */
type Confirmed = Partial<Record<Contact | 'deposit', boolean>>;

/**
 * Код країни й номер гравця за замовчуванням: Україна — основний флоу, Індія — телефон лише після депозиту;
 * intl — міжнародний номер (глобус): заборонені країни (US, NL, RU) і невідома країна, код гравець вводить сам.
 */
const PHONES = {
  ua: { dial: '+380', number: '66 123 45 67' },
  in: { dial: '+91', number: '(98) 765 43210' },
  intl: { dial: '', number: '+12025550123' },
};

/** Примітка під телефоном у країнах, де його підтверджують лише після першого депозиту. */
const PHONE_AFTER_DEPOSIT = 'Make your first deposit to be able to confirm your phone number.';

/**
 * Деталі бонусу для «i» в банері: на desktop — підказка, на mobile — bottom sheet (Tooltip).
 * Текст — з Figma (8a0Bjtsbu6tWIuzVFdtm4Y, 10451:58992): коли нарахують бонус і як його розділять.
 */
// Порожній рядок між абзацами — як у Figma: абзаци підказки йдуть без відступу, тож розділяємо двома <br />.
const BONUS_INFO = (
  <p>
    The bonus will be credited after your phone number and email are verified and you make a deposit.
    <br />
    <br />
    The bonus will be split evenly between betting and casino.
  </p>
);

/**
 * Умови бонусу бейджами по порядку виконання: виконана — «… confirmed» / «Deposit made», решта — назвою.
 * phoneLast — країни, де телефон лише після першого депозиту: пошта → депозит → телефон.
 */
const conditions = ({ phone, email, deposit }: Confirmed, phoneLast = false) => {
  const phoneStep = { label: phone ? 'Phone confirmed' : 'Phone', done: Boolean(phone) };
  const rest = [
    { label: email ? 'Email confirmed' : 'Email', done: Boolean(email) },
    { label: deposit ? 'Deposit made' : 'Deposit', done: Boolean(deposit) },
  ];
  return phoneLast ? [...rest, phoneStep] : [phoneStep, ...rest];
};

/**
 * Банер бонусу за контакти (подарунок відкривається один раз при появі): сума, «i» з деталями, умови бейджами й кнопка наступної умови праворуч
 * («Confirm phone» → «Confirm email» → «Deposit»).
 * steps={false} — без бейджів, умови повністю в описі (лише те, що лишилось): на екрані реєстрації й у вікні «Complete profile setup».
 * info={false} — без «i»: деталі гравець побачить на «Personal information», куди веде дія екрана (вікно «Complete profile setup»).
 */
function ContactBonusBanner({
  confirmed = {},
  button,
  steps = true,
  info = true,
  phoneLast = false,
}: {
  confirmed?: Confirmed;
  button?: BonusBannerButton;
  steps?: boolean;
  info?: boolean;
  /** Телефон — остання умова (лише після першого депозиту). */
  phoneLast?: boolean;
}) {
  return (
    <AnimatedGiftBanner
      role="note"
      aria-label="Bonus for confirming contacts"
      title={`Get ${money(BONUS)} bonus`}
      description={
        steps
          ? 'Confirm your contacts and make a deposit to claim it.'
          : confirmed.phone
            ? 'Confirm your email, then make a deposit to claim it.'
            : 'Confirm your phone number and email, then make a deposit to claim it.'
      }
      steps={steps ? conditions(confirmed, phoneLast) : undefined}
      stepsLabel="Bonus conditions"
      info={info ? BONUS_INFO : undefined}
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

/**
 * Крок: код підтверджено — головна з тостом успіху. Гравець виконав лише одну умову бонусу, тож тост веде далі:
 * «Continue» — у «Personal information», де телефон уже підтверджено, а лишились пошта й депозит. Закривається сам, як інші тости.
 * Той самий id — повторний показ (StrictMode, «Назад») оновлює тост, а не множить.
 */
function HomeStep() {
  const { go } = useFlow();
  const toast = useToast();
  useEffect(() => {
    toast.show({
      id: 'phone-confirmed',
      variant: 'success',
      // Коротко: поруч кнопка «Continue» і ✕, довший заголовок переноситься.
      title: 'Phone confirmed',
      // Нейтрально й в один рядок поруч із «Continue»: лишились і пошта, і депозит — усі умови гравець побачить у банері на «Personal information».
      description: 'Your bonus awaits.',
      actionLabel: 'Continue',
      onAction: () => go('pi-email'),
    });
  }, [toast, go]);
  return <HomePage balance={BALANCE} />;
}

/** Бонус у меню біля «Personal information»: Badge/Custom bonus — подарунок і тло бонусу, сума у валюті гравця. «Verify info» тут не показуємо. */
const menuBonus = { personal: <CustomBadge variant="bonus">{money(BONUS)}</CustomBadge> };

/** Пошта гравця за замовчуванням у прототипі. */
const DEFAULT_EMAIL = 'design@example.com';

/** Проста перевірка формату пошти для прототипу. */
const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Тост після підтвердження контакту. */
const CONFIRMED: Record<Contact, string> = { phone: 'Phone number confirmed', email: 'Email confirmed' };

/** Пошта, номер чи сума бонусу в тексті вікна — акцентним (білим) кольором, як заголовок. */
/** Подарунок у «Confirm» поля — за підтвердження є бонус (gift-graphic-icon 20 у Figma). */
const ConfirmGift = styled.img`
  width: ${({ theme }) => theme.size['20']};
  height: ${({ theme }) => theme.size['20']};
  object-fit: contain;
`;

/** Повна назва «Confirm» для скринрідера. */
const CONFIRM_LABEL: Record<Contact, string> = { phone: 'Confirm phone number and get bonus', email: 'Confirm email and get bonus' };

const Address = styled.strong`
  color: ${({ theme }) => theme.content.usual.accent};
`;

/**
 * Підтвердження пошти — посиланням у листі, як під час реєстрації (екран «Email Confirmation»), без коду.
 * «Resend» — тост про новий лист; «Check email» — лист відкрито, посилання підтвердило пошту (onDone).
 */
function ConfirmEmailModal({ to, onClose, onDone }: { to: string; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  return (
    <Modal
      open
      onClose={onClose}
      title="Confirm email"
      closeLabel="Close"
      backLabel="Back"
      actions={
        <ActionGroup
          primary={{ label: 'Check email', onClick: onDone }}
          secondary={{ label: 'Resend', onClick: () => toast.show({ variant: 'success', title: `Confirmation email sent to ${to}` }) }}
        />
      }
    >
      <Muted>
        We sent a confirmation link to <Address>{to}</Address>. Open the email and follow the link to confirm your address.
      </Muted>
    </Modal>
  );
}

/** Код із Viber чи SMS для телефону. 000000 — невірний код; інші 6 цифр — onDone. to — номер, на який надіслано код. */
function ConfirmPhoneModal({ to, onClose, onDone }: { to: string; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [code, setCode] = useState('');
  const [wrong, setWrong] = useState(false);
  return (
    <Modal
      open
      onClose={onClose}
      title="Confirm phone number"
      closeLabel="Close"
      backLabel="Back"
      actions={<ActionGroup primary={{ label: 'Confirm', disabled: code.length < 6, onClick: () => (code === WRONG_CODE ? setWrong(true) : onDone()) }} />}
    >
      <Stack $gap="16">
        <Muted>
          We sent a verification code by Viber or SMS to <Address>{to}</Address>.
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
 * Телефон — кодом із Viber чи SMS, пошта — посиланням у листі. Після підтвердження — тост, бейдж умови зелений, під полем — підказка про зміну.
 * Обидва підтверджено — контакти лишаються вгорі під банером, на банері «Deposit»; на звичне місце внизу — лише коли бонус отримано (і депозит).
 * Змінювати можна лише Display name (і пошту, поки її немає), решту полів заблоковано.
 * noEmail — після реєстрації телефоном пошти ще немає: поле порожнє, без «Confirm»; гравець вводить пошту й тисне «Save changes» —
 * поле блокується, з'являються «Confirm» і підказка про зміну. Кнопка банера до того — «Add email» (фокус на полі).
 * phoneAfterDeposit — країна зі списку (Індія), де телефон підтверджують лише після першого депозиту: до депозиту номер можна ввести
 * й зберегти, але без «Confirm» — збережений номер заблоковано, під ним примітка про депозит; порядок умов — пошта → депозит → телефон,
 * «Deposit» веде в onDeposit. Усі умови виконано — попап бонусу тут же.
 * initial — виконане раніше (контакти, депозит); open — відкрите вікно підтвердження цього контакту.
 */
function BonusContactsPage({
  initial = {},
  open,
  noEmail = false,
  emailDraft,
  phoneAfterDeposit = false,
  onDeposit,
  noPhone = false,
  phoneDraft,
  country = 'ua',
  justSaved = false,
}: {
  /** Окремий крок одразу після «Save changes»: тост «Changes saved» при відкритті. */
  justSaved?: boolean;
  initial?: Confirmed;
  open?: Contact;
  noEmail?: boolean;
  /** Країна гравця (код з phoneCodes): прапор, код і маска номера. */
  country?: keyof typeof PHONES;
  /** Окремий крок: номер уже введено в порожнє поле, але ще не збережено. */
  phoneDraft?: string;
  /** Країни, де телефон підтверджують лише після першого депозиту. */
  phoneAfterDeposit?: boolean;
  /** Куди веде «Deposit» на банері; типово — крок «Депозит» основного флоу. */
  onDeposit?: () => void;
  /** Номера ще немає (реєстрація поштою): поле порожнє й редаговане, «Save changes» його зберігає; «Confirm» — після депозиту. */
  noPhone?: boolean;
  /** Окремий крок: у порожнє поле пошти вже введено значення, ще не збережене; error — «Save changes» показав помилку. */
  emailDraft?: { value: string; error?: string };
}) {
  const { go } = useFlow();
  const toast = useToast();
  // Той самий id — повторний показ (StrictMode, «Назад») оновлює тост, а не множить.
  useEffect(() => {
    if (justSaved) toast.show({ id: 'changes-saved', variant: 'success', title: 'Changes saved' });
  }, [justSaved, toast]);
  const [confirmed, setConfirmed] = useState<Confirmed>(initial);
  const [modal, setModal] = useState<Contact | undefined>(open);
  const [email, setEmail] = useState(emailDraft?.value ?? (noEmail ? '' : DEFAULT_EMAIL));
  const [emailSaved, setEmailSaved] = useState(!noEmail && !emailDraft);
  const [emailError, setEmailError] = useState<string | undefined>(emailDraft?.error);
  const [phone, setPhone] = useState(noPhone ? (phoneDraft ?? '') : PHONES[country].number);
  const [phoneSaved, setPhoneSaved] = useState(!noPhone);
  const [phoneError, setPhoneError] = useState<string>();
  // Телефон до першого депозиту підтвердити не можна (країни зі списку) — ні «Confirm», ні кнопки банера.
  // Ввести й зберегти номер можна й до депозиту: після «Save changes» поле блокується, під ним — примітка про депозит.
  const phoneLocked = phoneAfterDeposit && !confirmed.deposit && !confirmed.phone;
  const allDone = Boolean(confirmed.phone && confirmed.email && confirmed.deposit);
  const [popup, setPopup] = useState(allDone);
  // «Confirm» — лише біля збереженого контакту: номер ще треба ввести й зберегти, як і пошту.
  const action = (c: Contact): InputAction | undefined =>
    confirmed[c] || (c === 'phone' && (phoneLocked || !phoneSaved))
      ? undefined
      : { label: 'Confirm', icon: <ConfirmGift src={BonusGiftIllustration} alt='' />, ariaLabel: CONFIRM_LABEL[c], opensDialog: true, onClick: () => setModal(c) };
  const phoneEntry = !phoneSaved;
  const order: (Contact | 'deposit')[] = phoneAfterDeposit ? ['email', 'deposit', 'phone'] : ['phone', 'email', 'deposit'];
  const next = order.find((c) => !confirmed[c]);
  const focusEmail = () => document.querySelector<HTMLInputElement>('input[type="email"]')?.focus();
  const focusPhone = () => document.querySelector<HTMLInputElement>('input[type="tel"]')?.focus();
  const button: BonusBannerButton | undefined =
    next === 'email' && !emailSaved
      ? { label: 'Add email', onClick: focusEmail }
      : next === 'phone' && !phoneSaved
        ? { label: 'Add phone', onClick: focusPhone }
      : next === 'phone' || next === 'email'
        ? { label: next === 'phone' ? 'Confirm phone' : 'Confirm email', opensDialog: true, onClick: () => setModal(next) }
        : next === 'deposit'
          ? { label: 'Deposit', onClick: onDeposit ?? (() => go('deposit')) }
          : undefined;
  const save = () => {
    if (!emailSaved) {
      if (!email.trim()) return setEmailError('Enter your email');
      if (!isEmail(email)) return setEmailError('Enter a valid email, for example name@example.com');
      setEmailSaved(true);
    }
    if (phoneEntry) {
      const digits = phone.replace(/\D/g, '');
      if (!digits) return setPhoneError('Enter your phone number');
      if (digits.length < 9) return setPhoneError('Enter a valid phone number');
      setPhoneSaved(true);
    }
    toast.show({ variant: 'success', title: 'Changes saved' });
  };
  const confirm = (contact: Contact) => {
    const done = { ...confirmed, [contact]: true };
    setModal(undefined);
    setConfirmed(done);
    // Остання умова — попап бонусу замість тосту.
    if (done.phone && done.email && done.deposit) setPopup(true);
    else toast.show({ variant: 'success', title: CONFIRMED[contact] });
  };
  return (
    <PersonalInformation
      badges={allDone ? {} : menuBonus}
      balance={allDone ? BALANCE_AFTER_DEPOSIT : confirmed.deposit ? BALANCE_DEPOSIT_ONLY : BALANCE}
      restricted
      phoneNote={phoneLocked && phoneSaved ? PHONE_AFTER_DEPOSIT : undefined}
      confirmed={{ phone: confirmed.phone, email: confirmed.email }}
      phone={phoneSaved ? phone : null}
      phoneCountry={country}
      phoneEntry={
        phoneEntry
          ? {
              value: phone,
              onChange: (value) => {
                setPhone(value);
                setPhoneError(undefined);
              },
              error: phoneError,
            }
          : undefined
      }
      contactActions={{ phone: action('phone'), email: action('email') }}
      emailEntry={
        emailSaved
          ? undefined
          : {
              value: email,
              onChange: (value) => {
                setEmail(value);
                setEmailError(undefined);
              },
              error: emailError,
            }
      }
      email={email}
      onSave={save}
      bonus={allDone ? undefined : <ContactBonusBanner confirmed={confirmed} button={button} phoneLast={phoneAfterDeposit} />}
    >
      {modal === 'email' && <ConfirmEmailModal to={email} onClose={() => setModal(undefined)} onDone={() => confirm('email')} />}
      {modal === 'phone' && <ConfirmPhoneModal to={`${PHONES[country].dial} ${phone}`.trim()} onClose={() => setModal(undefined)} onDone={() => confirm('phone')} />}
      <BonusSuccessModal open={popup} onClose={() => setPopup(false)} />
    </PersonalInformation>
  );
}

/** Контакти підтверджено, 2FA ще не ввімкнено: під кожним — примітка, що 2FA цим методом доступна. */
function TwoFaStep() {
  return <PersonalInformation restricted badges={{}} balance={BALANCE_AFTER_DEPOSIT} confirmed={{ phone: true, email: true }} twoFa />;
}

const REGISTRATION = 'Реєстрація · підтвердження телефону';
const PERSONAL = 'Персональні дані';
const DEPOSIT = 'Каса · депозит';
const SUCCESS = 'Умови виконано';
const WITHDRAW = 'Каса · виведення (окремий екран)';
const LATE_PHONE = 'Телефон лише після депозиту (окремий флоу)';
const TWO_FA = '2FA після підтвердження (окремий екран)';
const INTL_PHONE = 'Телефон · міжнародний номер (окремий екран)';
const IDEAS = 'Ідеї · анімація банера';
const HANDOFF = 'Передача в розробку';

/**
 * Окремий флоу: країна зі списку, де телефон підтверджують лише після першого депозиту. Гравець реєструвався поштою — її підтверджено,
 * телефон введено, але не підтверджено. «Deposit» на банері веде в касу цього флоу.
 */
/** Крок окремого флоу: реєстрація поштою (у країнах зі списку телефон до депозиту не підтвердити). «Sign up» — підтвердження пошти. */
function LateSignUpStep() {
  const { go } = useFlow();
  return <SignUpScreen onSignUp={() => go('late-confirm-email')} />;
}

/** Крок окремого флоу: підтвердження пошти з банером бонусу під адресою. «Check email» (лист відкрито, пошту підтверджено) чи ✕ — головна. */
function LateConfirmEmailStep() {
  const { go } = useFlow();
  return (
    <ConfirmEmailScreen
      bonus={<ContactBonusBanner steps={false} />}
      onConfirm={() => go('late-email-home')}
      onClose={() => go('late-email-home')}
    />
  );
}

/** Крок окремого флоу: головна після підтвердження пошти — тост; іконка профілю в шапці — «Personal information». */
function LateEmailHomeStep() {
  const { go } = useFlow();
  const toast = useToast();
  useEffect(() => {
    // Як «Phone confirmed» в основному флоу: «Continue» — у «Personal information», де бонус за контакти.
    toast.show({
      id: 'email-confirmed',
      variant: 'success',
      title: 'Email confirmed',
      description: 'Your bonus awaits.',
      actionLabel: 'Continue',
      onAction: () => go('late-phone-pi'),
    });
  }, [toast, go]);
  return <HomePage balance={BALANCE} onUser={() => go('late-phone-pi')} />;
}

/** «Personal information» окремого флоу: Індія, телефон підтверджують лише після першого депозиту. */
function LatePhonePage(props: { initial: Confirmed; open?: Contact; noPhone?: boolean; phoneDraft?: string; justSaved?: boolean }) {
  const { go } = useFlow();
  return <BonusContactsPage {...props} country="in" phoneAfterDeposit onDeposit={() => go('late-phone-deposit')} />;
}

/** Ілюстрація в слоті large-image: подарунок 200×200 по центру; слот за висотою ілюстрації (mediaHug), без порожніх смуг. */
const SuccessArt = styled.div`
  display: grid;
  place-items: center;

  && img {
    width: calc(${({ theme }) => theme.size['40']} * 5);
    height: calc(${({ theme }) => theme.size['40']} * 5);
    object-fit: contain;
  }
`;

/**
 * Попап успіху: усі умови бонусу виконано (телефон, пошта, депозит), бонус нараховано. Modal large-image з подарунком,
 * «Bonus received!», підзаголовок із сумою й посиланням «My Bonuses» (сторінка бонусів), одна дія — «Play». Тексти — з Figma.
 * Гравець уже на головній (PGT Mix) — «Play» лише закриває попап.
 */
function BonusSuccessModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      media={
        <SuccessArt>
          <img src={BonusGiftIllustration} alt="" />
        </SuccessArt>
      }
      mediaSize="large"
      mediaHug
      title="Bonus received!"
      subtitle={
        <>
          Your <Address>{money(BONUS)}</Address> bonus is ready to use. Check{' '}
          <TextLink href="https://gg.bet/uk-ua/promotions/all/bonuses" target="_blank" rel="noreferrer">
            My Bonuses
          </TextLink>{' '}
          for the bonus terms and details.
        </>
      }
      closeLabel="Close"
      backLabel="Back"
      actions={<ActionGroup primary={{ label: 'Play', onClick: onClose }} />}
    />
  );
}

/**
 * Крок: каса, депозит — заповнена форма партнера в EUR (картка, 100 EUR, мін. сума 5 EUR); бонус у меню ще є.
 * «ОПЛАТИТИ» — депозит зроблено, усі умови виконано: екран успіху каси «+105.00 EUR added» (депозит 100 + бонус 5),
 * баланс у шапці й меню + 105 EUR, бонусу в меню вже немає. «Back to home» — головна з попапом бонусу.
 */
function DepositStep({ paid: alreadyPaid = false, phoneAfterDeposit = false }: { paid?: boolean; phoneAfterDeposit?: boolean }) {
  const { go, goFlow } = useFlow();
  const toWithdraw = (tab: string) => tab === 'withdraw' && go('withdraw-profile');
  const [paid, setPaid] = useState(alreadyPaid);
  // Країни, де телефон лише після депозиту: депозит — ще не остання умова, бонусу немає; «Back to home» — головна без попапу.
  if (paid && phoneAfterDeposit) {
    return (
      <CashboxPage tab="deposit" badges={menuBonus} balance={BALANCE_DEPOSIT_ONLY} onTab={toWithdraw}>
        <DepositSuccess
          added={money(DEPOSIT_AMOUNT)}
          details="Visa · #2301661-5521"
          playLabel="Back to home"
          onPlay={() => go('late-phone-home')}
          onHistory={() => goFlow('cashbox', 'transactions')}
        />
      </CashboxPage>
    );
  }
  if (paid) {
    return (
      <CashboxPage tab="deposit" badges={{}} balance={BALANCE_AFTER_DEPOSIT} onTab={toWithdraw}>
        <DepositSuccess
          added={money({ amount: DEPOSIT_AMOUNT.amount + BONUS.amount, currency: 'EUR' })}
          details="Visa · #2301661-5521"
          playLabel="Back to home"
          onPlay={() => go('success-home')}
          onHistory={() => goFlow('cashbox', 'transactions')}
        />
      </CashboxPage>
    );
  }
  return <DepositPage badges={menuBonus} balance={BALANCE} currency="EUR" onTab={toWithdraw} onPay={() => setPaid(true)} />;
}

/**
 * Окремий екран (не частина основного флоу): вхід у виведення, коли пошту ще не підтверджено — те саме вікно «Complete profile setup»
 * (логіка й тригери без змін), під текстом — банер бонусу без «i» і без кнопки: дія вікна «Complete profile» веде на «Personal information»,
 * де гравець побачить усі деталі. Без бейджів умов: телефон уже підтверджено (реєстрація телефоном), опис — лише пошта й депозит.
 */
function WithdrawProfileStep() {
  const { go } = useFlow();
  return (
    <ProfileIncompletePage
      badges={menuBonus}
      balance={BALANCE}
      currency="EUR"
      onTab={(tab) => tab === 'deposit' && go('deposit')}
      bonus={<ContactBonusBanner confirmed={{ phone: true }} steps={false} info={false} />}
      onComplete={() => go('pi-email')}
    />
  );
}

/**
 * Крок окремого флоу: «Back to home» після депозиту — головна з балансом + 100 EUR, без попапу (телефон ще не підтверджено).
 * Тост «Deposit successful»: «Continue» — у «Personal information», де збережений номер уже можна підтвердити.
 * Також іконка профілю в шапці (desktop) або «Menu» у Tab bar (mobile), далі меню профілю.
 */
function LatePhoneHomeStep() {
  const { go } = useFlow();
  const toast = useToast();
  useEffect(() => {
    // Як «Email confirmed»: лишилась одна умова — телефон, її гравець побачить у банері на «Personal information».
    toast.show({
      id: 'deposit-successful',
      variant: 'success',
      title: 'Deposit successful',
      description: 'Your bonus awaits.',
      actionLabel: 'Continue',
      onAction: () => go('late-phone-after-deposit'),
    });
  }, [toast, go]);
  return <HomePage balance={BALANCE_DEPOSIT_ONLY} onUser={() => go('late-phone-after-deposit')} onMenu={() => go('late-phone-menu')} />;
}

/** Крок окремого флоу (mobile): меню профілю з Tab bar. «Personal information» — збережений номер уже можна підтвердити; «Home» — головна. */
function LatePhoneMenuStep() {
  const { go } = useFlow();
  return (
    <MenuPage
      badges={menuBonus}
      balance={BALANCE_DEPOSIT_ONLY}
      onMenuItem={(id) => id === 'personal' && go('late-phone-after-deposit')}
      onTab={(id) => id === 'home' && go('late-phone-home')}
    />
  );
}

/** Крок: «Back to home» після депозиту — головна з новим балансом і попапом «Bonus received!». */
function SuccessHomeStep() {
  const [popup, setPopup] = useState(true);
  return (
    <>
      <HomePage balance={BALANCE_AFTER_DEPOSIT} />
      <BonusSuccessModal open={popup} onClose={() => setPopup(false)} />
    </>
  );
}

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'confirm-phone',
    section: REGISTRATION,
    label: 'Банер бонусу',
    note: `Після реєстрації телефоном. Банер бонусу: сума з бекенду, валюта — акаунта (тут 5.00 EUR); «i» за заголовком — умови в підказці (на mobile — bottom sheet); без бейджів умов — тут можна підтвердити лише телефон, умови — в описі. Код 000000 — помилка, будь-які інші 6 цифр — головна з тостом. ✕ — головна без тосту. Тексти банера й підказки — чернетка, на вичитку.`,
    Component: ConfirmPhoneStep,
  },
  { id: 'home', section: REGISTRATION, label: 'Після підтвердження', note: 'Код підтверджено — авторизована головна й тост «Phone confirmed» + «Your bonus awaits.» і «Continue» → «Personal information» (телефон підтверджено). Тост закривається сам, як інші.', Component: HomeStep },
  {
    id: 'pi-email',
    section: PERSONAL,
    label: 'Телефон підтверджено',
    note: `У меню біля «Personal information» — Badge/Custom bonus із сумою (тут 5.00 EUR), доки бонус не отримано. Угорі сторінки — банер з «i», умовами бейджами (Phone · Email · Deposit) і кнопкою наступної умови.
Після реєстрації телефоном: телефон підтверджено (бейдж «Phone confirmed» зелений, під полем — підказка про зміну, «Confirm» немає), пошти ще немає — поле порожнє.
Гравець вводить пошту й тисне «Save changes» — поле блокується, з'являються «Confirm» і підказка; на банері «Add email» (фокус на полі) стає «Confirm email».
Змінювати можна лише Display name. Порожня чи неправильна пошта — помилка під полем.`,
    Component: () => <BonusContactsPage initial={{ phone: true }} noEmail />,
  },
  {
    id: 'pi-email-invalid',
    section: PERSONAL,
    label: 'Пошта з помилкою',
    note: 'Введено неправильну пошту й натиснуто «Save changes»: помилка під полем «Enter a valid email, for example name@example.com». Порожнє поле — «Enter your email». Поле лишається редагованим, «Confirm» ще немає.',
    Component: () => <BonusContactsPage initial={{ phone: true }} noEmail emailDraft={{ value: 'player@', error: 'Enter a valid email, for example name@example.com' }} />,
  },
  {
    id: 'pi-email-filled',
    section: PERSONAL,
    label: 'Пошту введено',
    note: 'Правильну пошту введено, ще не збережено: поле редаговане, без «Confirm» і підказки; на банері ще «Add email». «Save changes» — поле блокується, тост «Changes saved».',
    Component: () => <BonusContactsPage initial={{ phone: true }} noEmail emailDraft={{ value: DEFAULT_EMAIL }} />,
  },
  {
    id: 'pi-email-saved',
    section: PERSONAL,
    label: 'Пошту збережено',
    note: 'Після «Save changes»: поле пошти заблоковано, у ньому «Confirm», під ним — підказка про зміну; на банері «Add email» став «Confirm email». Тост «Changes saved».',
    Component: () => <BonusContactsPage initial={{ phone: true }} justSaved />,
  },
  {
    id: 'pi-email-confirm',
    section: PERSONAL,
    label: 'Підтвердження пошти',
    note: 'Як під час реєстрації — посиланням у листі, без коду. Вікно «Confirm email»: лист надіслано на введену пошту. «Resend» (secondary) — тост про новий лист; «Check email» (primary) — лист відкрито, пошту підтверджено: тост «Email confirmed», на банері «Deposit».',
    Component: () => <BonusContactsPage initial={{ phone: true }} open="email" />,
  },
  {
    id: 'pi-contacts-done',
    section: PERSONAL,
    label: 'Контакти підтверджено',
    note: 'Бейджі Phone і Email зелені, на банері «Deposit» → крок «Депозит». Контакти лишаються вгорі під банером (заблоковані, з підказками) — на звичне місце внизу переходять лише після депозиту, коли бонус отримано; бонус у меню лишається до депозиту.',
    Component: () => <BonusContactsPage initial={{ phone: true, email: true }} />,
  },
  {
    id: 'deposit',
    section: DEPOSIT,
    label: 'Депозит',
    note: 'Кнопка «Deposit» на банері → каса, вкладка Deposit: форма партнера заповнена в EUR (картка, 100 EUR, мін. сума 5 EUR). «ОПЛАТИТИ» — екран успіху каси у тому ж блоці, з вкладками: «+105.00 EUR added» (депозит 100 + бонус 5), баланс 1 124 → 1 229 EUR, бонусу в меню немає. «Back to home» → головна з попапом. Тексти — чернетка, на вичитку.',
    Component: () => <DepositStep />,
  },
  {
    id: 'deposit-success',
    section: DEPOSIT,
    label: 'Депозит успішний',
    note: 'Після «ОПЛАТИТИ»: у тому ж блоці каси з вкладками — галочка, «+105.00 EUR added» (депозит 100 + бонус 5), «Deposit successful · Visa · #2301661-5521». Баланс 1 229 EUR, бонусу в меню немає. «Back to home» → головна з попапом, «Transaction history» → історія транзакцій.',
    Component: () => <DepositStep paid />,
  },
  {
    id: 'success-home',
    section: SUCCESS,
    label: 'Головна · бонус нараховано',
    note: 'Після «Back to home» — головна з балансом 1 229 EUR і попапом «Bonus received!»: подарунок, 5.00 EUR готовий до використання, умови — у My Bonuses (gg.bet), «Play» закриває попап.',
    Component: SuccessHomeStep,
  },
  {
    id: 'withdraw-profile',
    section: WITHDRAW,
    label: 'Завершіть налаштування профілю',
    note: `Окремий екран, не частина основного флоу: вхід у виведення, поки пошту не підтверджено. Вікно «Complete profile setup» — логіка й тригери без змін;
під текстом — банер бонусу без «i» і без бейджів умов (деталі — на «Personal information»): «Confirm your email, then make a deposit…». «Complete profile» → «Personal information» (крок 3).
✕ закриває вікно, «Withdraw» відкриває знову. Сюди ж веде вкладка Withdraw у кроці «Депозит».`,
    Component: WithdrawProfileStep,
  },
  {
    id: 'late-sign-up',
    section: LATE_PHONE,
    label: 'Реєстрація поштою',
    note: `Країна зі списку, де телефон підтверджують лише після першого депозиту, — реєстрація поштою. Та сама форма, що у флоу «Реєстрація»:
пошта, пароль за правилами, промокод, валюта. «Sign up» → підтвердження пошти (без кроку вітального бонусу).`,
    Component: LateSignUpStep,
  },
  {
    id: 'late-confirm-email',
    section: LATE_PHONE,
    label: 'Підтвердження пошти',
    note: 'Екран «Email Confirmation» з введеною поштою, під нею — банер бонусу без бейджів умов. «Resend confirmation» — тост; «Check email» (лист відкрито, пошту підтверджено) чи ✕ → головна.',
    Component: LateConfirmEmailStep,
  },
  {
    id: 'late-email-home',
    section: LATE_PHONE,
    label: 'Головна · пошту підтверджено',
    note: 'Тост «Email confirmed» + «Your bonus awaits.» і «Continue» → «Personal information», де починається бонус за контакти; туди ж веде іконка профілю в шапці (anna_anna). Тост закривається сам, як інші.',
    Component: LateEmailHomeStep,
  },
  {
    id: 'late-phone-pi',
    section: LATE_PHONE,
    label: 'Телефон до депозиту',
    note: `Після іконки профілю на головній. Країна — Індія (+91); реєстрація поштою — її підтверджено; номера ще немає.
Поле телефону порожнє й редаговане (плейсхолдер — маска номера Індії), без «Confirm» і без примітки: номер можна ввести вже зараз.
Умови бейджами в порядку цього флоу: Email confirmed · Deposit · Phone. Кнопка банера — «Deposit» → каса. Тексти — чернетка, на вичитку.`,
    Component: () => <LatePhonePage initial={{ email: true }} noPhone />,
  },
  {
    id: 'late-phone-pi-filled',
    section: LATE_PHONE,
    label: 'Телефон введено до депозиту',
    note: `Номер +91 (98) 765 43210 введено, ще не збережено: у полі ✕ очищення. «Save changes» → поле блокується, під ним — примітка про депозит.
Порожній чи короткий номер — помилка під полем.`,
    Component: () => <LatePhonePage initial={{ email: true }} noPhone phoneDraft="(98) 765 43210" />,
  },
  {
    id: 'late-phone-pi-saved',
    section: LATE_PHONE,
    label: 'Телефон збережено до депозиту',
    note: `Після «Save changes»: тост «Changes saved», номер у заблокованому полі без «Confirm», під ним — «Make your first deposit to be able to confirm your phone number.».
Кнопка банера — «Deposit» → каса.`,
    Component: () => <LatePhonePage initial={{ email: true }} justSaved />,
  },
  {
    id: 'late-phone-deposit',
    section: LATE_PHONE,
    label: 'Депозит',
    note: 'Та сама каса: форма партнера в EUR (100 EUR, мін. сума 5 EUR). «ОПЛАТИТИ» — екран успіху.',
    Component: () => <DepositStep phoneAfterDeposit />,
  },
  {
    id: 'late-phone-deposit-success',
    section: LATE_PHONE,
    label: 'Депозит успішний',
    note: `«+100.00 EUR added» — лише депозит: бонусу ще немає, бо телефон не підтверджено; баланс 1 224 EUR, бонус у меню лишається.
«Back to home» — головна (бонусу ще немає, попапу теж).`,
    Component: () => <DepositStep phoneAfterDeposit paid />,
  },
  {
    id: 'late-phone-home',
    section: LATE_PHONE,
    label: 'Головна після депозиту',
    note: 'Після «Back to home»: головна з балансом 1 224 EUR, без попапу — бонус ще не нараховано. Тост «Deposit successful» · «Your bonus awaits.»: «Continue» → «Personal information», де збережений номер уже можна підтвердити. Також desktop: іконка профілю в шапці (anna_anna) → «Personal information», де збережений номер уже можна підтвердити. Mobile: «Menu» у Tab bar → меню профілю.',
    Component: LatePhoneHomeStep,
  },
  {
    id: 'late-phone-menu',
    section: LATE_PHONE,
    label: 'Меню профілю (mobile)',
    note: 'Mobile: «Menu» у Tab bar на головній — меню профілю (Organisms/Navigation/Profile menu), біля «Personal information» бонус 5.00 EUR. «Personal information» → збережений номер уже можна підтвердити; «Home» у Tab bar — назад на головну. Крок — для mobile-кадру студії.',
    Component: LatePhoneMenuStep,
  },
  {
    id: 'late-phone-after-deposit',
    section: LATE_PHONE,
    label: 'Після депозиту · телефон збережено',
    note: `Депозит є, номер +91 (98) 765 43210 збережено ще до депозиту: примітка зникла, у полі з'явився «Confirm», під ним — підказка про зміну.
Бейджі Email confirmed · Deposit made · Phone, на банері «Confirm phone». «Confirm» у полі чи на банері — вікно коду.`,
    Component: () => <LatePhonePage initial={{ email: true, deposit: true }} />,
  },
  {
    id: 'late-phone-code',
    section: LATE_PHONE,
    label: 'Код для телефону',
    note: 'Код із Viber чи SMS на +91 (98) 765 43210. Код 000000 — помилка, інші 6 цифр — усі умови виконано: попап бонусу тут же, на «Personal information».',
    Component: () => <LatePhonePage initial={{ email: true, deposit: true }} open="phone" />,
  },
  {
    id: 'late-phone-done',
    section: LATE_PHONE,
    label: 'Умови виконано',
    note: 'Попап «Bonus received!» на «Personal information»: 5.00 EUR готовий до використання, умови — у My Bonuses, «Play» закриває. Банера й бонусу в меню немає, баланс 1 229 EUR (депозит 100 + бонус 5).',
    Component: () => <LatePhonePage initial={{ phone: true, email: true, deposit: true }} />,
  },
  {
    id: 'intl-phone',
    section: INTL_PHONE,
    label: 'Міжнародний номер',
    note: `Країна гравця заборонена для коду (US, NL, RU) чи невідома: у полі телефону замість прапора — глобус, коду й маски немає.
Плейсхолдер «+XXX XXXXXXXXX»: гравець вводить «+», код країни й номер сам (до 15 цифр). Країну можна обрати й зі списку — тоді код і маска підставляються, як завжди.
Реєстрація поштою — її підтверджено, номера ще немає.`,
    Component: () => <BonusContactsPage initial={{ email: true }} noPhone country="intl" />,
  },
  {
    id: 'intl-phone-filled',
    section: INTL_PHONE,
    label: 'Міжнародний номер введено',
    note: 'Номер +1 202 555 0123 введено одним рядком: «+» і цифри без роздільників (формат країни невідомий). «Save changes» → поле блокується, у ньому «Confirm» → код на цей номер.',
    Component: () => <BonusContactsPage initial={{ email: true }} noPhone phoneDraft="+12025550123" country="intl" />,
  },
  {
    id: 'two-fa',
    section: TWO_FA,
    label: '2FA доступна',
    note: `Окремий екран, не частина флоу бонусу: телефон і пошту підтверджено, 2FA ще не ввімкнено. Під кожним контактом, після підказки про зміну, —
Callout mini success із замком: «2FA via SMS / email is now available. Enable it to protect your account.» «Enable it» → «Security», де вмикають 2FA.`,
    Component: TwoFaStep,
  },
  {
    id: 'gift-animation',
    section: IDEAS,
    label: 'Анімація подарунка: 3 варіанти',
    note: `Ідея: подарунок на банері відкривається, у коробці — монети, виринає монета бонусу. Три варіанти в коді — сяйво й сума, струс і вибух, конфеті-дощ.
Анімацію запускає кнопка «Запустити»; коробка й кришка — окремі шари з Higgsfield. Із «зменшити рух» у системі анімації вимкнено. Не частина флоу — на обговорення.`,
    Component: () => <GiftAnimationsPage amount={money(BONUS)} />,
  },
  {
    id: 'gift-lottie',
    section: HANDOFF,
    label: 'Анімація подарунка · Lottie',
    note: `Для розробки: gift-open.json — відкриття подарунка (варіант «Струс і вибух»), один файл для вебу, Android та iOS. Перегляд по кадрах,
кнопка «Скачати», таймлайн, правила вбудовування й код для кожної платформи. Файл збирає scripts/gift-lottie.mjs.`,
    Component: GiftLottieHandoffPage,
  },
];
