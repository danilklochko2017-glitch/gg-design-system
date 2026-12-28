'use client';

import {
  ActionGroup,
  BalancePreholdIllustration,
  Button,
  CalloutMini,
  Icons,
  Modal,
  ScrollArea,
  Tabs,
  TimerBig,
  TimerSmall,
  Tooltip,
} from '@gg/ui';
import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { money, pendingHeader, type Funds } from '../cashbox/Balance';
import { useFlow, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';

// GGPROD-15016 (епік GGBET-6486 «Deposit Boosting»): верифікований гравець без депозиту — через X часу після верифікації
// модалка-заклик до першого депозиту. Окремо (лише UA) — кошти на прехолді: замість основної модалки — «підтвердь картку».
// Модалка — за прикладом Figma VjfOHuiJXco5CZTkCHush1 62:20702 («Welcome bonus»): заголовок «Get a welcome bonus on your first deposit!» з «i»,
// ряд із чотирьох карток сходинок (кубок, «Deposit from 500 UAH», «100% + 75 FS») з прокруткою, зелена «Activate and deposit».
// Кубки — Figma 75:14606 (діамантовий, золотий, срібний, бронзовий — від найбільшої сходинки до найменшої). Вкладок депозитів немає (11.12.2026):
// модалка показує лише поточний депозит гравця — «first deposit», далі «second deposit» і т. д. (у прототипі — 1–3).
// «i» — одразу за заголовком (правило екранів), у підказці — «How to play»; тексти без капсу; напрямок ще не обрано — перемикач Casino / Betting (Tabs segment); закрити — ✕.
// Перші 3 години (референс дизайнера) — підвищений бонус першого депозиту: у картці бейдж «Limited offer», новий бонус і закреслений звичайний; над картками — один таймер 3 годин; після 3 годин — звичайні значення промосторінки.
// Сходинки — з промосторінок ggbet.ua/casino-welcome-bonus і /betting-welcome-bonus (10.12.2026). Поки лише веб; iOS / Android — після апруву.

export type Direction = 'casino' | 'betting';
type Lang = 'en' | 'uk';
/** offer — перші 3 години: підвищення з таймером у картках; expired — 3 год минули, звичайні значення. */
type Variant = 'offer' | 'expired';

export interface Tier {
  /** Мінімальний депозит, UAH. */
  min: number;
  bonus: Record<Lang, string>;
  /** Підвищений бонус перших 3 годин («Limited offer»); звичайний bonus тоді — закреслений. */
  boost?: Record<Lang, string>;
  /** Кубок сходинки (Figma 75:14606). */
  img: string;
}

/** Номер депозиту, який показує модалка: у цьому флоу — приклади 1–3, 4-й — у GGPROD-15192. */
export type Deposit = 1 | 2 | 3 | 4;

interface DirectionInfo {
  label: Record<Lang, string>;
  title: Record<Lang, string>;
  /** Скільки депозитів з бонусом (для «How to play»). */
  total: number;
  /** Сходинки за номером депозиту — по чотири, від найбільшої. */
  deposits: Record<Deposit, Tier[]>;
}

const fs = (pct: number, n: number): Record<Lang, string> => ({ en: `${pct}% + ${n} FS`, uk: `${pct}% + ${n} ФС` });
const pct = (p: number): Record<Lang, string> => ({ en: `${p}% bonus`, uk: `Бонус ${p}%` });

/** Кубки за місцем сходинки: діамантовий — найбільша, далі золотий, срібний, бронзовий. */
const CUPS = ['diamond', 'gold', 'silver', 'bronze'].map((c) => `/core/bonus/cup-${c}.png`);

/**
 * Чотири сходинки депозиту з кубками за порядком. Перші 3 години — +50 п. п. до відсотка лише в 1-му депозиті
 * (референс дизайнера: 150% → 200%, 140% → 190%); у 2-му й далі — звичайні бонуси без «LIMITED OFFER».
 */
/** Підвищення перших 3 годин, п. п. до відсотка. */
const BOOST_PP = 50;

const ladder = (boosted: boolean, tiers: [number, number, (p: number) => Record<Lang, string>][]): Tier[] =>
  tiers.map(([min, p, label], i) => ({ min, bonus: label(p), boost: boosted ? label(p + BOOST_PP) : undefined, img: CUPS[i]! }));

const cas = (n: number) => (p: number) => fs(p, n);

/**
 * Казино: 1-й депозит — чотири верхні сходинки промосторінки (5 000 / 1 000 / 500 / 200).
 * 2-й, 3-й і 4-й — однакові (на промосторінці 2–5-й депозит — одна картка): верхня — картка промосторінки, решта — УМОВНО.
 */
const CASINO: Record<Deposit, Tier[]> = {
  1: ladder(true, [
    [5000, 150, cas(125)],
    [1000, 140, cas(100)],
    [500, 125, cas(75)],
    [200, 110, cas(50)],
  ]),
  2: ladder(false, [
    [2000, 140, cas(100)],
    [1000, 125, cas(75)],
    [500, 110, cas(50)],
    [200, 100, cas(25)],
  ]),
  3: ladder(false, [
    [2000, 140, cas(100)],
    [1000, 125, cas(75)],
    [500, 110, cas(50)],
    [200, 100, cas(25)],
  ]),
  4: ladder(false, [
    [2000, 140, cas(100)],
    [1000, 125, cas(75)],
    [500, 110, cas(50)],
    [200, 100, cas(25)],
  ]),
};

/** Ставки: 1-й депозит — чотири сходинки промосторінки; 2-й і 3-й — УМОВНО, 4-й — поки копія 3-го (справжні умови довші, чекаємо сторінку Confluence). Підвищення 1-го депозиту +50 п. п. — УМОВНО, за аналогією з казино. */
const BETTING: Record<Deposit, Tier[]> = {
  1: ladder(true, [
    [7000, 200, pct],
    [2000, 150, pct],
    [500, 125, pct],
    [200, 100, pct],
  ]),
  2: ladder(false, [
    [7000, 150, pct],
    [2000, 125, pct],
    [500, 100, pct],
    [200, 90, pct],
  ]),
  3: ladder(false, [
    [7000, 125, pct],
    [2000, 100, pct],
    [500, 90, pct],
    [200, 75, pct],
  ]),
  4: ladder(false, [
    [7000, 125, pct],
    [2000, 100, pct],
    [500, 90, pct],
    [200, 75, pct],
  ]),
};

export const DIRECTIONS: Record<Direction, DirectionInfo> = {
  casino: { label: { en: 'Casino', uk: 'Казино' }, title: { en: 'Casino welcome bonus', uk: 'Вітальний бонус казино' }, total: 7, deposits: CASINO },
  betting: { label: { en: 'Betting', uk: 'Ставки' }, title: { en: 'Betting welcome bonus', uk: 'Вітальний бонус на ставки' }, total: 5, deposits: BETTING },
};

export const ORDER: Direction[] = ['casino', 'betting'];

const NBSP = String.fromCharCode(0xa0);
/** Сума без копійок у форматі шапки: «1 000 UAH». */
export const uah = (n: number) => `${n.toLocaleString('en-US').replace(/,/g, NBSP)}${NBSP}UAH`;

/** Порядковий номер депозиту в заголовку: «first deposit» → «second deposit» → … */
export const ORDINAL: Record<Lang, Record<Deposit, string>> = {
  en: { 1: 'first', 2: 'second', 3: 'third', 4: 'fourth' },
  uk: { 1: 'перший', 2: 'другий', 3: 'третій', 4: 'четвертий' },
};

const COPY = {
  en: {
    title: (n: Deposit) => `Get a welcome bonus on your ${ORDINAL.en[n]} deposit!`,
    // Коментар Олі (14.12): пояснити, що обирається і від чого залежить бонус.
    pick: 'Pick a direction.',
    text: 'Your bonus depends on your deposit amount: the more you deposit, the more you get.',
    terms: 'Welcome bonus',
    howTo: 'How to play:',
    steps: (total: number) => [
      ['Sign up.', 'Create an account to get the welcome bonus.'],
      ['Activate and deposit.', 'Turn on the bonus and make a deposit. The reward amount will match your deposit amount.'],
      ['Get your bonus.', `Get up to ${total} deposit bonuses and track them in “My bonuses” in your casino bonuses.`],
    ],
    directions: 'Bonus direction',
    from: 'Deposit from',
    timer: 'Boosted bonus ends in',
    after: 'After that, the bonus drops to the standard one.',
    units: { days: 'Days', hours: 'Hrs', minutes: 'Min', seconds: 'Sec' },
    limited: 'Limited offer',
    // Коментар Олі (14.12): підписати, що закреслене — бонус після таймера; без тривалості — вона може бути різною.
    old: 'Standard:',
    expired: 'Your first-hours offer has ended. Here are the current conditions.',
    activate: (d: Direction) => (d === 'casino' ? 'Activate casino bonus' : 'Activate betting bonus'),
    close: 'Close',
    back: 'Back',
    prev: 'Previous bonuses',
    next: 'Next bonuses',
  },
  uk: {
    title: (n: Deposit) => `Отримай вітальний бонус на ${ORDINAL.uk[n]} депозит!`,
    pick: 'Обери напрямок.',
    text: 'Бонус залежить від суми депозиту: що більший депозит, то більший бонус.',
    terms: 'Вітальний бонус',
    howTo: 'Як грати:',
    steps: (total: number) => [
      ['Зареєструйтесь.', 'Створіть обліковий запис, щоб отримати вітальний бонус.'],
      ['Активуйте та внесіть депозит.', 'Увімкніть бонус і зробіть депозит. Сума винагороди відповідатиме сумі вашого депозиту.'],
      ['Отримайте свій бонус.', `Отримайте до ${total} бонусів на депозит і відстежуйте їх у розділі «Мої бонуси» у ваших бонусах казино.`],
    ],
    directions: 'Напрямок бонусу',
    from: 'Депозит від',
    timer: 'Покращений бонус діє ще',
    after: 'Потім бонус зменшиться до стандартного.',
    units: { days: 'Днів', hours: 'Год', minutes: 'Хв', seconds: 'Сек' },
    limited: 'Обмежена пропозиція',
    old: 'Стандартний:',
    expired: 'Пропозиція перших годин завершилась. Ось актуальні умови.',
    activate: (d: Direction) => (d === 'casino' ? 'Активувати бонус казино' : 'Активувати бонус на ставки'),
    close: 'Закрити',
    back: 'Назад',
    prev: 'Попередні бонуси',
    next: 'Наступні бонуси',
  },
} as const;

/** Вміст модалки: текст (і підказка) → перемикач → картки, усе через 16 — як між картками. */
const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
`;

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
`;

/** Заголовок з «i» одразу за текстом; «i» — у слоті заввишки як рядок. */
const TitleRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
`;

const Lead = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Перемикач Casino / Betting і ряд карток — 16 між ними, як між картками. */
export const Offers = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
`;

const Row = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['16']};
`;

/**
 * Картка сходинки за прикладом: картинка 90, «Deposit from» S-12 з сумою strong, бонус L-16 strong.
 * * З підвищенням (референс дизайнера) — стрічка «Limited offer» на верхньому краї, таймер, а звичайний бонус закреслений під новим.
 * Ширина 200, як у прикладі (таймер тепер один над рядом).
 */
const TierCard = styled.div`
  position: relative;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};
  width: calc(${({ theme }) => theme.size['40']} * 5);
  padding: ${({ theme }) => theme.size['16']};

  /* Під стрічкою «LIMITED OFFER» — 32 згори (стрічка 18 + 14). */
  &[data-boost] {
    padding-top: ${({ theme }) => theme.size['32']};
  }

  /* Без кубка (GGPROD-15192) — лише текст, картка нижча: 12 згори й знизу. */
  &[data-plain] {
    padding-block: ${({ theme }) => theme.size['12']};
  }
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['raised-2']};
  text-align: center;

  img {
    width: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['10']});
    height: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['10']});
    border-radius: ${({ theme }) => theme.rounded.s};
    object-fit: cover;
  }

  p {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }

  b {
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }

  strong {
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
    color: ${({ theme }) => theme.content.usual.accent};
  }
