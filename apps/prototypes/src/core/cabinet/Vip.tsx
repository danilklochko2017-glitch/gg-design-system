'use client';

import { ActionGroup, Badge, BonusBanner, Button, Callout, CustomBadge, Icons, List, ListCell, ListCellSupport, Modal, ProgressBar, SocialIcon, Tabs, Tooltip, type SocialNetwork } from '@gg/ui';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import styled, { css, keyframes, useTheme, type DefaultTheme } from 'styled-components';
import { CabinetChrome, InfoSlot, type CabinetSection } from '../shared';
import { Block, CabinetTitle, Caption, InfoHint, Lead, Panel } from './parts';

// Розділ «VIP club» кабінету (GGPROD-10119). Ескіз — Figma 8a0Bjtsbu6tWIuzVFdtm4Y, 6178:4952 («Concept 3 — big personalization»):
// профіль з рівнем, переваги рівня, банер наступного рівня, кешбек і VIP-менеджер (desktop — дві колонки, mobile — вкладки), матриця рівнів, заклик до дії.
// Кешбек — за GGPROD-13422 (UPD 28.09.2026), а не за ескізом: % за день 7-денного циклу (пн–нд) 2 / 3.5 / 5 / 6.5 / 8 / 9 / 10,
// забрати можна раз на тиждень — 100% накопиченого, далі нарахування з понеділка; не забрав — зараховуємо самі в неділю.
// Рівні статичні (без живого прогресу). Дослідження — teams/core/research/GGPROD-10119-vip.md: без таймерів, «згорить» і прогнозів суми.
// Суми — у форматі шапки (UAH), числа рівнів — з ескізу, де вони в $.
// 18.11.2026: візуальні експерименти (герой рівня, «лаунж») відхилено — повернулись до ескізу; правимо далі поблочно.

/** Ширина, з якої в кабінеті є Tab bar (CabinetLayout: вужче 48.75em). */
const MOBILE = '(max-width: 48.74em)';

export type VipLevelId = 'bronze' | 'silver' | 'gold' | 'platinum';

interface VipLevel {
  id: VipLevelId;
  name: string;
  /** Сума ставок, з якої рівень відкривається: підпис і число (прогрес у банері). */
  total: string;
  from: number;
  cashback: string;
  birthday: string;
  anniversary: string;
  withdrawalLimit: string;
}

/** Рівні програми — з матриці ескізу (6205:6143). */
export const LEVELS: VipLevel[] = [
  { id: 'bronze', name: 'Bronze', total: '10 000 UAH', from: 10000, cashback: '7.5%', birthday: '1 200 UAH', anniversary: '100 000 UAH', withdrawalLimit: '500 000 UAH' },
  { id: 'silver', name: 'Silver', total: '50 000 – 100 000 UAH', from: 50000, cashback: '10.5%', birthday: '3 200 UAH', anniversary: '200 000 UAH', withdrawalLimit: '1 000 000 UAH' },
  { id: 'gold', name: 'Gold', total: '100 000 UAH', from: 100000, cashback: '15.5%', birthday: '7 200 UAH', anniversary: '350 000 UAH', withdrawalLimit: '2 000 000 UAH' },
  { id: 'platinum', name: 'Platinum', total: '250 000 – 1 000 000 UAH', from: 250000, cashback: '25%', birthday: '9 200 UAH', anniversary: '500 000 UAH', withdrawalLimit: '5 000 000 UAH' },
];

/** Дані гравця (статичні, як і рівні): ставки за весь час, з якого місяця у VIP, скільки бонусів отримав. */
const TOTAL_BETS = 72000;
const MEMBER_SINCE = 'March 2026';
const BONUSES_RECEIVED = 18400;

/**
 * Перевага VIP — один об'єкт даних: список приходить з бека й може змінюватись (кількість, склад, порядок).
 * Плитка показує лише те, що є: немає next — без «Gold: …», немає info — без «i».
 */
export interface VipBenefit {
  id: string;
  icon: ReactNode;
  title: string;
  /** Значення на поточному рівні; у закритої — що дасть рівень, на якому вона відкриється. */
  value: string;
  /** Значення на наступному рівні — «Gold: 15.5%»; немає — перевага не зростає. */
  next?: string;
  /** Пояснення в «i» — для переваг, неочевидних з назви. */
  info?: ReactNode;
  /** Нова перевага — бейдж «New», щоб гравець її помітив. */
  isNew?: boolean;
  /** Ще закрита — назва рівня, на якому відкриється («Unlocks at Gold»): тьмяна плитка із замком. */
  unlocksAt?: string;
}

const ANNIVERSARY_INFO = <p>A bonus on the anniversary of your registration. We credit it automatically — no wagering, no code.</p>;
/** Ліміт — не на виплати взагалі, а на одну транзакцію (Slack 05.12.2026: так це й озвучуємо гравцям). */
const SINGLE_WITHDRAWAL_INFO = <p>The maximum amount of one withdrawal. It also depends on the payment system you use.</p>;
const WITHDRAWALS_INFO = <p>Your withdrawals are processed first, usually within an hour. The usual time is up to 24 hours.</p>;

/**
 * Типові переваги рівня — контент з Figma 6193:7810 (назви, іконки, формат значень), значення — з матриці рівнів.
 * singleWithdrawal — ліміт як «Max single withdrawal» (максимум однієї транзакції, залежить від платіжної системи) замість «Withdrawal Limit».
 */
export function levelBenefits(level: VipLevelId, singleWithdrawal = false): VipBenefit[] {
  const i = LEVELS.findIndex((l) => l.id === level);
  const current = LEVELS[i]!;
  const next = LEVELS[i + 1];
  return [
    { id: 'cashback', icon: <Icons.BonusBuyIcon />, title: 'Cashback', value: `${current.cashback} (every monday)`, next: next?.cashback },
    { id: 'birthday', icon: <Icons.BonusIcon />, title: 'B-day presents', value: current.birthday, next: next?.birthday },
    { id: 'anniversary', icon: <Icons.SpecialIcon />, title: 'Anniversary bonus', value: current.anniversary, next: next?.anniversary, info: ANNIVERSARY_INFO },
    singleWithdrawal
      ? { id: 'withdrawal-limit', icon: <Icons.CashboxDefaultIcon />, title: 'Max single withdrawal', value: current.withdrawalLimit, next: next?.withdrawalLimit, info: SINGLE_WITHDRAWAL_INFO }
      : { id: 'withdrawal-limit', icon: <Icons.CashboxDefaultIcon />, title: 'Withdrawal Limit', value: current.withdrawalLimit, next: next?.withdrawalLimit },
    { id: 'withdrawals', icon: <Icons.DepositIcon />, title: 'Withdrawals', value: 'Priority Payout Processing', info: WITHDRAWALS_INFO },
  ];
}

/**
 * Скільки колонок у сітці переваг: до 5 — в один ряд; більше — рівними рядами не ширше 5 (6 → 3 + 3, 8 → 4 + 4).
 * На mobile — завжди 2.
 */
const benefitColumns = (count: number) => (count <= 5 ? count : Math.ceil(count / Math.ceil(count / 5)));

/** Ціле число з пробілами: 72 000. */
const num = (value: number) => value.toLocaleString('en-US').replace(/,/g, ' ');

/** % кешбеку за день циклу (GGPROD-13422): індекс 0 — понеділок. */
export const CASHBACK_RATES = [2, 3.5, 5, 6.5, 8, 9, 10];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Сума у форматі шапки: 1 250.00 UAH. */
export const uah = (value: number) =>
  `${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/,/g, ' ')} UAH`;

/** Кешбек тижня: base — (ставки − виграші − бонусні трансфери) реальними грошима; day — день циклу 1–7; claimed — уже забрано цього тижня. */
export interface VipCashback {
  base: number;
  day: number;
  claimed?: boolean;
}

export const cashbackAmount = ({ base, day }: VipCashback) => (base * (CASHBACK_RATES[day - 1] ?? 0)) / 100;

// ——— Монета рівня ———

/**
 * Метал рівня — три тони з палітри теми (світлий, основний, темний): Bronze — мідь → коричневий, Silver — сірі,
 * Gold — жовті, Platinum — бірюза → фіолет. Токенів рівнів у бібліотеці немає; спільне для монети й карток матриці.
 */
