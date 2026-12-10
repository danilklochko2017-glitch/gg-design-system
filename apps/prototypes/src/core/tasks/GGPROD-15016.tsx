'use client';

import { ActionGroup, BalancePreholdIllustration, BonusBanner, Button, CalloutMini, Icons, Modal, ScrollArea, Tabs, TimerBig, Tooltip, useToast } from '@gg/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { CabinetTitle } from '../cabinet/parts';
import { VerifyForm } from '../cabinet/PaymentMethods';
import { money, pendingHeader, type Funds } from '../cashbox/Balance';
import { DepositPage, DepositSuccess } from '../cashbox/Cashbox';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';
import { CabinetChrome } from '../shared';

// GGPROD-15016 (епік GGBET-6486 «Deposit Boosting»): верифікований гравець без депозиту — через X часу після верифікації
// модалка-заклик до першого депозиту → каса зі збереженим вибором. Окремо (лише UA) — кошти на прехолді: замість основної модалки — «підтвердь картку».
// Модалка — за прикладом Figma VjfOHuiJXco5CZTkCHush1 62:20702 («Welcome bonus»): заголовок «Get a welcome bonus on your first 7 deposits!» з «i»,
// вкладки депозитів (1st / 2nd–5th / 6th / 7th), ряд карток сходинок (гра, «Deposit from 500 UAH», «100% + 75 FS») з прокруткою, зелена «Activate and deposit».
// Від прикладу: вкладки депозитів — бібліотечні Tabs underline (Figma tab/underline 25151:1602, за вказівкою дизайнера), ряд — ScrollArea зі стрілками, «i» — одразу за заголовком (правило екранів), тексти без капсу;
// напрямок ще не обрано — над вкладками перемикач Casino / Betting (Tabs segment); закрити — ✕.
// Вкладки депозитів самі відповідають на «чи показувати продовження» з задачі. Перші 3 години (референс дизайнера) — підвищений бонус першого депозиту: у картці бейдж «Limited offer», новий бонус і закреслений звичайний; у кожній картці — таймер 3 годин; після 3 годин — звичайні значення промосторінки.
// Сходинки — з промосторінок ggbet.ua/casino-welcome-bonus і /betting-welcome-bonus (10.12.2026). Поки лише веб; iOS / Android — після апруву.

type Direction = 'casino' | 'betting';
type Lang = 'en' | 'uk';
/** offer — перші 3 години: підвищення з таймером у картках; expired — 3 год минули, звичайні значення. */
type Variant = 'offer' | 'expired';

interface Tier {
  /** Мінімальний депозит, UAH. */
  min: number;
  bonus: Record<Lang, string>;
  /** Підвищений бонус перших 3 годин («Limited offer»); звичайний bonus тоді — закреслений. */
  boost?: Record<Lang, string>;
  /** Картинка картки — слот казино; без неї — картинка напрямку. */
  img?: string;
}

interface DepositGroup {
  id: string;
  label: Record<Lang, string>;
  tiers: Tier[];
}

interface DirectionInfo {
  label: Record<Lang, string>;
  title: Record<Lang, string>;
  /** Картинка картки: гра фріспінів (казино) чи бонус на ставки. */
  img: string;
  deposits: number;
  groups: DepositGroup[];
  terms: Record<Lang, string>;
}

const fs = (pct: number, n: number): Record<Lang, string> => ({ en: `${pct}% + ${n} FS`, uk: `${pct}% + ${n} ФС` });
const pct = (p: number): Record<Lang, string> => ({ en: `${p}% bonus`, uk: `Бонус ${p}%` });
/** Перші 3 години — +50 п. п. до відсотка першого депозиту (референс дизайнера: 150% → 200%, 140% → 190%, 125% → 175%, 110% → 160%). */
/** Перші 3 години — +50 п. п. до відсотка (референс дизайнера: 150% → 200%, 140% → 190%, 125% → 175%, 110% → 160%); далі — звичайний bonus. */
const slot = (n: number) => `/core/home/games/${String(n).padStart(2, '0')}.jpg`;
const casino = (min: number, p: number, n: number, img: number): Tier => ({ min, bonus: fs(p, n), boost: fs(p + 50, n), img: slot(img) });
const betting = (min: number, p: number): Tier => ({ min, bonus: pct(p), boost: pct(p + 50) });
/** Підвищення на 3 години — лише в 1-му депозиті; у 2–7-му — звичайні бонуси без «LIMITED OFFER». */
const group = (id: string, en: string, uk: string, tiers: Tier[]): DepositGroup => ({
  id,
  label: { en, uk },
  tiers: id === '1st' ? tiers : tiers.map((t) => ({ ...t, boost: undefined })),
});