`;

/**
 * Стрічка «LIMITED OFFER» — копія Figma 62:20828 (label, вектор 103×18): трапеція на верхньому краї картки по центру,
 * скоси по 10% ширини, фон marker brand, текст білий caption 10 strong, рядок 16, великими літерами — за вимогою дизайнера (відхилення від правила «без капсу»).
 */
const Ribbon = styled.span`
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  height: ${({ theme }) => theme.size['18']};
  padding: 0 ${({ theme }) => theme.size['14']};
  clip-path: polygon(0 0, 100% 0, 90% 100%, 10% 100%);
  background: ${({ theme }) => theme.bg.marker.feedback.brand};
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.caption['10-strong']};
  text-transform: uppercase;
  white-space: nowrap;
`;

/**
 * Спільний таймер 3 годин над рядом карток (коментар Олі, 14.12: один таймер замість чотирьох):
 * підкладка raised-2 (як картки), ліворуч — «Boosted bonus ends in» і пояснення, що закреслене — стандартний бонус після 3 годин; праворуч — TimerBig brand, щоб відлік був помітним.
 */
const TimerRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['12']} ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['raised-2']};

  p {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
    color: ${({ theme }) => theme.content.usual.accent};
  }

  /* Лише пояснення під підписом — не чіпати комірки таймера. */
  > div:first-child > span {
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

/** Текст картки: «Deposit from» → 4 → бонус → закреслений звичайний впритул під ним. */
const CardText = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;

  p {
    margin-bottom: ${({ theme }) => theme.size['4']};
  }

  /* Без бонусу під підписом (варіант B з підвищенням) — без відступу, щоб над блоком було рівно 16, як під ним. */
  p:last-child {
    margin-bottom: 0;
  }

  small {
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

/** «How to play» у підказці «i»: підпис і нумерований список, початок кроку — strong. */
const HowTo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};

  p {
    margin: 0;
  }

  ol {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.size['8']};
    margin: 0;
    padding-left: ${({ theme }) => theme.size['16']};
  }
`;