function tierTones(theme: DefaultTheme, level: VipLevelId): [string, string, string] {
  const p = theme.color.palette;
  return {
    // Бронза — тепла коричнево-мідна: суміші жовтого з помаранчевим і сірим (з чистим red/900 виходила червонувата).
    bronze: [
      `color-mix(in srgb, ${p.yellow['300']} 60%, ${p.orange['100']})`,
      `color-mix(in srgb, ${p.yellow['900']} 70%, ${p.grey['800']})`,
      `color-mix(in srgb, ${p.yellow['900']} 40%, ${p.grey['900']})`,
    ] as [string, string, string],
    silver: [p.grey['0'], p.grey['300'], p.grey['600']] as [string, string, string],
    gold: [p.yellow['100'], p.yellow['500'], p.yellow['900']] as [string, string, string],
    // Платина — холодний сріблясто-блакитний перелив: бірюза, розбавлена сірим, у тінях — фіолет (суцільна бірюза виходила пласкою).
    platinum: [
      p.turquoise['100'],
      `color-mix(in srgb, ${p.turquoise['300']} 55%, ${p.grey['400']})`,
      `color-mix(in srgb, ${p.violet['700']} 70%, ${p.grey['900']})`,
    ] as [string, string, string],
  }[level];
}

/**
 * Монета рівня — 3D-монета бібліотеки «🧩 Components» (Figma 15979:1747, у @gg/ui — gamification/coin, лише 32px;
 * тут — її оригінал 365px з Figma), перефарбована в метал рівня: яскравість кожного пікселя → градієнт
 * темний → основний → світлий тон рівня (gradient map). Об'єм, зірка й відблиски лишаються, змінюється лише метал.
 */
const COIN_SRC = '/core/vip-coin.png';
/** Розмір результату: монета на сторінці до 48px — з запасом на 3× щільність екрана. */
const COIN_SIZE = 144;

type Rgb = [number, number, number];

/** Будь-який колір CSS (hex, color-mix) → RGB: малюємо піксель на canvas і читаємо його. */
function toRgb(ctx: CanvasRenderingContext2D, color: string): Rgb {
  ctx.clearRect(0, 0, 1, 1);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * Перефарбовує піксели монети (gradient map): рельєф 0 → dark, 0.5 → mid, 1 → light.
 * Рельєф — не загальна яскравість: у помаранчевої монети червоний канал майже сталий, і зірка зливалась із тлом.
 * Світлотінь видно в зеленому й синьому каналах — їх і беремо (0.6 G + 0.4 B), нормуємо по самій монеті
 * (2-й і 99.5-й перцентилі, щоб поодинокі відблиски не стискали решту) і підсилюємо м'якою S-кривою.
 */
function recolor(source: ImageData, [light, mid, dark]: [Rgb, Rgb, Rgb]) {
  const out = new ImageData(new Uint8ClampedArray(source.data), source.width, source.height);
  const d = out.data;
  const relief = new Float32Array(d.length / 4);
  const opaque: number[] = [];
  for (let i = 0; i < relief.length; i++) {
    const r = (0.6 * d[i * 4 + 1]! + 0.4 * d[i * 4 + 2]!) / 255;
    relief[i] = r;
    if (d[i * 4 + 3]! > 128) opaque.push(r);
  }
  opaque.sort((a, b) => a - b);
  const lo = opaque[Math.floor(0.02 * (opaque.length - 1))] ?? 0;
  const hi = opaque[Math.floor(0.995 * (opaque.length - 1))] ?? 1;
  for (let i = 0; i < relief.length; i++) {
    const x = Math.min(1, Math.max(0, (relief[i]! - lo) / (hi - lo || 1)));
    const t = x * x * (3 - 2 * x);
    const c = t < 0.5 ? mix(dark, mid, t / 0.5) : mix(mid, light, (t - 0.5) / 0.5);
    d[i * 4] = c[0];
    d[i * 4 + 1] = c[1];
    d[i * 4 + 2] = c[2];
  }
  return out;
}

/** Монети всіх рівнів — один раз на сторінку: картинку вантажимо й перефарбовуємо в браузері, далі беремо з кешу. */
const coinUrls = new Map<VipLevelId, string>();
const coinListeners = new Set<() => void>();
let coinVersion = 0;
let coinLoading = false;

function loadCoins(theme: DefaultTheme) {
  if (coinLoading) return;
  coinLoading = true;
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = COIN_SIZE;
    canvas.height = COIN_SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    // Токени теми — CSS-змінні: підставляємо значення з :root, і в простих токенах, і всередині color-mix.
    const styles = getComputedStyle(document.documentElement);
    const resolve = (v: string) => v.replace(/var\((--[^)]+)\)/g, (m, name: string) => styles.getPropertyValue(name).trim() || m);
    const levels: VipLevelId[] = ['bronze', 'silver', 'gold', 'platinum'];
    const tones = levels.map((l) => tierTones(theme, l).map((c) => toRgb(ctx, resolve(c))) as [Rgb, Rgb, Rgb]);
    ctx.clearRect(0, 0, COIN_SIZE, COIN_SIZE);
    const scale = Math.min(COIN_SIZE / img.width, COIN_SIZE / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, (COIN_SIZE - w) / 2, (COIN_SIZE - h) / 2, w, h);
    const source = ctx.getImageData(0, 0, COIN_SIZE, COIN_SIZE);
    levels.forEach((level, i) => {
      ctx.putImageData(recolor(source, tones[i]!), 0, 0);
      coinUrls.set(level, canvas.toDataURL('image/png'));
    });
    coinVersion++;
    coinListeners.forEach((l) => l());
  };
  img.src = COIN_SRC;
}

const subscribeCoins = (listener: () => void) => {
  coinListeners.add(listener);
  return () => coinListeners.delete(listener);
};

/** Порожня картинка, поки монети не готові (без спалаху типового подарунка BonusBanner). */
const EMPTY_IMAGE = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E';

/** Повертає (рівень) → data URL монети. На сервері й до завантаження — порожня картинка. */
function useCoinImage() {
  const theme = useTheme();
  useSyncExternalStore(subscribeCoins, () => coinVersion, () => 0);
  useEffect(() => loadCoins(theme), [theme]);
  return (level: VipLevelId) => coinUrls.get(level) ?? EMPTY_IMAGE;
}

// ——— Частини сторінки ———

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
`;

const Heading = styled.h2`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};

  & > svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
    flex-shrink: 0;
  }
`;

/** «i» за заголовком: забираємо поле кнопки 32 (по 6 з боків іконки 20), щоб від тексту лишився видимий відступ 8 — gap заголовка. */
const HeadingInfo = styled.span`
  display: inline-flex;
  margin-inline: calc((${({ theme }) => theme.size['20']} - ${({ theme }) => theme.size['32']}) / 2);
`;

/** Заголовок блоку з іконкою; «i» — одразу за текстом, за 8. */
function BlockTitle({ icon, children, info }: { icon: ReactNode; children: ReactNode; info?: ReactNode }) {
  return (
    <Heading>
      {icon}
      {children}
      {info && <HeadingInfo>{info}</HeadingInfo>}
    </Heading>
  );
}

const Profile = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};
`;

const Avatar = styled.span`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ theme }) => `calc(${theme.size['24']} * 2)`};
  height: ${({ theme }) => `calc(${theme.size['24']} * 2)`};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['raised-3']};
  color: ${({ theme }) => theme.content.usual.regular};

  & > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  & > svg {
    width: ${({ theme }) => theme.size['32']};
    height: ${({ theme }) => theme.size['32']};
  }
`;

const NameRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

const Stack = styled.div<{ $gap?: '4' | '8' | '12' | '16' }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme, $gap = '4' }) => theme.size[$gap]};
  min-width: 0;
`;

/** Сітка переваг: колонок — за кількістю (benefitColumns), рядки рівні; mobile — 2 колонки, без гортання вбік. */
const Tiles = styled.ul<{ $cols: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  padding: 0;
  list-style: none;

  @media ${MOBILE} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

/** Рядок статусу: аватар, ім'я з бейджем рівня, пошта й «VIP since» ліворуч, цифри гравця праворуч; на mobile цифри — під ними. */
const StatusRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['16']};
  padding: ${({ theme }) => theme.size['16']};
`;