/**
 * Казино: у кожній вкладці — кілька сходинок за сумою депозиту (Ольга, 11.12: «ідентично до першого депу»),
 * підвищення на 3 години — лише в 1-му. 1-й депозит — п'ять сходинок промосторінки; 2–5-й, 6-й, 7-й — по три,
 * верхня — картка промосторінки, дві нижчі — УМОВНО. У кожної сходинки свій слот.
 */
const CASINO_GROUPS: DepositGroup[] = [
  group('1st', '1st deposit', '1-й депозит', [
    casino(5000, 150, 125, 1),
    casino(1000, 140, 100, 2),
    casino(500, 125, 75, 3),
    casino(200, 110, 50, 4),
    casino(100, 100, 25, 5),
  ]),
  group('2-5', '2nd–5th deposit', '2–5-й депозит', [casino(1000, 140, 100, 6), casino(500, 125, 75, 7), casino(200, 110, 50, 8)]),
  group('6', '6th deposit', '6-й депозит', [casino(1000, 125, 75, 9), casino(500, 110, 50, 10), casino(200, 100, 25, 11)]),
  group('7', '7th deposit', '7-й депозит', [casino(1000, 110, 50, 12), casino(500, 100, 25, 13), casino(200, 90, 15, 14)]),
];

/** Ставки: 1-й депозит — чотири сходинки промосторінки; 2–5-й — по три, УМОВНО (верхня — крок промосторінки). Підвищення 1-го депозиту +50 п. п. — УМОВНО, за аналогією з казино. */
const BETTING_GROUPS: DepositGroup[] = [
  group('1st', '1st deposit', '1-й депозит', [betting(7000, 200), betting(2000, 150), betting(500, 125), betting(200, 100)]),
  group('2', '2nd deposit', '2-й депозит', [betting(2000, 150), betting(500, 125), betting(200, 100)]),
  group('3', '3rd deposit', '3-й депозит', [betting(2000, 125), betting(500, 100), betting(200, 90)]),
  group('4', '4th deposit', '4-й депозит', [betting(2000, 100), betting(500, 90), betting(200, 75)]),
  group('5', '5th deposit', '5-й депозит', [betting(2000, 100), betting(500, 75), betting(200, 50)]),
];

const DIRECTIONS: Record<Direction, DirectionInfo> = {
  casino: {
    label: { en: 'Casino', uk: 'Казино' },
    title: { en: 'Casino welcome bonus', uk: 'Вітальний бонус казино' },
    img: '/core/bonus/gates-of-olympus.png',
    deposits: 7,
    groups: CASINO_GROUPS,
    terms: {
      en: 'Free spins in Gates of Olympus 1000. Wager x35. Max bonus 20 000 UAH.',
      uk: 'Фріспіни в Gates of Olympus 1000. Вейджер x35. Макс. бонус 20 000 UAH.',
    },
  },
  betting: {
    label: { en: 'Betting', uk: 'Ставки' },
    title: { en: 'Betting welcome bonus', uk: 'Вітальний бонус на ставки' },
    img: '/core/auth/bonus-betting.png',
    deposits: 5,
    groups: BETTING_GROUPS,
    terms: {
      en: 'Paid as freebets, odds from 1.7. No wager. Max bonus 60 000 UAH.',
      uk: 'Фрібетами, коефіцієнт від 1.7. Без вейджера. Макс. бонус 60 000 UAH.',
    },
  },
};