/** Головна під модалкою: гравець без депозиту, баланс 0; на прехолді — іконка й розбивка в шапці. */
function Home({ pending = 0 }: { pending?: number }) {
  const funds: Funds = { real: 0, pendingCredit: pending, pendingWithdrawal: 0, casino: 0, betting: 0, insta: 0 };
  return <HomePage balance={money(pending)} headerProps={pending > 0 ? pendingHeader(funds, true) : {}} />;
}

/** Картка сходинки: кубок, «Deposit from», бонус; з підвищенням — стрічка «LIMITED OFFER» і закреслений звичайний бонус (таймер — один над рядом). */
function BonusCard({ tier: t, lang, boost, cup = true }: { tier: Tier; lang: Lang; boost: boolean; cup?: boolean }) {
  const c = COPY[lang];
  const up = boost && t.boost;
  return (
    <TierCard data-boost={up ? '' : undefined} data-plain={cup ? undefined : ''}>
      {up && <Ribbon>{c.limited}</Ribbon>}
      {cup && <img src={t.img} alt="" />}
      <CardText>
        <p>
          {c.from} <b>{uah(t.min)}</b>
        </p>
        <strong>{up ? t.boost![lang] : t.bonus[lang]}</strong>
        {up && (
          <small>
            {c.old} <s>{t.bonus[lang]}</s>
          </small>
        )}
      </CardText>
    </TierCard>
  );
}