const Stats = styled.dl`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;

  /* Desktop: кожна цифра — на власній підкладці. */
  & > div {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.size['2']};
    padding: ${({ theme }) => `${theme.size['8']} ${theme.size['16']}`};
    border-radius: ${({ theme }) => theme.rounded.m};
    background: ${({ theme }) => theme.bg.surface.base};
  }

  & dt {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  & dd {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }

  /* Mobile: дві цифри в плашці під профілем — рівні колонки з лінією між ними; «VIP since» переїжджає сюди з підпису. */
  @media ${MOBILE} {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0;
    padding: ${({ theme }) => `${theme.size['12']} 0`};
    border-radius: ${({ theme }) => theme.rounded.m};
    background: ${({ theme }) => theme.bg.surface.base};

    & > div {
      padding: 0 ${({ theme }) => theme.size['12']};
      border-radius: 0;
      background: none;
    }

    & > div + div {
      box-shadow: inset 1px 0 0 ${({ theme }) => theme.border.usual['w-base']};
    }

    & dd {
      font: ${({ theme }) => theme.typography.text['m-14-strong']};
      white-space: nowrap;
    }
  }
`;

/** Лише на mobile (друга цифра — «VIP since»). */
const MobileStat = styled.div`
  @media not all and ${MOBILE} {
    && {
      display: none;
    }
  }
`;

/** Лише на desktop (хвіст підпису «· VIP member since …»). */
/** Лише на mobile, у рядку тексту («i» умов кешбеку у вкладці). */
const MobileInline = styled.span`
  display: none;

  @media ${MOBILE} {
    display: inline;
  }
`;

const DesktopInline = styled.span`
  @media ${MOBILE} {
    display: none;
  }
`;

/**
 * Плитка переваги, компактна: згори іконка в брендовій плашці й назва (і «i») в один рядок, під ними значення великим
 * і скільки дасть наступний рівень. Контент (назви, іконки, формат значень) — з Figma 6193:7810.
 */
const Tile = styled.li<{ $locked: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  padding: ${({ theme }) => theme.size['12']};
  border-radius: ${({ theme }) => theme.rounded.l};
  background: ${({ theme, $locked }) => ($locked ? 'transparent' : theme.bg.surface['raised-3'])};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual['w-base']};
`;

const TileLabel = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['32']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

/** «Gold: 15.5%» під значенням — що дасть наступний рівень. */
const TileNext = styled.span`
  color: ${({ theme }) => theme.content.usual.muted};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

/** Плашка іконки: брендова; у закритої переваги — нейтральна із замком. */
const TileIcon = styled.span<{ $locked: boolean }>`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme, $locked }) => ($locked ? theme.bg.surface['raised-3'] : `color-mix(in srgb, ${theme.bg.action.brand} 18%, transparent)`)};
  color: ${({ theme, $locked }) => ($locked ? theme.content.usual.muted : theme.content.usual.brand)};

  & > svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }
`;

/** Значення — не довше 2 рядків, щоб рядок сітки не розтягувався; у закритої — сіре. */
const TileValue = styled.span<{ $locked: boolean }>`
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  color: ${({ theme, $locked }) => ($locked ? theme.content.usual.regular : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

/** «New» — праворуч у рядку назви. */
const TileBadge = styled.span`
  margin-left: auto;
`;

/** Картка блоку: тягнеться на висоту колонки (flex: 1), тож кешбек і менеджер поруч — однакової висоти. */
const Card = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  padding: ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['raised-3']};
`;

/** Кешбек і менеджер: desktop — дві колонки (без кешбеку — менеджер на всю ширину), на mobile — замість них вкладки. */
const Columns = styled.div<{ $single?: boolean }>`
  display: grid;
  grid-template-columns: ${({ $single }) => ($single ? 'minmax(0, 1fr)' : 'repeat(2, minmax(0, 1fr))')};
  gap: ${({ theme }) => theme.size['16']};

  @media ${MOBILE} {
    display: none;
  }
`;

/** Вміст вкладки кешбеку / менеджера на mobile — відступ 16 від перемикача. */
const TabContent = styled.div`
  padding-top: ${({ theme }) => theme.size['16']};
`;

const MobileOnly = styled.div`
  display: none;

  @media ${MOBILE} {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.size['16']};
  }
`;

const Strong = styled.strong`
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

/**
 * Сходинки сум за днями (варіант 3, 18.11.2026): стовпчик на день, заввишки як % дня (до 10% неділі), під ним день тижня.
 * Минулі дні — світлий success, сьогодні — success із сумою над стовпчиком, майбутні — тьмяні: видно, скільки дасть очікування.
 */
const Ladder = styled.ol`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['4']};
  margin: 0;
  /* Мінімальний відступ: підпис суми над стовпчиком і так має запас у висоті дня, а плитка бази вища за колишній рядок сум. */
  padding: ${({ theme }) => theme.size['4']} 0 0;
  list-style: none;
`;

/** Колонка дня: стовпчик притиснутий до низу, під ним — день тижня. */
const Step = styled.li<{ $state: 'past' | 'today' | 'future' }>`
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.size['4']};
  height: calc(${({ theme }) => theme.size['40']} * 2);
  color: ${({ theme, $state }) => ($state === 'today' ? theme.content.usual.accent : theme.content.usual.muted)};
  font: ${({ theme, $state }) => ($state === 'today' ? theme.typography.caption['10-strong'] : theme.typography.caption['10-base'])};
  text-align: center;
`;

/**
 * Стовпчик дня — кнопка без дії під бібліотечним Tooltip: наведення чи фокус показують % і суму дня
 * (коментар 24.11.2026), на mobile тап відкриває ту саму підказку знизу.
 * Підказка прив'язана до самого стовпчика й стоїть за 16px від його верху: бібліотека дає 12px (стрілка 8 + проміжок 4),
 * ще 4px — невидимий верхній відступ кнопки. Зона наведення — уся висота колонки (::before), щоб низькі стовпчики було легко зачепити.
 */
const StepButton = styled.button<{ $state: 'past' | 'today' | 'future'; $share: number }>`
  position: relative;
  display: block;
  width: 100%;
  height: calc((${({ theme }) => theme.size['40']} * 2 - ${({ theme }) => theme.size['20']}) * ${({ $share }) => $share});
  margin: ${({ theme }) => theme.size['4']} 0 0;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => `${theme.rounded.s} ${theme.rounded.s} 0 0`};
  background: ${({ theme, $state }) =>
    $state === 'today'
      ? theme.bg.marker.feedback.success
      : $state === 'past'
        ? `color-mix(in srgb, ${theme.bg.marker.feedback.success} 55%, transparent)`
        : theme.bg.action['raised-4']};
  cursor: default;

  &::before {
    content: '';
    position: absolute;
    inset: auto 0 0;
    height: calc(${({ theme }) => theme.size['40']} * 2 - ${({ theme }) => theme.size['20']});
  }

  &:hover,
  &:focus-visible {
    filter: brightness(1.25);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.brand};
    outline-offset: 2px;
  }
`;

/**
 * Суми кешбеку одним рядком: база тижня на підкладці (головна), поруч «Today → Tomorrow».
 * На mobile база — на всю ширину, «Today → Tomorrow» — під нею.
 */
const Sums = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['12']};
`;

/** Підкладка бази — як плитка «Bonuses received» у рядку профілю. */
const BaseTile = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['2']};
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['16']}`};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};

  @media ${MOBILE} {
    flex-basis: 100%;
  }
`;

const BaseValue = styled.span`
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.headline.h3};
`;

/** «Today → Tomorrow» — теж на підкладці, заввишки як плитка бази. */
const DaySums = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['16']}`};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};

  @media ${MOBILE} {
    flex-basis: 100%;
    justify-content: space-between;
  }
`;

const SumValue = styled.span`
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  white-space: nowrap;
`;

/** Стрілка «сьогодні → завтра» — шеврон без кола, по центру між сумами. */
const SumArrow = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ theme }) => theme.content.usual.muted};

  & > svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }
`;

/** Відсоток дня в підписі: сьогодні — акцентний, завтра — зелений (ставка росте). */
const RatePct = styled.span<{ $up?: boolean }>`
  color: ${({ theme, $up }) => ($up ? theme.content.marker.feedback.success : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

/** Сума над сьогоднішнім стовпчиком. */
const StepValue = styled.span`
  position: absolute;
  bottom: calc(100% + ${({ theme }) => theme.size['4']});
  left: 50%;
  translate: -50% 0;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  white-space: nowrap;
`;

/**
 * Аватар менеджера: фото, якщо бек його віддає, інакше — ігровий аватар у рамці (коментар 24.11.2026 «додати аватарку»).
 * Статусу «онлайн» немає: гравці лише прив'язані до менеджера списком, присутність не відстежується.
 */
const Portrait = styled.span`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: calc(${({ theme }) => theme.size['28']} * 2);
  height: calc(${({ theme }) => theme.size['28']} * 2);
  overflow: hidden;
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.surface.base};
  color: ${({ theme }) => theme.content.usual.regular};

  & > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

`;

/** Аватар без фото — картинка з власною рамкою, без кола й підкладки. */
const ManagerAvatar = styled.img`
  flex-shrink: 0;
  width: calc(${({ theme }) => theme.size['28']} * 2);
  height: calc(${({ theme }) => theme.size['28']} * 2);
  object-fit: contain;
`;

/** Контакти менеджера: дві плитки одна під одною — значення великим, телефон уміщається повністю. */
const Contacts = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.size['8']};
`;

const Contact = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};
`;

const ContactIcon = styled.span`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['40']};
  height: ${({ theme }) => theme.size['40']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['raised-3']};
  color: ${({ theme }) => theme.content.usual.accent};

  & > svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

const ContactValue = styled.span`
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  white-space: nowrap;
`;

/** Месенджери на desktop: три кнопки в ряд, притиснуті до низу картки. На mobile — замість них MessengerRows. */
const Messengers = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};
  margin-top: auto;

  & > * {
    width: 100%;
  }

  @media ${MOBILE} {
    display: none;
  }
`;

/**
 * Месенджери на mobile — рядки List cell/Support: на вузькому екрані три кнопки з лого й назвою тиснуться,
 * рядок на всю ширину читається краще. Між рядками 2, групу скруглено.
 */
const MessengerRows = styled.div`
  display: none;

  @media ${MOBILE} {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.size['2']};
    margin-top: auto;
    overflow: hidden;
    border-radius: ${({ theme }) => theme.rounded.m};
  }
`;

/** Матриця рівнів: desktop — 4 колонки, mobile — картки одна під одною (без гортання вбік). */
const Levels = styled.ul`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  padding: ${({ theme }) => theme.size['10']} 0 0;
  list-style: none;

  @media ${MOBILE} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${({ theme }) => theme.size['16']};
  }
`;

type LevelState = 'reached' | 'active' | 'locked';

/**
 * Заповнення смуги рівня в матриці (демо, рішення 18.11.2026): пройдені — повні, поточний — половина (найвищий — повний),
 * далі кожен наступний — удвічі менше. Для Silver: 100 / 50 / 25 / 12.5; для Platinum — усі повні.
 */
const levelFill = (i: number, current: number) =>
  i < current ? 100 : i === current ? (current === LEVELS.length - 1 ? 100 : 50) : 50 / 2 ** (i - current);

/**
 * Картка рівня (референс — тарифні картки казино, у стилі GGBET): тло — метал рівня згори, що тане в поверхню,
 * приглушені: основний тон 22% згори, обводка 10%, обводка кольору рівня; поточний — рамка 2px brand і бейдж «Your level» (Badge brand) на ній. Закритий — замки.
 */
const LevelCard = styled.li<{ $level: VipLevelId; $state: LevelState; $next?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.l};
  background: ${({ theme, $level }) =>
    `linear-gradient(180deg, color-mix(in srgb, ${tierTones(theme, $level)[1]} 22%, transparent), transparent 70%), ${theme.bg.surface['raised-3']}`};
  box-shadow: ${({ theme, $level, $state }) => {
    const [light] = tierTones(theme, $level);
    return $state === 'active'
      ? `inset 0 0 0 2px ${theme.border.usual.brand}`
      : `inset 0 0 0 1px color-mix(in srgb, ${light} 10%, transparent)`;
  }};
  position: relative;
  scroll-snap-align: start;

  ${({ $next }) => $next && nextLevel}
`;

/** Перевага наступного рівня в описі банера — жирним brand-помаранчевим, щоб вирізнялась у тексті. */
const PerkHighlight = styled.strong`
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

/**
 * Наступний рівень позначено постійно (коментар 24.11.2026, варіант 3): рамка 2px в основному тоні металу рівня
 * і бейдж «Next level» на ній — видно й без кнопки, і без анімацій.
 */
const nextLevel = css<{ $level: VipLevelId }>`
  box-shadow: ${({ theme, $level }) => `inset 0 0 0 2px ${tierTones(theme, $level)[1]}`};
`;

const shineSweep = keyframes`
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
`;

/**
 * Відблиск по металу після «See … benefits»: одна діагональна смуга світла проходить через картку за 1.2 с.
 * Окремий шар з overflow: hidden — бейдж «Next level» на рамці не обрізається. Без руху — нічого не показуємо.
 */
const Shine = styled.span<{ $level: VipLevelId }>`
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(
      110deg,
      transparent 30%,
      ${({ theme, $level }) => `color-mix(in srgb, ${tierTones(theme, $level)[0]} 35%, transparent)`} 50%,
      transparent 70%
    );
    transform: translateX(-100%);
    animation: ${shineSweep} 1.2s ease-in-out both;
  }

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

/** Ярлик на верхній рамці картки по центру: «Your level» (Badge brand) чи «Next level» (Badge warning). */
const CurrentTag = styled.span`
  position: absolute;
  top: 0;
  left: 50%;
  translate: -50% -50%;
`;

const LevelHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Монета рівня — кольорова в усіх станах: гравець бачить, який метал на нього чекає. */
const LevelCoin = styled.img`
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['40']};
  height: ${({ theme }) => theme.size['40']};
`;

const LevelName = styled.span<{ $level: VipLevelId }>`
  color: ${({ theme, $level }) => tierTones(theme, $level)[0]};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

const LevelAmount = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.headline.h2};
`;

/** Розділювач «Benefits» — підпис по центру між двома лініями. */
/** Смуга рівня з позначкою праворуч: галочка й 100% (заповнено) чи відсоток. */
const FillRow = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};

  & > :first-child {
    flex: 1;
    min-width: 0;
  }

  & > :last-child {
    flex-shrink: 0;
  }
`;

const FillDone = styled.span<{ $level: VipLevelId }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  color: ${({ theme, $level }) => tierTones(theme, $level)[0]};
  font: ${({ theme }) => theme.typography.caption['10-strong']};

  & > svg {
    width: ${({ theme }) => theme.size['12']};
    height: ${({ theme }) => theme.size['12']};
  }
`;

const FillValue = styled.span`
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.caption['10-strong']};
`;

const PerksDivider = styled.p`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  margin: ${({ theme }) => theme.size['4']} 0 0;
  color: ${({ theme }) => theme.content.usual.muted};
  font: ${({ theme }) => theme.typography.caption['10-base']};

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.border.usual['w-base']};
  }