const ORDER: Direction[] = ['casino', 'betting'];

const NBSP = String.fromCharCode(0xa0);
/** Сума без копійок у форматі шапки: «1 000 UAH». */
const uah = (n: number) => `${n.toLocaleString('en-US').replace(/,/g, NBSP)}${NBSP}UAH`;

const COPY = {
  en: {
    title: (n: number) => `Get a welcome bonus on your first ${n} deposits!`,
    text: 'You’ve been with us for a while — now is the perfect time for your first deposit.',
    terms: 'Bonus terms',
    directions: 'Bonus direction',
    deposits: 'Deposits',
    from: 'Deposit from',
    timer: 'Best conditions for',
    units: { days: 'Days', hours: 'Hrs', minutes: 'Min', seconds: 'Sec' },
    limited: 'Limited offer',
    old: 'Regular bonus',
    expired: 'Your first-hours offer has ended. Here are the current conditions.',
    activate: 'Activate and deposit',
    close: 'Close',
    back: 'Back',
    prev: 'Previous bonuses',
    next: 'Next bonuses',
  },
  uk: {
    title: (n: number) => `Отримай вітальний бонус на перші ${n} депозитів!`,
    text: 'Ти вже давно з нами — зараз ідеальний час на твій перший депозит.',
    terms: 'Умови бонусу',
    directions: 'Напрямок бонусу',
    deposits: 'Депозити',
    from: 'Депозит від',
    timer: 'Найкращі умови ще',
    units: { days: 'Днів', hours: 'Год', minutes: 'Хв', seconds: 'Сек' },
    limited: 'Обмежена пропозиція',
    old: 'Звичайний бонус',
    expired: 'Пропозиція перших годин завершилась. Ось актуальні умови.',
    activate: 'Активувати та депозит',
    close: 'Закрити',
    back: 'Назад',
    prev: 'Попередні бонуси',
    next: 'Наступні бонуси',
  },
} as const;

/** Вибір, що переходить у касу: напрямок. */
interface Choice {
  direction: Direction;
}

const DEFAULT_CHOICE: Choice = { direction: 'casino' };

/** Вміст модалки: розділи через 24, як у прикладі (заголовок → вкладки 24 → картки 24 → кнопка). */
const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['24']};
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

/** Вміст вкладки депозиту — 24 під вкладками, як у прикладі. */
const Panel = styled.div`
  padding-top: ${({ theme }) => theme.size['24']};
`;