/**
 * Ряд із чотирьох карток сходинок депозиту — горизонтальна прокрутка зі стрілками, як слайдер у прикладі.
 * boost — підвищення ще діє: стрічка й закреслений звичайний бонус; cups — кубки в картках (GGPROD-15192 — без них).
 */
export function Tiers({ tiers, lang, boost, cups = true }: { tiers: Tier[]; lang: Lang; boost: boolean; cups?: boolean }) {
  const c = COPY[lang];
  return (
    <ScrollArea direction="horizontal" fade="s" arrows prevLabel={c.prev} nextLabel={c.next}>
      <Row>
        {tiers.map((t) => (
          <BonusCard key={t.min} tier={t} lang={lang} boost={boost} cup={cups} />
        ))}
      </Row>
    </ScrollArea>
  );
}

/**
 * «i» з «How to play» вітального бонусу. Модалка при відкритті ставить фокус на першу кнопку — це «i», і підказка відкривалась би одразу.
 * Тому підказка керована й відкривається лише після першої дії гравця (рух миші, дотик, клавіша): наведення чи Tab.
 */
function TermsInfo({ lang, total }: { lang: Lang; total: number }) {
  const c = COPY[lang];
  const [open, setOpen] = useState(false);
  const armed = useRef(false);
  useEffect(() => {
    const arm = () => {
      armed.current = true;
    };
    // Перехоплення (capture) — щоб позначка стала раніше, ніж підказка отримає наведення.
    const events = ['pointerover', 'pointerdown', 'keydown'] as const;
    events.forEach((e) => window.addEventListener(e, arm, { capture: true, once: true }));
    return () => events.forEach((e) => window.removeEventListener(e, arm, { capture: true }));
  }, []);
  return (
    <Tooltip
      open={open}
      onOpenChange={(next) => setOpen(next && armed.current)}
      closeLabel={c.close}
      title={c.terms}
      content={
        <HowTo>
          <p>{c.howTo}</p>
          <ol>
            {c.steps(total).map(([lead, text]) => (
              <li key={lead}>
                <strong>{lead}</strong> {text}
              </li>
            ))}
          </ol>
        </HowTo>
      }
      side="bottom"
      align="start"
    >
      <Button variant="tertiary" size="md" icon={<Icons.InfoIcon />} aria-label={c.terms} />
    </Tooltip>
  );
}

/**
 * Модалка мотивації за прикладом. fixed — напрямок уже обрано раніше: без перемикача Casino / Betting.
 * onClose — що зробити після закриття (GGPROD-15256: лишитись на екрані з віджетом); endsAt — спільний з віджетом кінець відліку.
 * deposit — поточний депозит гравця: заголовок «first / second / third deposit» і чотири сходинки цього депозиту. Зелена «Activate and deposit» (каса — поза задачею, у прототипі закриває модалку); ✕ — закрити.
 */