`;

const Perks = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Perk = styled.li<{ $level: VipLevelId; $locked: boolean }>`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['8']};
  color: ${({ theme, $locked }) => ($locked ? theme.content.usual.regular : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  & > svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
    color: ${({ theme, $level }) => tierTones(theme, $level)[1]};
  }
`;

/**
 * Картка рівня без порогів (рішення 24.11.2026): замість суми ставок і смуги — головна перевага великим (кешбек у кольорі
 * металу рівня), у закритих поруч — приріст кешбеку до поточного рівня; решта переваг — плашкою рядків «назва — значення» від лівого краю.
 */
const LevelHero = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['2']};
`;

const HeroValue = styled.p<{ $level: VipLevelId }>`
  display: flex;
  align-items: baseline;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  color: ${({ theme, $level }) => tierTones(theme, $level)[0]};
  font: ${({ theme }) => theme.typography.headline.h1};
`;

/** Приріст до поточного рівня — зелений, як «+1.5%» у кешбеку. */
const Gain = styled.span`
  color: ${({ theme }) => theme.content.marker.feedback.success};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  white-space: nowrap;
`;

const PerkRows = styled.dl`
  display: flex;
  flex-direction: column;
  margin: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: color-mix(in srgb, ${({ theme }) => theme.bg.surface.base} 70%, transparent);

  /* Підпис згори, значення під ним — обидва від лівого краю плашки, як у плитках переваг; у вузькій картці (4 колонки) суми до 5 000 000 UAH не тиснуть підпис. */
  & > div {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: ${({ theme }) => theme.size['2']};
    padding: ${({ theme }) => `${theme.size['8']} ${theme.size['12']}`};
  }

  & > div + div {
    box-shadow: inset 0 1px 0 ${({ theme }) => theme.border.usual['w-base']};
  }

  & dt {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['8']};
    min-width: 0;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  & dt > svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }

  & dd {
    margin: 0;
    /* Значення — під текстом підпису, а не під іконкою: іконка 16 + відступ 8. */
    padding-left: calc(${({ theme }) => theme.size['16']} + ${({ theme }) => theme.size['8']});
  }
`;

const PerkValue = styled.span<{ $locked: boolean }>`
  color: ${({ theme, $locked }) => ($locked ? theme.content.usual.regular : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  white-space: nowrap;
`;

/** Число з рядка рівня: «1 200 UAH» → 1200, «10.5%» → 10.5. */
const amountOf = (value: string) => Number.parseFloat(value.replace(/[^\d.]/g, ''));

/** Приріст значення рівня відносно поточного: «+5%», «+4 000 UAH»; немає приросту — undefined. */
function gainOf(value: string, base: string) {
  const diff = amountOf(value) - amountOf(base);
  if (!(diff > 0)) return undefined;
  return value.endsWith('%') ? `+${Number(diff.toFixed(1))}%` : `+${num(diff)} UAH`;
}

// ——— Блоки ———

/**
 * Умови кешбеку — повноцінна модалка (Modal @gg/ui), а не тултип: у тултипа бібліотеки немає таблиць і плашок,
 * а довідку промо гравці читають розділами (коментар стейкхолдера 24.11.2026). На mobile Modal сам притиснутий до низу.
 * Зміст — GGPROD-13422: цикл, % за днями, формула (Callout), правила; одна дія — «Got it».
 */
const InfoSections = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};

  & p,
  & ul {
    margin: 0;
  }
`;

const InfoSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
`;

const InfoHeading = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

/** % за днями — 7 плиток: день згори, відсоток під ним; сьогодні — brand-обводка. */
const RateTable = styled.dl`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['4']};
  margin: 0;

  & > div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: ${({ theme }) => theme.size['2']};
    padding: ${({ theme }) => `${theme.size['8']} 0`};
    border-radius: ${({ theme }) => theme.rounded.m};
    background: ${({ theme }) => theme.bg.surface.base};
  }

  & > div[aria-current] {
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual.brand};
  }

  & dt {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  & dd {
    margin: 0;
    color: ${({ theme }) => theme.content.usual.accent};
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
  }
`;

const InfoList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  padding-left: ${({ theme }) => theme.size['20']};
`;

/** «i» біля заголовка Cashback → модалка з умовами. day — поточний день циклу (підсвічений у таблиці). */
function CashbackInfo({ day }: { day?: number }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="tertiary" size="md" icon={<Icons.InfoIcon />} aria-label="About cashback" aria-haspopup="dialog" onClick={() => setOpen(true)} />
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="How cashback works"
        closeLabel="Close"
        actions={<ActionGroup primary={{ label: 'Got it', onClick: () => setOpen(false) }} />}
      >
        <InfoSections>
          <p>Cashback grows every day of a 7-day cycle — from Monday to Sunday. The longer you wait, the bigger the rate.</p>
          <InfoSection>
            <InfoHeading>Rate by day</InfoHeading>
            <RateTable>
              {CASHBACK_RATES.map((r, i) => (
                <div key={DAYS[i]} aria-current={day === i + 1 ? 'date' : undefined}>
                  <dt>{DAYS[i]}</dt>
                  <dd>{r}%</dd>
                </div>
              ))}
            </RateTable>
          </InfoSection>
          <InfoSection>
            <InfoHeading>How it&apos;s calculated</InfoHeading>
            <Callout variant="info" title="(bets − winnings − bonus transfers) × rate of the day" />
          </InfoSection>
          <InfoSection>
            <InfoHeading>Good to know</InfoHeading>
            <InfoList>
              <li>Only bets with real balance count.</li>
              <li>Bonus transfers include all bonuses of the week.</li>
              <li>You can claim cashback once a week. Not claimed by Sunday? We&apos;ll credit it automatically.</li>
            </InfoList>
          </InfoSection>
        </InfoSections>
      </Modal>
    </>
  );
}

/**
 * Кешбек тижня — контент як у Figma 6193:7810: «You earned (5%)» → «Tomorrow sum (+1.5%)», «Day N of 7. Wait … to get the full amount!»,
 * сходинки сум за днями (варіант 3), кнопка «Get N% cashback». Числа — за GGPROD-13422: % дня 2–10, цикл 7 днів (а не 5, як в ескізі).
 * Після клейму — «Claimed this week», шкала тьмяна, кнопка недоступна до понеділка.
 */
function CashbackCard({ cashback, onClaim }: { cashback: VipCashback; onClaim: () => void }) {
  const days = CASHBACK_RATES.length;
  const rate = CASHBACK_RATES[cashback.day - 1]!;
  const tomorrowRate = CASHBACK_RATES[cashback.day];
  const amount = cashbackAmount(cashback);
  const tomorrow = tomorrowRate !== undefined ? cashbackAmount({ ...cashback, day: cashback.day + 1 }) : undefined;
  const left = days - cashback.day;
  const short = (v: number) => uah(v).replace('.00 UAH', '');
  // Підказка над стовпчиком — лише одна: інакше стара, що ще гасне (чи лишилась на фокусі після кліку), висить поруч із новою.
  const [openDay, setOpenDay] = useState<number | null>(null);
  return (
    <Card>
      {/* Усі суми одним рядком (коментар 24.11.2026): база тижня, сьогодні й завтра — картка не вища, ніж була, менеджер поруч не тягнеться. */}
      <Sums>
        {/* Головна сума — база тижня на підкладці, як «Bonuses received» у профілі. */}
        <BaseTile>
          {/* div, а не p: усередині — <dialog> модалки умов, а він не може бути нащадком <p>. */}
          <Caption as="div">
            Cashback base
            <CaptionInfoSlot>
              {/* Desktop — підказка з формулою; mobile (вкладка без заголовка з «i») — повні умови кешбеку. */}
              <DesktopInline>
                <InfoHint label="How the base is calculated" title="Cashback base">
                  Bets − winnings − bonus transfers this week. Cashback = base × rate of the day.
                </InfoHint>
              </DesktopInline>
              <MobileInline>
                <CashbackInfo day={cashback.day} />
              </MobileInline>
            </CaptionInfoSlot>
          </Caption>
          <BaseValue>{num(cashback.base)} UAH</BaseValue>
        </BaseTile>
        {/* Поруч: сьогодні → завтра — скільки дасть один день очікування. */}
        <DaySums>
          <Stack>
            <Caption>
              {cashback.claimed ? (
                'Claimed this week'
              ) : (
                <>
                  Today · <RatePct>{rate}%</RatePct>
                </>
              )}
            </Caption>
            <SumValue>{uah(cashback.claimed ? 0 : amount)}</SumValue>
          </Stack>
          {!cashback.claimed && tomorrow !== undefined && (
            <>
              <SumArrow aria-hidden>
                <Icons.ChevronRightIcon />
              </SumArrow>
              <Stack>
                <Caption>
                  Tomorrow · <RatePct $up>{tomorrowRate}%</RatePct>
                </Caption>
                <SumValue>{uah(tomorrow)}</SumValue>
              </Stack>
            </>
          )}
        </DaySums>
      </Sums>
      <Ladder aria-label="Cashback amount by day">
        {CASHBACK_RATES.map((r, i) => {
          const state = cashback.claimed || i + 1 > cashback.day ? 'future' : i + 1 === cashback.day ? 'today' : 'past';
          const sum = uah(cashbackAmount({ ...cashback, day: i + 1 }));
          return (
            <Step key={DAYS[i]} $state={state} aria-current={i + 1 === cashback.day ? 'date' : undefined}>
              <Tooltip
                content={`${r}% · ${sum}`}
                title={DAYS[i]}
                closeLabel="Close"
                open={openDay === i}
                onOpenChange={(open) => setOpenDay((cur) => (open ? i : cur === i ? null : cur))}
              >
                <StepButton type="button" $state={state} $share={r / CASHBACK_RATES[CASHBACK_RATES.length - 1]!} aria-label={`${DAYS[i]}, ${r}%`}>
                  {state === 'today' && <StepValue aria-hidden>{short(cashbackAmount({ ...cashback, day: i + 1 }))}</StepValue>}
                </StepButton>
              </Tooltip>
              <span aria-hidden>{DAYS[i]}</span>
            </Step>
          );
        })}
      </Ladder>
      <Caption>
        {cashback.claimed ? (
          'New charges will start next week.'
        ) : left > 0 ? (
          <>
            <Strong>
              Day {cashback.day} of {days}.
            </Strong>{' '}
            Wait {left} more {left === 1 ? 'day' : 'days'} to get the full amount!
          </>
        ) : (
          <>
            <Strong>
              Day {days} of {days}.
            </Strong>{' '}
            Today is the full amount.
          </>
        )}
      </Caption>
      <Button variant="finance" size="lg" disabled={cashback.claimed} onClick={onClaim}>
        {cashback.claimed ? 'Cashback claimed' : `Get ${rate}% cashback`}
      </Button>
    </Card>
  );
}

const MESSENGERS: { network: SocialNetwork; label: string; href: string }[] = [
  { network: 'telegram', label: 'Telegram', href: '#telegram' },
  { network: 'whatsapp', label: 'WhatsApp', href: '#whatsapp' },
  { network: 'viber', label: 'Viber', href: '#viber' },
];

/**
 * VIP-менеджер: аватар (фото чи іконка), без статусу «онлайн»; графік однаковий для всіх,
 * спільна VIP-лінія; месенджери — унизу картки, урівень із кнопкою кешбеку.
 */
function ManagerCard({ photo }: { photo?: string }) {
  return (
    <Card>
      <Profile>
        {photo ? (
          <Portrait aria-hidden>
            <img src={photo} alt="" />
          </Portrait>
        ) : (
          <ManagerAvatar src="/core/home/avatar.png" alt="" />
        )}
        <Stack>
          <NameRow>Dmytro</NameRow>
          <Caption>Your personal VIP manager</Caption>
        </Stack>
      </Profile>
      {/* Графік і VIP-лінія — двома плитками: підпис, значення великим. */}
      <Contacts>
        <Contact>
          <ContactIcon aria-hidden>
            <Icons.TimerIcon />
          </ContactIcon>
          <Stack>
            <Caption>Mon – Fri, Kyiv time</Caption>
            <ContactValue>10:00 – 19:00</ContactValue>
          </Stack>
        </Contact>
        <Contact>
          <ContactIcon aria-hidden>
            <Icons.PhoneIcon />
          </ContactIcon>
          <Stack>
            <Caption>VIP line</Caption>
            <ContactValue>+38 (063) 000-000-00</ContactValue>
          </Stack>
        </Contact>
      </Contacts>
      <Messengers>
        {MESSENGERS.map((m) => (
          <Button
            key={m.network}
            variant="secondary"
            size="lg"
            leadingIcon={<SocialIcon network={m.network} size="sm" colored />}
            onClick={() => window.open(m.href, '_self')}
          >
            {m.label}
          </Button>
        ))}
      </Messengers>
      <MessengerRows>
        {MESSENGERS.map((m) => (
          <ListCellSupport
            key={m.network}
            href={m.href}
            icon={<SocialIcon network={m.network} colored />}
            title={m.label}
            externalLabel="(opens in a new tab)"
          />
        ))}
      </MessengerRows>
    </Card>
  );
}

function LevelBadge({ state }: { state: 'reached' | 'active' | 'locked' }) {
  if (state === 'active')
    return (
      <Badge variant="success" lowContrast>
        Your level
      </Badge>
    );
  return (
    <Badge variant="neutral" lowContrast leadingIcon={state === 'reached' ? <Icons.CheckIcon /> : <Icons.LockIcon />}>
      {state === 'reached' ? 'Reached' : 'Locked'}
    </Badge>
  );
}

/** Назва переваги з «i» (між ними 8 — від InfoSlot). */
/**
 * «i» в підписі 12: рядок там 16, а InfoSlot розрахований на рядок 20 — без цього «i» сідала на 2 px нижче за текст.
 * Слот заввишки 16, кнопка 32 — по центру; при переносі назви «i» стоїть після останнього рядка.
 */
const CaptionInfoSlot = styled(InfoSlot)`
  height: ${({ theme }) => theme.size['16']};