const Row = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['16']};
`;

/**
 * Картка сходинки за прикладом: картинка 90, «Deposit from» S-12 з сумою strong, бонус L-16 strong.
 * * З підвищенням (референс дизайнера) — стрічка «Limited offer» на верхньому краї, таймер, а звичайний бонус закреслений під новим.
 * Ширина 232 (не 200, як у прикладі): таймер з шістьма комірками бібліотеки ширший; у модалці lg уміщаються три картки.
 */
const TierCard = styled.div`
  position: relative;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};
  width: calc(${({ theme }) => theme.size['40']} * 5 + ${({ theme }) => theme.size['32']});
  padding: ${({ theme }) => theme.size['16']};

  /* Під стрічкою «LIMITED OFFER» — 32 згори (стрічка 18 + 14). */
  &[data-boost] {
    padding-top: ${({ theme }) => theme.size['32']};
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

/** Верх картки: бейдж і під ним таймер, 8 між ними. Групи картки (верх, картинка, текст) — через 16. */
const CardHead = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Текст картки: «Deposit from» → 4 → бонус → закреслений звичайний впритул під ним. */
const CardText = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;

  p {
    margin-bottom: ${({ theme }) => theme.size['4']};
  }

  s {
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const TabRow = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
`;

const TabTile = styled.button`
  flex: 1 1 0;
  min-width: 0;
  height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  padding: ${({ theme }) => theme.size['8']};
  border: 1px solid ${({ theme }) => theme.border.usual['raised-2']};
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: linear-gradient(to bottom, transparent, ${({ theme }) => theme.border.usual['w-sunken']});
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  text-align: center;
  cursor: pointer;

  &[data-on] {
    border-color: ${({ theme }) => theme.border.usual.brand};
    background: linear-gradient(to bottom, ${({ theme }) => theme.bg.action['o-active']}, transparent);
  }

  &:hover:not([data-on]) {
    border-color: ${({ theme }) => theme.border.usual['w-raised-2']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/** Слово «deposit» у вкладці — лише з md: на mobile чотири-п'ять вкладок не вміщують повну назву. */
const Wide = styled.span`
  display: none;

  ${({ theme }) => theme.media.md} {
    display: inline;
  }
`;

function DepositLabel({ text }: { text: string }) {
  const [n, ...rest] = text.split(' ');
  return (
    <>
      {n}
      <Wide> {rest.join(' ')}</Wide>
    </>
  );
}

const InfoText = styled.p`
  margin: 0;
`;

/** Головна під модалкою: гравець без депозиту, баланс 0; на прехолді — іконка й розбивка в шапці. */
function Home({ pending = 0 }: { pending?: number }) {
  const funds: Funds = { real: 0, pendingCredit: pending, pendingWithdrawal: 0, casino: 0, betting: 0, insta: 0 };
  return <HomePage balance={money(pending)} headerProps={pending > 0 ? pendingHeader(funds, true) : {}} />;
}

/**
 * Ряд карток сходинок депозиту — горизонтальна прокрутка зі стрілками, як слайдер у прикладі.
 * boost — підвищення ще діє (A, B); endsAt — кінець 3 годин: таймер у кожній картці (лише A, TimerBig сірий, «Год / Хв / Сек»).
 */
function Tiers({ direction, tiers, lang, boost, endsAt }: { direction: Direction; tiers: Tier[]; lang: Lang; boost: boolean; endsAt?: number }) {
  const d = DIRECTIONS[direction];
  const c = COPY[lang];
  return (
    <ScrollArea direction="horizontal" fade="s" arrows prevLabel={c.prev} nextLabel={c.next}>
      <Row>
        {tiers.map((t) => {
          const up = boost && t.boost;
          return (
            <TierCard key={t.min} data-boost={up ? '' : undefined}>
              {up && <Ribbon>{c.limited}</Ribbon>}
              {up && (
                <CardHead>
                  {endsAt !== undefined && <TimerBig endsAt={endsAt} units={['hours', 'minutes', 'seconds']} labels={c.units} />}
                </CardHead>
              )}
              <img src={t.img ?? d.img} alt="" />
              <CardText>
                <p>
                  {c.from} <b>{uah(t.min)}</b>
                </p>
                <strong>{up ? t.boost![lang] : t.bonus[lang]}</strong>
                {up && <s aria-label={`${c.old}: ${t.bonus[lang]}`}>{t.bonus[lang]}</s>}
              </CardText>
            </TierCard>
          );
        })}
      </Row>
    </ScrollArea>
  );
}

/**
 * Вкладки депозитів — копія Figma 62:20708 («Proposed Amounts»): рівні плитки 48 заввишки через 8, рамка 1, заокруглення 2, текст S-12 strong.
 * Обрана — помаранчева рамка й градієнт o-active → прозорий; решта — сіра рамка й ледь світліший низ. Бібліотечні Tabs такого вигляду не мають —
 * за вимогою дизайнера (рядок в INVENTORY при перенесенні). Ролі tablist / tab / tabpanel, стрілки ← → і Home / End, як у Tabs.
 */
function DepositTabs({
  lang,
  label,
  groups,
  value,
  onChange,
  children,
}: {
  lang: Lang;
  label: string;
  groups: DepositGroup[];
  value: string;
  onChange: (id: string) => void;
  children: (g: DepositGroup) => ReactNode;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = groups.find((g) => g.id === value) ?? groups[0]!;
  const move = (i: number) => {
    const g = groups[(i + groups.length) % groups.length]!;
    onChange(g.id);
    refs.current[(i + groups.length) % groups.length]?.focus();
  };
  const idOf = (g: DepositGroup) => `deposit-${lang}-${g.id}`;
  return (
    <div>
      <TabRow role="tablist" aria-label={label}>
        {groups.map((g, i) => {
          const on = g.id === active.id;
          return (
            <TabTile
              key={g.id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${idOf(g)}-tab`}
              aria-selected={on}
              aria-controls={`${idOf(g)}-panel`}
              tabIndex={on ? 0 : -1}
              data-on={on ? '' : undefined}
              onClick={() => onChange(g.id)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') move(i + 1);
                else if (e.key === 'ArrowLeft') move(i - 1);
                else if (e.key === 'Home') move(0);
                else if (e.key === 'End') move(groups.length - 1);
                else return;
                e.preventDefault();
              }}
            >
              <DepositLabel text={g.label[lang]} />
            </TabTile>
          );
        })}
      </TabRow>
      <div role="tabpanel" id={`${idOf(active)}-panel`} aria-labelledby={`${idOf(active)}-tab`}>
        {children(active)}
      </div>
    </div>
  );
}

/**
 * «i» з умовами бонусу. Модалка при відкритті ставить фокус на першу кнопку — це «i», і підказка відкривалась би одразу.
 * Тому підказка керована й відкривається лише після першої дії гравця (рух миші, дотик, клавіша): наведення чи Tab.
 */
function TermsInfo({ lang, terms }: { lang: Lang; terms: string }) {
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
      content={<InfoText>{terms}</InfoText>}
      side="bottom"
      align="start"
    >
      <Button variant="tertiary" size="md" icon={<Icons.InfoIcon />} aria-label={c.terms} />
    </Tooltip>
  );
}

/**
 * Модалка мотивації за прикладом. fixed — напрямок уже обрано раніше: без перемикача Casino / Betting.
 * Вкладки — депозити напрямку (перший обрано), під ними — сходинки вкладки. Зелена «Activate and deposit» → каса з обраним напрямком; ✕ — закрити.
 */
function MotivationModal({ variant, fixed, lang = 'en' }: { variant: Variant; fixed?: Direction; lang?: Lang }) {
  const { go } = useFlow();
  const [, setChoice] = useFlowData<Choice>('choice', DEFAULT_CHOICE);
  const [direction, setDirection] = useState<Direction>(fixed ?? 'casino');
  const [deposit, setDeposit] = useState('1st');
  // Кінець 3 годин від показу (у прототипі — від відкриття кроку, мінус кілька хвилин, щоб було видно відлік); один на всі картки.
  const [endsAt] = useState(() => Date.now() + (2 * 60 + 59) * 60 * 1000 + 36 * 1000);
  const boost = variant !== 'expired';
  const d = DIRECTIONS[direction];
  const c = COPY[lang];

  return (
    <Modal
      open
      onClose={() => go(lang === 'uk' ? 'uk-closed' : 'closed')}
      size="lg"
      title={
        <TitleRow>
          {c.title(d.deposits)}
          <TermsInfo lang={lang} terms={d.terms[lang]} />
        </TitleRow>
      }
      closeLabel={c.close}
      backLabel={c.back}
      actions={
        <ActionGroup
          align="vertical-centred"
          primary={{
            label: c.activate,
            finance: true,
            onClick: () => {
              setChoice({ direction });
              go(lang === 'uk' ? 'uk-deposit' : 'deposit');
            },
          }}
        />
      }
    >
      <Content>
        <Stack>
          <Lead>{c.text}</Lead>
          {variant === 'expired' && <CalloutMini variant="info">{c.expired}</CalloutMini>}
        </Stack>
        {!fixed && (
          <Tabs
            variant="segment"
            aria-label={c.directions}
            value={direction}
            onChange={(v) => {
              setDirection(v as Direction);
              setDeposit('1st');
            }}
            items={ORDER.map((id) => ({ value: id, label: DIRECTIONS[id].label[lang] }))}
          />
        )}
        <DepositTabs
          lang={lang}
          label={c.deposits}
          groups={d.groups}
          value={deposit}
          onChange={setDeposit}
        >
          {(g) => (
            <Panel>
              <Tiers direction={direction} tiers={g.tiers} lang={lang} boost={boost} endsAt={variant === 'offer' ? endsAt : undefined} />
            </Panel>
          )}
        </DepositTabs>
      </Content>
    </Modal>
  );
}

const motivationStep = (variant: Variant, fixed?: Direction, lang: Lang = 'en') =>
  function MotivationStep() {
    return (
      <>
        <Home />
        <MotivationModal variant={variant} fixed={fixed} lang={lang} />
      </>
    );
  };

/** Закрили модалку — головна без неї. */
const closedStep = () => <Home />;

/** Каса: банер обраного бонусу над віджетом партнера; «ОПЛАТИТИ» → успіх, «Back to the game» — знову головна. */
function DepositStep() {
  const { go, step } = useFlow();
  const [choice] = useFlowData<Choice>('choice', DEFAULT_CHOICE);
  const [paid, setPaid] = useState(false);
  const d = DIRECTIONS[choice.direction];
  const uk = step.startsWith('uk-');
  const lang: Lang = uk ? 'uk' : 'en';
  const top = d.groups[0]!.tiers[0]!;
  if (paid) {
    return (
      <DepositPage onPay={() => {}} balance={money(100)}>
        <DepositSuccess
          added={money(100)}
          details="Visa · #2301661-5521"
          playLabel="Back to the game"
          onPlay={() => go(uk ? 'uk-closed' : 'closed')}
          onHistory={() => go(uk ? 'uk-closed' : 'closed')}
        />
      </DepositPage>
    );
  }
  return (
    <DepositPage
      onPay={() => setPaid(true)}
      balance={money(0)}
      bonus={
        <BonusBanner
          title={d.title[lang]}
          description={uk ? `До ${top.bonus.uk} — депозит від ${uah(top.min)}.` : `Up to ${top.bonus.en} with a deposit from ${uah(top.min)}.`}
          pattern
        />
      }
    />
  );
}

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

/** Тестово: депозит 1 000 UAH з непідтвердженої картки, напрямок — казино, сходинка «від 1 000 UAH». */
const HOLD_SUM = 1000;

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

/** Модалка прехолду: без вибору напрямку — картка бонусу, який прийде (як картка сходинки); одна дія — Primary «Confirm card», ✕ — закрити. */
function HoldModal({ lang = 'en' }: { lang?: Lang }) {
  const { go } = useFlow();
  const h = HOLD[lang];
  return (
    <Modal
      open
      onClose={() => go(lang === 'uk' ? 'uk-hold-closed' : 'hold-closed')}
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
      actions={<ActionGroup divider={false} primary={{ label: h.confirm, onClick: () => go(lang === 'uk' ? 'uk-verify' : 'verify') }} />}
    />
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

/** Підтвердження картки — сторінка «Verify payment method» з розділу платіжних методів; після надсилання — тост і головна. */
function VerifyStep() {
  const { go, step } = useFlow();
  const toast = useToast();
  const uk = step.startsWith('uk-');
  return (
    <CabinetChrome current="payment-methods" badges={{ 'payment-methods': 'Verify info' }}>
      <CabinetTitle title="Verify payment method" onBack={() => go(uk ? 'uk-hold' : 'hold')} />
      <VerifyForm
        onSubmit={() => {
          toast.show({ variant: 'success', title: 'Document sent. Your deposit and bonus will be credited after the check.' });
          go(uk ? 'uk-hold-closed' : 'hold-closed');
        }}
      />
    </CabinetChrome>
  );
}

const holdClosedStep = () => <Home pending={HOLD_SUM} />;

const EN = 'Модалка · EN';
const UK = 'Модалка · UA';
const HOLD_SECTION = 'Прехолд · лише UA';

/** Кроки в порядку шляху гравця: пропозиція 3 годин, після 3 годин, каса; потім UA-тексти; окремо — прехолд. */
export const steps: FlowStep[] = [
  {
    id: 'a-choose',
    section: EN,
    label: 'напрямок не обрано',
    note: 'Верифікований, без депозиту, минуло X часу від верифікації. За прикладом Figma 62:20702: вкладки депозитів (казино — 1st / 2nd–5th / 6th / 7th, ставки — 1st…5th), картки сходинок «Deposit from → бонус». Над ними — перемикач Casino / Betting. У кожній вкладці — кілька сходинок за сумою (у 2–7-й — по три, умовно), у казино — різні слоти. Перші 3 години: картки 1-го депозиту — «LIMITED OFFER», підвищений бонус (+50 п. п.) і закреслений звичайний. У кожній картці — таймер 3 годин. «Activate and deposit» → каса.',
    Component: motivationStep('offer'),
  },
  { id: 'a-casino', section: EN, label: 'уже обрав казино', note: 'Напрямок обрано раніше — без перемикача.', Component: motivationStep('offer', 'casino') },
  {
    id: 'a-betting',
    section: EN,
    label: 'уже обрав ставки',
    note: 'Без перемикача. Сходинки 2–5-го депозитів ставок — умовні (на промосторінці 5 вкладок і 4 картки).',
    Component: motivationStep('offer', 'betting'),
  },
  {
    id: 'expired',
    section: EN,
    label: 'Після 3 годин · умови змінились',
    note: 'Минули 3 год: без таймера, підказка, що пропозиція перших годин завершилась. Сходинки — звичайні значення промосторінки (без підвищення й бейджа).',
    Component: motivationStep('expired'),
  },
  {
    id: 'deposit',
    section: EN,
    label: 'Каса з обраним бонусом',
    note: 'Банер обраного бонусу над віджетом партнера (віджет — знімок, сума в ньому 100 UAH). «ОПЛАТИТИ» → успіх.',
    Component: DepositStep,
  },
  { id: 'closed', section: EN, label: 'Закрили модалку', note: '✕ — головна без модалки.', Component: closedStep },
  { id: 'uk-a-choose', section: UK, label: 'напрямок не обрано', note: 'Тексти модалки українською (чернетка).', Component: motivationStep('offer', undefined, 'uk') },
  { id: 'uk-a-casino', section: UK, label: 'уже обрав казино', Component: motivationStep('offer', 'casino', 'uk') },
  { id: 'uk-expired', section: UK, label: 'Після 3 годин · умови змінились', note: 'Звичайні значення промосторінки.', Component: motivationStep('expired', undefined, 'uk') },
  { id: 'uk-deposit', section: UK, label: 'Каса з обраним бонусом', Component: DepositStep },
  { id: 'uk-closed', section: UK, label: 'Закрили модалку', Component: closedStep },
  {
    id: 'hold',
    section: HOLD_SECTION,
    label: 'Кошти на прехолді · EN',
    note: 'Депозит 1 000 UAH ініційовано, картку не підтверджено — замість основної модалки, без вибору напрямку. Бонус — казино, сходинка від 1 000 UAH; чи знатимемо його за сумою депозиту — питання до розробників.',
    Component: holdStep('en'),
  },
  { id: 'uk-hold', section: HOLD_SECTION, label: 'Кошти на прехолді · UA', note: 'Текст приблизний, остаточний узгоджується окремо.', Component: holdStep('uk') },
  {
    id: 'verify',
    section: HOLD_SECTION,
    label: 'Підтвердження картки',
    note: 'Сторінка «Verify payment method» з розділу платіжних методів. Надіслати документ → тост і головна.',
    Component: VerifyStep,
  },
  { id: 'uk-verify', section: HOLD_SECTION, label: 'Підтвердження картки · з UA', Component: VerifyStep },
  { id: 'hold-closed', section: HOLD_SECTION, label: 'Закрили модалку прехолду', note: 'Головна, кошти й далі на прехолді (іконка в шапці).', Component: holdClosedStep },
  { id: 'uk-hold-closed', section: HOLD_SECTION, label: 'Закрили модалку прехолду · UA', Component: holdClosedStep },
];