export function MotivationModal({
  variant,
  fixed,
  lang = 'en',
  deposit = 1,
  onClose,
  endsAt: sharedEnd,
}: {
  variant: Variant;
  fixed?: Direction;
  lang?: Lang;
  deposit?: Deposit;
  onClose?: () => void;
  endsAt?: number;
}) {
  const { go } = useFlow();
  const close = onClose ?? (() => go(lang === 'uk' ? 'uk-closed' : 'closed'));
  const [direction, setDirection] = useState<Direction>(fixed ?? 'casino');
  // Кінець 3 годин від показу (у прототипі — від відкриття кроку, мінус кілька хвилин, щоб було видно відлік); один на всі картки.
  const [ownEnd] = useState(() => Date.now() + (2 * 60 + 59) * 60 * 1000 + 36 * 1000);
  const endsAt = sharedEnd ?? ownEnd;
  const boost = variant !== 'expired';
  const d = DIRECTIONS[direction];
  const c = COPY[lang];

  return (
    <Modal
      open
      onClose={close}
      size="lg"
      title={
        <TitleRow>
          {c.title(deposit)}
          <TermsInfo lang={lang} total={d.total} />
        </TitleRow>
      }
      closeLabel={c.close}
      backLabel={c.back}
      actions={
        <ActionGroup
          align="vertical-centred"
          primary={{
            label: c.activate(direction),
            finance: true,
            // Каса — поза задачею: у прототипі кнопка закриває модалку.
            onClick: close,
          }}
        />
      }
    >
      <Content>
        <Stack>
          <Lead>{fixed ? c.text : `${c.pick} ${c.text}`}</Lead>
          {variant === 'expired' && <CalloutMini variant="info">{c.expired}</CalloutMini>}
        </Stack>
        <Offers>
          {!fixed && (
            <Tabs
              variant="segment"
              aria-label={c.directions}
              value={direction}
              onChange={(v) => setDirection(v as Direction)}
              items={ORDER.map((id) => ({ value: id, label: DIRECTIONS[id].label[lang] }))}
            />
          )}
          {boost && d.deposits[deposit].some((t) => t.boost) && (
            <TimerRow>
              <div>
                <p>{c.timer}</p>
                <span>{c.after}</span>
              </div>
              <TimerBig endsAt={endsAt} units={['hours', 'minutes', 'seconds']} labels={c.units} color="brand" />
            </TimerRow>
          )}
          <Tiers tiers={d.deposits[deposit]} lang={lang} boost={boost} />
        </Offers>
      </Content>
    </Modal>
  );
}

const motivationStep = (variant: Variant, fixed?: Direction, lang: Lang = 'en', deposit: Deposit = 1) =>
  function MotivationStep() {
    return (
      <>
        <Home />
        <MotivationModal variant={variant} fixed={fixed} lang={lang} deposit={deposit} />
      </>
    );
  };

/** Закрили модалку — головна без неї. */
const closedStep = () => <Home />;

// ——— Варіант B: інші рішення для тих самих 4 коментарів Олі (14.12) ———
// Модалка та сама (кубки, поточний депозит, «i» з How to play, перемикач, ряд карток зі стрічкою), змінено лише відповіді на коментарі:
// 1. «Що тут обирається» — той самий текст «Pick a direction. Your bonus depends…», але одразу над перемикачем (пояснення там, де дія).
// 2. Спільний таймер — не окремий блок, а пігулка в рядку підпису над картками: «Boosted bonus ends in ⏱ 02h 59m 12s»;
//    що потім бонус стандартний — видно з розділення в картці.
// 3. Персоналізована кнопка — про результат, коротко: «Get casino bonus» / «Get betting bonus».
// 4. Що закреслене — розділення в картці (варіант Олі): «Your bonus now» на brand-subtle, нижче дрібно «After the timer: 150%…».

const COPY_B = {
  en: {
    subtitle: (n: Deposit) => `You’ve been with us for a while — now is the perfect time for your ${ORDINAL.en[n]} deposit.`,
    stripStart: 'Boosted bonus ends in',
    boosted: 'Your bonus now',
    standard: 'After the timer:',
    get: (d: Direction) => (d === 'casino' ? 'Get casino bonus' : 'Get betting bonus'),
  },
  uk: {
    subtitle: (n: Deposit) => `Ти вже давно з нами — зараз ідеальний час на твій ${ORDINAL.uk[n]} депозит.`,
    stripStart: 'Покращений бонус діє ще',
    boosted: 'Твій бонус зараз',
    standard: 'Після таймера:',
    get: (d: Direction) => (d === 'casino' ? 'Отримати бонус казино' : 'Отримати бонус на ставки'),
  },
} as const;