`;

/** Останнє слово назви й «i» — разом, щоб «i» не переносилась сама на новий рядок. */
const NoWrap = styled.span`
  white-space: nowrap;
`;

function BenefitTitle({ benefit }: { benefit: VipBenefit }) {
  if (!benefit.info) return <span>{benefit.title}</span>;
  const cut = benefit.title.lastIndexOf(' ');
  const head = cut > 0 ? benefit.title.slice(0, cut + 1) : '';
  const last = cut > 0 ? benefit.title.slice(cut + 1) : benefit.title;
  return (
    <span>
      {head}
      <NoWrap>
        {last}
        <CaptionInfoSlot>
          <InfoHint label={`About ${benefit.title.toLowerCase()}`} title={benefit.title}>
            {benefit.info}
          </InfoHint>
        </CaptionInfoSlot>
      </NoWrap>
    </span>
  );
}

// ——— Щотижневий PRO-бонус ———

/**
 * Умови PRO-бонусу за рівнем: мін. депозит за 24 години й макс. сума бонусу з оферу — залежать від рівня (Slack 05.12.2026).
 * Числа — приклад для прототипу; справжні умови оновлюються раз на тиждень.
 */
const PRO_BONUS: Record<VipLevelId, { minDeposit: string; maxBonus: string }> = {
  bronze: { minDeposit: '500 UAH', maxBonus: '5 000 UAH' },
  silver: { minDeposit: '1 000 UAH', maxBonus: '10 000 UAH' },
  gold: { minDeposit: '2 000 UAH', maxBonus: '20 000 UAH' },
  platinum: { minDeposit: '5 000 UAH', maxBonus: '50 000 UAH' },
};

const ProCard = styled(Card)`
  gap: ${({ theme }) => theme.size['12']};
`;

/**
 * Умови оферу: ліворуч герой «100%» на теплому брендовому підсвіті з прикладом «депозит → бонус», праворуч три умови
 * плитками з іконкою в брендовій плашці (як у «My benefits»). Mobile — герой на всю ширину, умови трьома колонками під ним.
 */
/**
 * Згори дві колонки однакової ширини й висоти: герой «100%» і умови списком — краї рівні і згори, і знизу.
 * Під ними на всю ширину — Callout: як отримати й на яких ставках відіграш. Mobile — одна колонка: герой → умови → як отримати.
 */
const ProOffer = styled.div`
  display: grid;
  grid-template-areas:
    'hero terms'
    'steps steps';
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};

  @media ${MOBILE} {
    grid-template-areas:
      'hero'
      'terms'
      'steps';
    grid-template-columns: minmax(0, 1fr);
  }
`;

const ProTerms = styled.div`
  grid-area: terms;
`;

const ProHow = styled(Callout)`
  grid-area: steps;
`;

const ProHero = styled.div`
  grid-area: hero;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  overflow: hidden;
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  border-radius: ${({ theme }) => theme.rounded.m};
  /* Звичайна плашка — той самий фон, що в рядків ListCell поруч: без брендового підсвіту й рамки, акцент лише «100%». */
  background: ${({ theme }) => theme.bg.action.base};
`;

const ProPercent = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  color: ${({ theme }) => theme.content.usual.brand};
  font: ${({ theme }) => theme.typography.headline.h1};

  /* «deposit bonus» — одним рядком: не влазить поруч із 100% — переходить під нього цілим. */
  & > span {
    color: ${({ theme }) => theme.content.usual.accent};
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
    white-space: nowrap;
  }
`;