/** Підпис і елемент під ним — 8. */
const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Підпис над картками ліворуч і таймер праворуч — один рядок; на вузькому — переноситься. */
const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Таймер праворуч від підпису: «Boosted bonus ends in» і пігулка; що потім — показує розділення Standard у картці. */
const Strip = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Розділення в картці: «Boosted» і новий бонус, роздільник, «Standard» і звичайний. */
const Split = styled.div`
  align-self: stretch;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};

  /* «Твій бонус зараз»: brand-subtle — виграш виділено. */
  > div {
    align-self: stretch;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({ theme }) => theme.size['4']};
    padding: ${({ theme }) => theme.size['8']};
    border-radius: ${({ theme }) => theme.rounded.s};
    background: ${({ theme }) => theme.bg.marker.feedback['brand-subtle']};
  }

  > div > span {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['4']};
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
    color: ${({ theme }) => theme.content.usual.brand};
  }

  strong {
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
    color: ${({ theme }) => theme.content.usual.accent};
  }

  /* Стандарт — дрібно й приглушено: бонус після таймера. */
  > small {
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

/** Картка варіанта B: як BonusCard, але з підвищенням — розділення «Boosted / Standard» замість закресленого. */
function BonusCardB({ tier: t, lang, boost }: { tier: Tier; lang: Lang; boost: boolean }) {
  const c = COPY[lang];
  const b = COPY_B[lang];
  const up = boost && t.boost;
  return (
    <TierCard data-boost={up ? '' : undefined}>
      {up && <Ribbon>{c.limited}</Ribbon>}
      <img src={t.img} alt="" />
      <CardText>
        <p>
          {c.from} <b>{uah(t.min)}</b>
        </p>
        {!up && <strong>{t.bonus[lang]}</strong>}
      </CardText>
      {up && (
        <Split>
          <div>
            <span>
              {b.boosted}
            </span>
            <strong>{t.boost![lang]}</strong>
          </div>
          <small>
            {b.standard} {t.bonus[lang]}
          </small>
        </Split>
      )}
    </TierCard>
  );
}

/** Варіант B модалки: ті самі частини, інші відповіді на коментарі — підписи біля елементів, смуга з таймером у реченні, «Get … bonus», розділення в картці. */
function MotivationModalB({ variant, fixed, lang = 'en', deposit = 1 }: { variant: Variant; fixed?: Direction; lang?: Lang; deposit?: Deposit }) {
  const { go } = useFlow();
  const [direction, setDirection] = useState<Direction>(fixed ?? 'casino');
  const [endsAt] = useState(() => Date.now() + (2 * 60 + 59) * 60 * 1000 + 36 * 1000);
  const boost = variant !== 'expired';
  const d = DIRECTIONS[direction];
  const tiers = d.deposits[deposit];
  const c = COPY[lang];
  const b = COPY_B[lang];
  const close = () => go(lang === 'uk' ? 'uk-b-closed' : 'b-closed');

  return (
    <Modal
      open
      onClose={close}
      size="lg"
      title={
        <TitleRow>
          {c.title(deposit)}
          <TermsInfo lang={lang} total={d.total} />
        </TitleRow>
      }
      subtitle={b.subtitle(deposit)}
      closeLabel={c.close}
      backLabel={c.back}
      actions={<ActionGroup align="vertical-centred" primary={{ label: b.get(direction), finance: true, onClick: close }} />}
    >
      <Content>
        {variant === 'expired' && <CalloutMini variant="info">{c.expired}</CalloutMini>}
        {!fixed && (
          <Field>
            <Lead>{`${c.pick} ${c.text}`}</Lead>
            <Tabs
              variant="segment"
              aria-label={c.directions}
              value={direction}
              onChange={(v) => setDirection(v as Direction)}
              items={ORDER.map((id) => ({ value: id, label: DIRECTIONS[id].label[lang] }))}
            />
          </Field>
        )}
        <Field>
          <Head>
            {fixed && <Lead>{c.text}</Lead>}
            {boost && tiers.some((t) => t.boost) && (
              <Strip>
                <span>{b.stripStart}</span>
                <TimerSmall endsAt={endsAt} units={['hours', 'minutes', 'seconds']} />
              </Strip>
            )}
          </Head>
          <ScrollArea direction="horizontal" fade="s" arrows prevLabel={c.prev} nextLabel={c.next}>
            <Row>
              {tiers.map((t) => (
                <BonusCardB key={t.min} tier={t} lang={lang} boost={boost} />
              ))}
            </Row>
          </ScrollArea>
        </Field>
      </Content>
    </Modal>
  );
}

const motivationStepB = (variant: Variant, fixed?: Direction, lang: Lang = 'en', deposit: Deposit = 1) =>
  function MotivationStepB() {
    return (
      <>
        <Home />
        <MotivationModalB variant={variant} fixed={fixed} lang={lang} deposit={deposit} />
      </>
    );
  };

// ——— Прехолд (лише UA) ———

const HOLD = {
  en: {
    title: 'Almost there — your bonus is waiting!',
    text: (n: number) => `Confirm your card to complete the ${uah(n)} deposit.`,
    confirm: 'Confirm card',
    close: 'Close',
    back: 'Back',
  },
  uk: {
    title: 'Ще трохи, і ти отримаєш свій бонус!',
    text: (n: number) => `Підтвердь картку, щоб завершити поповнення на ${uah(n)}.`,
    confirm: 'Підтвердити картку',
    close: 'Закрити',
    back: 'Назад',
  },
};

/** Тестово: перший депозит 1 000 UAH з непідтвердженої картки, напрямок — казино, сходинка «від 1 000 UAH» (золотий кубок). */
const HOLD_SUM = 1000;
const HOLD_TIER = CASINO[1].find((t) => t.min <= HOLD_SUM)!;

/** Вміст модалки прехолду: горизонтальна картка бонусу обраного депозиту на всю ширину (текст — у підзаголовку). */
const HoldBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};

  /* Картка горизонтальна й щільна: відступи 12, кубок 48 ліворуч, текст ліворуч вирівняний. */
  ${TierCard} {
    width: auto;
    flex-direction: row;
    gap: ${({ theme }) => theme.size['12']};
    padding: ${({ theme }) => theme.size['12']};
    text-align: left;

    img {
      width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
      height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
    }
  }

  ${CardText} {
    align-items: flex-start;
  }
`;

/** Ілюстрація прехолду в слоті large-image. */
const Art = styled.div`
  display: grid;
  place-items: center;

  && img {
    width: calc(${({ theme }) => theme.size['40']} * 6 + ${({ theme }) => theme.size['12']});
    max-width: 100%;
    height: auto;

    ${({ theme }) => theme.media.md} {
      width: calc(${({ theme }) => theme.size['40']} * 8);
    }
  }
`;

/** Модалка прехолду: без вибору напрямку; текст — у підзаголовку, у вмісті — картка бонусу, який прийде (картка сходинки з кубком, без підвищення); одна дія — Primary «Confirm card», ✕ — закрити. */
function HoldModal({ lang = 'en' }: { lang?: Lang }) {
  const [open, setOpen] = useState(true);
  const h = HOLD[lang];
  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      media={
        <Art>
          <img src={BalancePreholdIllustration} alt="" />
        </Art>
      }
      mediaSize="large"
      mediaHug
      title={h.title}
      subtitle={h.text(HOLD_SUM)}
      closeLabel={h.close}
      backLabel={h.back}
      actions={<ActionGroup divider={false} primary={{ label: h.confirm, onClick: () => setOpen(false) }} />}
    >
      <HoldBody>
        <BonusCard tier={HOLD_TIER} lang={lang} boost={false} />
      </HoldBody>
    </Modal>
  );
}

const holdStep = (lang: Lang) =>
  function HoldStep() {
    return (
      <>
        <Home pending={HOLD_SUM} />
        <HoldModal lang={lang} />
      </>
    );
  };

const EN = 'Модалка · EN';
const UK = 'Модалка · UA';
const HOLD_SECTION = 'Прехолд · лише UA';
const VARIANT_B = 'Варіант B · інші рішення правок · EN';
const VARIANT_B_UK = 'Варіант B · інші рішення правок · UA';