/** Приклад: «1 000 UAH → +1 000 UAH bonus» — бонус зеленим, щоб «100%» читалось як подвоєння. */
const ProExample = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  & > svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }

  & > strong {
    color: ${({ theme }) => theme.content.marker.feedback.success};
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }
`;

/** Деталі в «i»: як рахується сума депозитів і скільки разів можна отримати. */
const PRO_BONUS_INFO = (
  <>
    <p>The offer runs for 7 days, from Wednesday to Tuesday. We send it by email and in your notifications.</p>
    <p>
      The bonus counts deposits made within one 24-hour window — not the whole week. If you deposit on several days, you get the bonus for the
      day with the biggest total.
    </p>
    <p>You can get the bonus several times during the offer, until you reach the maximum bonus. Each time, make a new minimum deposit first.</p>
  </>
);

/**
 * Щотижневий PRO-бонус — статичний інформаційний блок (Slack 05.12.2026): лише умови оферу цього тижня, без лічильників
 * «скільки задепозитив / отримав» — нарахування ручне, реальних цифр у нас немає. Умови залежать від рівня.
 */
function ProBonus({ level }: { level: VipLevelId }) {
  const terms = PRO_BONUS[level];
  return (
    <Stack $gap="16">
      <BlockTitle icon={<Icons.PromotionsIcon />} info={<InfoHint label="About the weekly PRO bonus" title="Weekly PRO bonus">{PRO_BONUS_INFO}</InfoHint>}>
        Weekly PRO bonus
      </BlockTitle>
      <ProCard>
        <ProOffer>
          <ProHero>
            <Caption>This week&apos;s offer · Wednesday – Tuesday</Caption>
            <ProPercent>
              100%<span>deposit bonus</span>
            </ProPercent>
            <ProExample>
              Deposit {terms.minDeposit} <Icons.ArrowMiniRightIcon aria-hidden /> <strong>+{terms.minDeposit} bonus</strong>
            </ProExample>
          </ProHero>
          {/* Умови — бібліотечний List: рядки ListCell «іконка · назва · значення праворуч», між ними 1px. */}
          <ProTerms>
            <List aria-label="Offer terms">
              <ListCell icon={<Icons.DepositIcon />} title="Min deposits in 24 h" value={terms.minDeposit} />
              <ListCell icon={<Icons.BonusIcon />} title="Max bonus" value={terms.maxBonus} />
              <ListCell icon={<Icons.WageringSlotsIcon />} title="Wager" value="x10" />
            </List>
          </ProTerms>
          {/* Як отримати — бібліотечний Callout (за USAGE — для умов бонусу): на всю ширину, без порожнечі праворуч. */}
          <ProHow
            variant="info"
            title="How to get the bonus"
            description={
              <>
                Make deposits of {terms.minDeposit} or more within any 24 hours of the offer, then contact your VIP manager or support — we&apos;ll
                credit the bonus. Wagering: sports bets with odds from 1.50 and slots.
              </>
            }
          />
        </ProOffer>
      </ProCard>
    </Stack>
  );
}

// ——— Сторінка ———

/**
 * Сторінка «VIP club». level — поточний рівень; cashback — динамічний кешбек (null — немає: UA і BET до запуску);
 * onClaim — «Claim». Заклику «Play now» / «Deposit» внизу немає (рішення 18.11.2026);
 * balance — баланс у шапці; onMenuItem — пункти меню кабінету.
 */
export function VipPage({
  level = 'silver',
  cashback = null,
  onClaim,
  balance,
  onMenuItem,
  benefits: benefitsProp,
  showProgress = false,
  proOffer = false,
}: {
  /**
   * Концепт 07.12.2026 (Slack 05.12.2026): блок щотижневого PRO-бонусу (лише умови, без лічильників) і ліміт як
   * «Max single withdrawal» — максимум однієї транзакції, залежить від платіжної системи.
   */
  proOffer?: boolean;
  /**
   * Показувати, скільки ставок до рівня: сума й прогрес у банері, «Total bets to reach the level» і смуги в матриці.
   * Типово — ні (рішення 24.11.2026): перехід між рівнями не гарантований сумою, тож банер «Keep betting to unlock …»,
   * а картки рівнів — з кешбеком великим і приростом переваг замість порогів. true — запасний варіант, якщо пороги дозволять показувати.
   */
  showProgress?: boolean;
  level?: VipLevelId;
  cashback?: VipCashback | null;
  onClaim?: () => void;
  balance?: string;
  onMenuItem?: (id: CabinetSection) => void;
  /** Переваги гравця (з бека); типово — переваги рівня з Figma. */
  benefits?: VipBenefit[];
}) {
  const index = LEVELS.findIndex((l) => l.id === level);
  const current = LEVELS[index]!;
  const next = LEVELS[index + 1];
  const coin = useCoinImage();

  const benefits = benefitsProp ?? levelBenefits(level, proOffer);
  const withdrawalLabel = proOffer ? 'Max single withdrawal' : 'Withdrawal limit';

  // «See … benefits»: плавна прокрутка до картки наступного рівня по центру, фокус на неї (клавіатура й скрінрідер теж там),
  // а коли прокрутка скінчилась — один відблиск по картці (1.2 с). Під час прокрутки анімація смикалась.
  const [highlight, setHighlight] = useState<VipLevelId | null>(null);
  const [highlightRun, setHighlightRun] = useState(0);
  const highlightTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const clearHighlightTimers = () => {
    highlightTimers.current.forEach(clearTimeout);
    highlightTimers.current = [];
  };
  useEffect(() => clearHighlightTimers, []);
  const showLevel = (id: VipLevelId) => {
    const card = document.getElementById(`vip-level-${id}`);
    if (!card) return;
    clearHighlightTimers();
    setHighlight(null);
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      document.removeEventListener('scrollend', start, true);
      setHighlight(id);
      setHighlightRun((n) => n + 1);
      highlightTimers.current.push(setTimeout(() => setHighlight(null), 1400));
    };
    // scrollend не спливає, тож ловимо його на документі у фазі перехоплення — і для вікна, і для контейнера прокрутки.
    // Якщо картка вже на місці, прокрутки й scrollend не буде — тоді стартуємо за запасним таймером.
    document.addEventListener('scrollend', start, true);
    highlightTimers.current.push(setTimeout(start, 900));
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card.focus({ preventScroll: true });
  };

  // Акцентний банер наступного рівня — бібліотечний BonusBanner: теплий брендовий градієнт, крапки, монета наступного рівня,
  // прогрес до нього (progress) і що він дасть. Кнопка — не «Upgrade» (рівень не купується), а до матриці рівнів: без заклику ставити.
  const nextBanner = next && (
    <BonusBanner
      pattern
      image={coin(next.id)}
      title={showProgress ? `${num(next.from - TOTAL_BETS)} UAH to ${next.name} level` : `Keep betting to unlock ${next.name}`}
      description={
        // Переваги наступного рівня — жирним помаранчевим, щоб вирізнялись у тексті (коментар 24.11.2026).
        <>
          {next.name} unlocks <PerkHighlight>{next.cashback} cashback</PerkHighlight>,{' '}
          <PerkHighlight>{next.birthday} birthday gift</PerkHighlight> and a{' '}
          <PerkHighlight>
            {next.withdrawalLimit} {withdrawalLabel.toLowerCase()}
          </PerkHighlight>
          .
        </>
      }
      progress={
        showProgress
          ? { value: TOTAL_BETS - current.from, max: next.from - current.from, label: `${num(TOTAL_BETS)} / ${num(next.from)} UAH`, 'aria-label': `Progress to ${next.name}` }
          : undefined
      }
      button={{
        label: `See ${next.name} benefits`,
        onClick: () => showLevel(next.id),
      }}
    />
  );

  const cashbackTitle = (
    <BlockTitle icon={<Icons.BonusBuyIcon />} info={<CashbackInfo day={cashback?.day} />}>
      Cashback
    </BlockTitle>
  );
  const managerTitle = <BlockTitle icon={<Icons.SupportIcon />}>VIP manager</BlockTitle>;
  const benefitsTitle = <BlockTitle icon={<Icons.AchiveIcon />}>My benefits</BlockTitle>;
  const benefitTiles = (
    <Tiles $cols={benefitColumns(benefits.length)}>
      {benefits.map((b) => {
        const locked = Boolean(b.unlocksAt);
        return (
          <Tile key={b.id} $locked={locked}>
            <TileLabel>
              <TileIcon $locked={locked} aria-hidden>
                {locked ? <Icons.LockIcon /> : b.icon}
              </TileIcon>
              <BenefitTitle benefit={b} />
              {b.isNew && !locked && (
                <TileBadge>
                  <Badge variant="success" lowContrast>
                    New
                  </Badge>
                </TileBadge>
              )}
            </TileLabel>
            <Stack>
              <TileValue $locked={locked}>{b.value}</TileValue>
              {locked ? (
                <TileNext>Unlocks at {b.unlocksAt}</TileNext>
              ) : (
                next &&
                b.next && (
                  <TileNext>
                    {next.name}: {b.next}
                  </TileNext>
                )
              )}
            </Stack>
          </Tile>
        );
      })}
    </Tiles>
  );
  const cashbackCard = cashback && <CashbackCard cashback={cashback} onClaim={() => onClaim?.()} />;

  // Картки рівнів — і в окремій панелі «Level matrix», і (концепт PRO) розділом основної панелі.
  const levelCards = (
    <Levels>
      {LEVELS.map((l, i) => {
        const state: LevelState = i < index ? 'reached' : i === index ? 'active' : 'locked';
        return (
          <LevelCard
            key={l.id}
            id={`vip-level-${l.id}`}
            tabIndex={-1}
            $level={l.id}
            $state={state}
            $next={l.id === next?.id}
            aria-current={state === 'active' ? 'true' : undefined}
          >
            {state === 'active' && (
              <CurrentTag>
                <Badge variant="brand">Your level</Badge>
              </CurrentTag>
            )}
            {l.id === next?.id && (
              <>
                <CurrentTag>
                  <Badge variant="warning">Next level</Badge>
                </CurrentTag>
                {/* Ключ — щоб відблиск програвався заново на кожне натискання. */}
                {highlight === l.id && <Shine key={highlightRun} $level={l.id} aria-hidden />}
              </>
            )}
            <LevelHead>
              <LevelCoin src={coin(l.id)} alt="" />
              <LevelName $level={l.id}>{l.name}</LevelName>
              {state !== 'active' && (
                <TileBadge>
                  <LevelBadge state={state} />
                </TileBadge>
              )}
            </LevelHead>
            {!showProgress && (
              <>
                <LevelHero>
                  <HeroValue $level={l.id}>
                    {l.cashback}
                    {state === 'locked' && gainOf(l.cashback, current.cashback) && (
                      <Gain>{gainOf(l.cashback, current.cashback)}</Gain>
                    )}
                  </HeroValue>
                  <Caption>Cashback every Monday</Caption>
                </LevelHero>
                <PerkRows>
                  {[
                    { label: 'Birthday gift', icon: <Icons.BonusIcon />, value: l.birthday },
                    { label: 'Anniversary bonus', icon: <Icons.SpecialIcon />, value: l.anniversary },
                    { label: withdrawalLabel, icon: <Icons.CashboxDefaultIcon />, value: l.withdrawalLimit },
                  ].map((p) => (
                    <div key={p.label}>
                      <dt>
                        {p.icon}
                        {p.label}
                      </dt>
                      <dd>
                        <PerkValue $locked={state === 'locked'}>{p.value}</PerkValue>
                      </dd>
                    </div>
                  ))}
                </PerkRows>
              </>
            )}
            {showProgress && (
              <Stack>
                <LevelAmount>{num(l.from)} UAH</LevelAmount>
                <Caption>Total bets to reach the level</Caption>
              </Stack>
            )}
            {showProgress && (
            <FillRow>
              <ProgressBar value={levelFill(i, index)} max={100} aria-label={`${l.name} level progress`} />
              {/* Праворуч від смуги: заповнена — галочка й 100% у кольорі рівня, інакше — відсоток. */}
              {levelFill(i, index) >= 100 ? (
                <FillDone $level={l.id} aria-hidden>
                  <Icons.CheckboxCircleIcon />
                  100%
                </FillDone>
              ) : (
                <FillValue aria-hidden>{levelFill(i, index)}%</FillValue>
              )}
            </FillRow>
            )}
            {showProgress && <PerksDivider>Benefits</PerksDivider>}
            {showProgress && (
            <Perks>
              {[
                `${l.cashback} cashback every Monday`,
                `${l.birthday} birthday gift`,
                `${l.anniversary} anniversary bonus`,
                `${l.withdrawalLimit} ${withdrawalLabel.toLowerCase()}`,
              ].map((text) => (
                <Perk key={text} $level={l.id} $locked={state === 'locked'}>
                  {state === 'locked' ? <Icons.LockIcon aria-hidden /> : <Icons.CheckboxCircleIcon aria-hidden />}
                  {text}
                </Perk>
              ))}
            </Perks>
            )}
          </LevelCard>
        );
      })}
    </Levels>
  );

  return (
    <CabinetChrome current="vip" vip balance={balance} onMenuItem={onMenuItem}>
      <Page>
        <CabinetTitle title="VIP club" />
        <Lead>Welcome to VIP club, Anna!</Lead>
        <Panel>
          {/* Рядок статусу: монета й рівень гравця, з якого часу у VIP, його цифри — замість профілю з поштою. */}
          <StatusRow>
            {/* Як у Figma 6193:7810: аватар, ім'я й бейдж рівня; під ними пошта й «VIP member since». */}
            <Profile>
              <Avatar>
                <img src="/core/avatar.png" alt="" />
              </Avatar>
              <Stack>
                <NameRow>
                  Anna Bureiko
                  <CustomBadge variant="vip">{current.name} level</CustomBadge>
                </NameRow>
                <Caption>
                  anna.anna@gmail.com
                  {/* Концепт PRO: без «VIP member since» — лише пошта. */}
                  {!proOffer && <DesktopInline> · VIP member since {MEMBER_SINCE}</DesktopInline>}
                </Caption>
              </Stack>
            </Profile>
            {/* Лише отримане гравцем (коментар стейкхолдера 24.11.2026): сума ставок поруч із бонусами виглядає як «програв більше, ніж отримав». */}
            <Stats>
              <div>
                <dt>Bonuses received</dt>
                <dd>{num(BONUSES_RECEIVED)} UAH</dd>
              </div>
              {!proOffer && (
                <MobileStat>
                  <dt>VIP since</dt>
                  <dd>{MEMBER_SINCE}</dd>
                </MobileStat>
              )}
            </Stats>
          </StatusRow>
          {/* Наступний рівень — окремим акцентним блоком між профілем і перевагами (desktop і mobile, як на mobile-ескізі 6178:5381). */}
          {nextBanner && <Block>{nextBanner}</Block>}
          <Block>
            {benefitsTitle}
            {benefitTiles}
          </Block>
          {/* PRO-бонус — над менеджером: отримати його можна лише через менеджера. */}
          {proOffer && (
            <Block>
              <ProBonus level={level} />
            </Block>
          )}
          {/* Переваги — окремим блоком: Panel ставить між блоками лінію-розділювач. */}
          <Block>
            <Columns $single={!cashback}>
              {cashbackCard && (
                <Stack $gap="16">
                  {cashbackTitle}
                  {cashbackCard}
                </Stack>
              )}
              <Stack $gap="16">
                {managerTitle}
                <ManagerCard />
              </Stack>
            </Columns>
            {/* Mobile: кешбек і менеджер — вкладками. */}
            <MobileOnly>
              {cashbackCard ? (
                <Tabs
                  variant="segment"
                  aria-label="Cashback and VIP manager"
                  items={[
                    { value: 'cashback', label: 'Cashback', icon: <Icons.CashbackDefaultIcon />, content: <TabContent>{cashbackCard}</TabContent> },
                    {
                      value: 'manager',
                      label: 'VIP manager',
                      icon: <Icons.SupportIcon />,
                      content: (
                        <TabContent>
                          <ManagerCard />
                        </TabContent>
                      ),
                    },
                  ]}
                />
              ) : (
                <>
                  {managerTitle}
                  <ManagerCard />
                </>
              )}
            </MobileOnly>
          </Block>
          {/* Концепт PRO: матриця рівнів — розділом тієї ж панелі, як решта (заголовок і картки в одному блоці, без проміжку). */}
          {proOffer && (
            <Block>
              <Stack $gap="16">
                <BlockTitle icon={<Icons.LeaguesIcon />}>Level matrix</BlockTitle>
                {levelCards}
              </Stack>
            </Block>
          )}
        </Panel>
        {!proOffer && (
          <Panel id="vip-levels">
            <Block>
              <BlockTitle icon={<Icons.LeaguesIcon />}>Level matrix</BlockTitle>
            </Block>
            <Block>{levelCards}</Block>
          </Panel>
        )}
      </Page>
    </CabinetChrome>
  );
}