/** Кроки в порядку шляху гравця: пропозиція 3 годин (депозити 1–3), після 3 годин; потім UA-тексти; окремо — прехолд. */
export const steps: FlowStep[] = [
  {
    id: 'a-choose',
    section: EN,
    label: '1-й депозит · напрямок не обрано',
    note: 'Верифікований, без депозиту, минуло X часу від верифікації. За прикладом Figma 62:20702: заголовок «…on your first deposit!» з «i» (How to play), чотири картки сходинок з кубками (Figma 75:14606) «Deposit from → бонус». Над ними — перемикач Casino / Betting. Перші 3 години: «LIMITED OFFER», підвищений бонус (+50 п. п.) і закреслений звичайний, над картками — один таймер 3 годин з поясненням, що закреслене — стандартний бонус після них. Кнопка — «Activate casino / betting bonus» за напрямком; вона й ✕ закривають модалку.',
    Component: motivationStep('offer'),
  },
  {
    id: 'second',
    section: EN,
    label: '2-й депозит',
    note: 'Після першого депозиту — «…on your second deposit!», чотири сходинки 2-го депозиту без підвищення. Значення нижчих сходинок — умовні.',
    Component: motivationStep('offer', undefined, 'en', 2),
  },
  {
    id: 'third',
    section: EN,
    label: '3-й депозит',
    note: '«…on your third deposit!» — далі так само до 7-го (казино) / 5-го (ставки). Значення — умовні.',
    Component: motivationStep('offer', undefined, 'en', 3),
  },
  { id: 'a-casino', section: EN, label: '1-й депозит · уже обрав казино', note: 'Напрямок обрано раніше — без перемикача.', Component: motivationStep('offer', 'casino') },
  {
    id: 'a-betting',
    section: EN,
    label: '1-й депозит · уже обрав ставки',
    note: 'Без перемикача. Підвищення ставок — умовне, за аналогією з казино.',
    Component: motivationStep('offer', 'betting'),
  },
  {
    id: 'expired',
    section: EN,
    label: 'Після 3 годин · умови змінились',
    note: 'Минули 3 год: без таймера, підказка, що пропозиція перших годин завершилась. Сходинки — звичайні значення промосторінки (без підвищення й бейджа).',
    Component: motivationStep('expired'),
  },
  { id: 'closed', section: EN, label: 'Закрили модалку', note: '✕ — головна без модалки.', Component: closedStep },
  { id: 'uk-a-choose', section: UK, label: '1-й депозит · напрямок не обрано', note: 'Тексти модалки українською (чернетка).', Component: motivationStep('offer', undefined, 'uk') },
  { id: 'uk-second', section: UK, label: '2-й депозит', Component: motivationStep('offer', undefined, 'uk', 2) },
  { id: 'uk-third', section: UK, label: '3-й депозит', Component: motivationStep('offer', undefined, 'uk', 3) },
  { id: 'uk-a-casino', section: UK, label: '1-й депозит · уже обрав казино', Component: motivationStep('offer', 'casino', 'uk') },
  { id: 'uk-expired', section: UK, label: 'Після 3 годин · умови змінились', note: 'Звичайні значення промосторінки.', Component: motivationStep('expired', undefined, 'uk') },
  { id: 'uk-closed', section: UK, label: 'Закрили модалку', Component: closedStep },
  {
    id: 'b-choose',
    section: VARIANT_B,
    label: '1-й депозит · напрямок не обрано',
    note: 'Ті самі 4 коментарі Олі — інші рішення: 1) текст «Pick a direction. Your bonus depends…» — одразу над перемикачем; 2) таймер — пігулка в рядку підпису над картками «Boosted bonus ends in ⏱ 02h 59m 12s»; 3) кнопка — «Get casino / betting bonus»; 4) у картці виділений блок «Your bonus now», нижче дрібно «After the timer: <звичайний>».',
    Component: motivationStepB('offer'),
  },
  { id: 'b-second', section: VARIANT_B, label: '2-й депозит', note: 'Без підвищення — без смуги, у картці один бонус.', Component: motivationStepB('offer', undefined, 'en', 2) },
  { id: 'b-casino', section: VARIANT_B, label: '1-й депозит · уже обрав казино', note: 'Без перемикача.', Component: motivationStepB('offer', 'casino') },
  { id: 'b-expired', section: VARIANT_B, label: 'Після 3 годин · умови змінились', Component: motivationStepB('expired') },
  { id: 'b-closed', section: VARIANT_B, label: 'Закрили модалку', Component: closedStep },
  { id: 'uk-b-choose', section: VARIANT_B_UK, label: '1-й депозит · напрямок не обрано', Component: motivationStepB('offer', undefined, 'uk') },
  { id: 'uk-b-second', section: VARIANT_B_UK, label: '2-й депозит', Component: motivationStepB('offer', undefined, 'uk', 2) },
  { id: 'uk-b-closed', section: VARIANT_B_UK, label: 'Закрили модалку', Component: closedStep },
  {
    id: 'hold',
    section: HOLD_SECTION,
    label: 'Кошти на прехолді · EN',
    note: 'Перший депозит 1 000 UAH ініційовано, картку не підтверджено — замість основної модалки, без вибору напрямку. У вмісті — текст і картка бонусу з кубком: казино, сходинка від 1 000 UAH; чи знатимемо його за сумою депозиту — питання до розробників.',
    Component: holdStep('en'),
  },
  { id: 'uk-hold', section: HOLD_SECTION, label: 'Кошти на прехолді · UA', note: 'Текст приблизний, остаточний узгоджується окремо.', Component: holdStep('uk') },
];
