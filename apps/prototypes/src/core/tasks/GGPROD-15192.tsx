'use client';

import { ActionGroup, Icons, Modal, ScrollArea, Tabs, useCountdown } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { useDesktopWidth } from '../cabinet/parts';
import { money } from '../cashbox/Balance';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';
import { DIRECTIONS, Offers, ORDER, ORDINAL, Tiers, uah, type Deposit, type Direction, type Tier } from './GGPROD-15016';

// GGPROD-15192 (епік GGBET-6486 «Deposit Boosting»): між 1-м і 2-м депозитом гравець бачить модалки «Баланс близький до нуля» і «Баланс = 0» —
// тут їхні версії одразу з бонусом наступного депозиту; так само далі, у прототипі — 2–4-й. Ескіз — Figma GvQ08De0lVnQxF4o7bYPnp 10739:11589 (desktop); mobile — за модалкою
// 1-го депозиту 10534:25399, без таймера. Вміст (перемикач Casino / Betting і бонуси сходинок) — крок second з GGPROD-15016, без кубків. Варіант B — перший вигляд: дві плашки, картки й кнопка «Exit without bonus».
// Основний — за коментарями Олі (22.12.2026): бонуси квитками, замість плашок — дорожка депозитів, одна кнопка, нові тексти (звичайним регістром).
// Відмінності від ескізу (узгоджено 22.12.2026): баланс згадано в підзаголовку, номер депозиту — у заголовку й на стрічці плашок
// («for your second / third / fourth deposit» — рішення дизайнера). Плашки — картинки з Figma, стрічка набрана тим самим Klapt Cyrillic Bold. Головна кнопка помаранчева, як у модалці 1-го депозиту.
// Закрита модалка лишає на головній стікі віджет із таймером (10534:25787); клік по ньому знову відкриває ту саму модалку.

type CaseId = 'low' | 'zero';

/** Вигляд модалки: tickets — квитки й дорожка депозитів (основний); cards — плашки й картки, як у GGPROD-15016 (варіант B). */
type BonusView = 'cards' | 'tickets';

/** Депозити, до яких мотивує модалка: 1-й — окрема задача. */
type NextDeposit = Exclude<Deposit, 1>;

const CASES: Record<CaseId, { balance: number; lead: string; hook: string }> = {
  // Поріг «близько до нуля» — тестове значення.
  low: { balance: 14, lead: 'Your balance is running low.', hook: 'Your balance is running low!' },
  zero: { balance: 0, lead: 'Your balance is 0.', hook: 'Your balance is 0!' },
};

/** Іконки напрямків — як у виборі бонусу 1-го депозиту (Figma 10534:25437). */
const DIRECTION_ICON: Record<Direction, ReactNode> = {
  casino: <Icons.AllSlotsIcon />,
  betting: <Icons.BettingSportFootballIcon />,
};

/** Місце картинки в композиції, px з Figma: центр від середини сцени, верх, ширина, висота, поворот. */
interface Place {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  float?: Float;
}

/** Ширяння предмета — значення з живого коду модалки 1-го депозиту (Figma 10534:25225, Floaters.jsx). */
interface Float {
  /** Амплітуда, px: додатна — вгору, від'ємна — вниз (кубик і м'яч на desktop стоять одразу під плашками). */
  a: number;
  /** Нахил, °; знак — у який бік предмет дрейфує (на 40% амплітуди). */
  r: number;
  /** Тривалість циклу, с. */
  dur: number;
  /** Зсув початку, с, — щоб предмети не рухались синхронно. */
  delay: number;
}

interface ArtItem {
  /** Файл; плашка — ще й напрямок: стрічка залежить від депозиту. */
  src: string;
  /** Немає — на цій ширині картинки немає. */
  desktop?: Place;
  /** Desktop без плашок: предмети стоять на їхніх місцях, ближче до подарунка. */
  open?: Place;
  mobile?: Place;
  blend?: 'screen' | 'hard-light';
  /** Кільця навколо подарунка — ледь помітні. */
  ring?: boolean;
  /** Плашка «7 casino / 5 betting welcome bonuses». */
  badge?: Direction;
}

/** Порядок — як шари у Figma: світіння, кільця, подарунок, дрібні предмети, плашки. */
const ART: ArtItem[] = [
  { src: 'glow-1.svg', blend: 'screen', desktop: { x: 0, y: -17, w: 358, h: 360 }, mobile: { x: 0, y: 1, w: 296, h: 297 } },
  { src: 'glow-2.svg', blend: 'screen', desktop: { x: 0, y: -150, w: 619, h: 621 }, mobile: { x: 0, y: -109, w: 511, h: 513 } },
  { src: 'glow-3.svg', blend: 'hard-light', desktop: { x: 0, y: -17, w: 358, h: 360 }, mobile: { x: 0, y: 1, w: 296, h: 297 } },
  { src: 'ring-1.svg', ring: true, desktop: { x: 0, y: 23, w: 276, h: 276 }, mobile: { x: 0, y: 30, w: 227, h: 227 } },
  { src: 'ring-2.svg', ring: true, desktop: { x: -9, y: 55, w: 235, h: 235 }, mobile: { x: -7, y: 57, w: 194, h: 194 } },
  { src: 'gift.webp', desktop: { x: -1, y: 38, w: 246, h: 262 }, mobile: { x: -7, y: 37, w: 203, h: 216 } },
  { src: 'football.webp', open: { x: 182, y: 18, w: 78, h: 78, float: { a: 10, r: 6, dur: 5, delay: -2.5 } }, desktop: { x: 144, y: 9, w: 78, h: 78, float: { a: 10, r: 6, dur: 5, delay: -2.5 } } },
  { src: 'chip.webp', open: { x: -186, y: 26, w: 73, h: 78, float: { a: 8, r: -6, dur: 4.5, delay: 0 } }, desktop: { x: -170, y: 41, w: 73, h: 78, float: { a: 8, r: -6, dur: 4.5, delay: 0 } }, mobile: { x: -112, y: 13, w: 55, h: 58, rotate: 8, float: { a: 6, r: -6, dur: 4.5, delay: 0 } } },
  {
    src: 'badge-betting',
    badge: 'betting',
    desktop: { x: 251, y: 90, w: 180, h: 103 },
    mobile: { x: 80, y: 265, w: 144, h: 82 },
  },
  {
    src: 'badge-casino',
    badge: 'casino',
    desktop: { x: -251, y: 90, w: 180, h: 103 },
    mobile: { x: -79, y: 265, w: 144, h: 82 },
  },
  { src: 'dice.webp', open: { x: -216, y: 142, w: 120, h: 122, float: { a: 10, r: -3, dur: 5.5, delay: -4 } }, desktop: { x: -231, y: 211, w: 120, h: 122, float: { a: -10, r: -3, dur: 5.5, delay: -4 } }, mobile: { x: -142, y: 112, w: 98, h: 99, float: { a: 10, r: -3, dur: 5.5, delay: -4 } } },
  { src: 'basketball.webp', open: { x: 222, y: 130, w: 129, h: 129, float: { a: 10, r: 3, dur: 5, delay: -1.5 } }, desktop: { x: 228, y: 186, w: 129, h: 129, float: { a: -10, r: 3, dur: 5, delay: -1.5 } }, mobile: { x: 148, y: 142, w: 112, h: 111, float: { a: 10, r: 3, dur: 5, delay: -1.5 } } },
  { src: 'can.webp', open: { x: 312, y: 74, w: 59, h: 54, float: { a: 6, r: 8, dur: 4, delay: -3 } }, desktop: { x: 343, y: 79, w: 59, h: 54, float: { a: 6, r: 8, dur: 4, delay: -3 } } },
  { src: 'clover.webp', open: { x: -314, y: 70, w: 59, h: 87, float: { a: 6, r: -8, dur: 4.5, delay: -1 } }, desktop: { x: -345, y: 124, w: 59, h: 87, float: { a: 6, r: -8, dur: 4.5, delay: -1 } } },
];

/** Розмір з Figma, складений з токена: n / 2 × size/2. */
const unit = (n: number) => css`calc(${({ theme }) => theme.size['2']} * ${n / 2})`;

/** Вгору на --a з дрейфом --x і нахилом --r, легкий відкат і назад; --base — власний поворот предмета в макеті. */
const float = keyframes`
  0%, 100% { transform: translateX(-50%) rotate(var(--base)); }
  35% { transform: translateX(-50%) rotate(var(--base)) translate(var(--x), var(--a)) rotate(var(--r)); }
  70% { transform: translateX(-50%) rotate(var(--base)) translate(calc(var(--x) * 0.3), calc(var(--a) * 0.35)) rotate(calc(var(--r) * -0.5)); }
`;

/** Рух — лише якщо гравець не просив його зменшити. */
const floating = ({ a, r, dur, delay }: Float) => css`
  --a: ${unit(-a)};
  --x: ${unit(Math.sign(r) * Math.abs(a) * 0.4)};
  --r: ${r}deg;

  @media (prefers-reduced-motion: no-preference) {
    animation: ${float} ${dur}s ease-in-out ${delay}s infinite;
  }
`;

const place = (p?: Place) =>
  p
    ? css`
        display: block;
        top: ${unit(p.y)};
        left: calc(50% + ${unit(p.x)});
        width: ${unit(p.w)};
        height: ${unit(p.h)};
        --base: ${p.rotate ?? 0}deg;
        transform: translateX(-50%) rotate(var(--base));
        ${p.float && floating(p.float)}
      `
    : css`
        display: none;
      `;

/**
 * Сцена над заголовком: предмети стоять від середини, зайве обрізає слот модалки. Ізольована — світіння змішується лише з фоном сцени.
 * mediaHug додає 24 згори під ✕, а в макеті сцена починається від краю вікна — підтягуємо її на ці 24.
 */
const Scene = styled.div<{ $plates: boolean }>`
  position: relative;
  isolation: isolate;
  height: ${({ $plates }) => unit($plates ? 352 : 256)};
  margin-top: calc(${({ theme }) => theme.size['24']} * -1);
  /* Низ сцени розчиняється під заголовком, як у Figma: без шва від обрізаного світіння. З плашками внизу (mobile) — лише 4, щоб їх не затемнити. */
  mask-image: linear-gradient(to top, transparent, black ${({ $plates, theme }) => theme.size[$plates ? '4' : '32']});

  /* Низький екран телефона: без плашок (те саме сказано в підзаголовку), щоб картки бонусів лишались видимими. */
  @media (max-height: 740px) {
    height: ${unit(256)};
    mask-image: linear-gradient(to top, transparent, black ${({ theme }) => theme.size['32']});
  }

  ${({ theme }) => theme.media.md} {
    height: ${({ $plates }) => unit($plates ? 336 : 304)};
    mask-image: linear-gradient(to top, transparent, black ${({ theme }) => theme.size['32']});
  }
`;

const Item = styled.img<{ $item: ArtItem; $plates: boolean }>`
  && {
    position: absolute;
    max-width: none;
    object-fit: contain;
    ${({ $item }) => place($item.mobile)}
    ${({ $item }) => $item.blend && `mix-blend-mode: ${$item.blend};`}
    ${({ $item }) => $item.ring && 'opacity: 0.1;'}
    ${({ $item, theme }) => $item.badge && `border-radius: ${theme.rounded.l};`}

    @media (max-height: 740px) {
      ${({ $item }) => $item.badge && 'display: none;'}
    }

    ${({ theme }) => theme.media.md} {
      ${({ $item, $plates }) => place($plates ? $item.desktop : ($item.open ?? $item.desktop))}
    }
  }
`;

/** Головне в підзаголовку — білим, як в ескізі. */
const Accent = styled.strong`
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Плашка напрямку для депозиту: файл і опис того, що на ній написано. */
const badge = (d: Direction, deposit: NextDeposit) => ({
  src: `badge-${d}-${ORDINAL.en[deposit]}.webp`,
  alt: `${DIRECTIONS[d].total} ${d} welcome bonuses for your ${ORDINAL.en[deposit]} deposit`,
});

/** Ряд квитків: на desktop усі чотири порівну в ширину модалки, на mobile — прокрутка. */
const TicketRow = styled.ul`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  padding: 0;
  list-style: none;

  ${({ theme }) => theme.media.md} {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: ${({ theme }) => theme.size['12']};
  }
`;

/**
 * Квиток сходинки: відсоток і мітка бонусу, під лінією відриву — сума депозиту. Світіння згори біле й ледь
 * помітне, на всіх однакове. Картка не натискається, тому без обводки й hover — щоб не здавалась вибраною.
 */
const Ticket = styled.li`
  --stub: ${({ theme }) => theme.size['32']};
  --notch: calc(${({ theme }) => theme.size['2']} * 3);
  flex: none;
  display: flex;
  flex-direction: column;
  width: calc(${({ theme }) => theme.size['40']} * 4);
  border-radius: ${({ theme }) => theme.rounded.m};
  background:
    radial-gradient(circle at top, color-mix(in srgb, ${({ theme }) => theme.content.usual.accent} 10%, transparent), transparent 75%),
    ${({ theme }) => theme.bg.surface['raised-2']};
  /* Вирізи з боків на лінії відриву. */
  mask:
    radial-gradient(circle at 0 calc(100% - var(--stub)), transparent var(--notch), black calc(var(--notch) + 0.5px)) left / 51% 100% no-repeat,
    radial-gradient(circle at 100% calc(100% - var(--stub)), transparent var(--notch), black calc(var(--notch) + 0.5px)) right / 51% 100% no-repeat;

  ${({ theme }) => theme.media.md} {
    --stub: ${({ theme }) => theme.size['40']};
    width: auto;
  }
`;

const TicketBonus = styled.p`
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  padding: ${({ theme }) => theme.size['16']} ${({ theme }) => theme.size['8']};

  strong {
    font: ${({ theme }) => theme.typography.headline.h2};
    color: ${({ theme }) => theme.content.usual.accent};
  }

  span {
    padding: ${({ theme }) => theme.size['2']} ${({ theme }) => theme.size['8']};
    border-radius: ${({ theme }) => theme.rounded.s};
    background: ${({ theme }) => theme.content.usual.brand};
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
    color: ${({ theme }) => theme.content.usual['on-light']};
    white-space: nowrap;
  }

  ${({ theme }) => theme.media.md} {
    flex-direction: column;
    gap: ${({ theme }) => theme.size['8']};
    padding-block: ${({ theme }) => theme.size['20']};

    strong {
      font: ${({ theme }) => theme.typography.headline.h1};
    }
  }
`;

const TicketStub = styled.p`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  box-sizing: border-box;
  height: var(--stub);
  margin: 0;
  border-top: 1px dashed ${({ theme }) => theme.content.usual.regular};
  background: color-mix(in srgb, ${({ theme }) => theme.content.usual.accent} 4%, transparent);
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};
  white-space: nowrap;

  b {
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }
`;

/** «140% + 100 FS» → відсоток і мітка «+ 100 FS»; у ставок — «bonus». */
function Tickets({ tiers }: { tiers: Tier[] }) {
  return (
    <ScrollArea direction="horizontal" fade="s" arrows prevLabel="Previous" nextLabel="Next">
      <TicketRow>
        {tiers.map((tier) => {
          const [percent, ...extra] = tier.bonus.en.split(' ');
          return (
            <Ticket key={tier.min}>
              <TicketBonus>
                <strong>{percent}</strong> <span>{extra.join(' ')}</span>
              </TicketBonus>
              <TicketStub>
                Deposit from <b>{uah(tier.min)}</b>
              </TicketStub>
            </Ticket>
          );
        })}
      </TicketRow>
    </ScrollArea>
  );
}

/** Короткий порядковий номер: 1st, 2nd, 3rd, 4th… */
const nth = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;

/** Дорожка й квитки — один блок: квитки належать поточному депозиту. */
const Track = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
  /* Модалка дає знизу 12 — доводимо до 16, як з боків. */
  margin-bottom: ${({ theme }) => theme.size['4']};

  ${({ theme }) => theme.media.md} {
    gap: ${({ theme }) => theme.size['16']};
    margin-top: ${({ theme }) => theme.size['8']};
  }
`;

const TrackText = styled.p`
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.regular};

  strong {
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
    color: ${({ theme }) => theme.content.usual.accent};
  }
`;

/** Смуга від краю до краю, як квитки під нею: крайні сегменти обрізані рівно, між сегментами — скошені проміжки. */
const TrackBar = styled.ol`
  display: flex;
  gap: ${({ theme }) => theme.size['4']};
  height: ${({ theme }) => theme.size['32']};
  margin: 0;
  padding: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  list-style: none;
`;

type SegmentState = 'done' | 'current' | 'next';

const SEGMENT_LABEL: Record<SegmentState, string> = { done: 'done', current: 'bonus available now', next: 'bonus ahead' };

/** Сегмент депозиту: зроблений — напівпрозорий зелений із зеленою галочкою, поточний — широкий помаранчевий з подарунком, наступні — сірі з номером. */
const Segment = styled.li<{ $state: SegmentState }>`
  position: relative;
  isolation: isolate;
  flex: ${({ $state }) => ($state === 'current' ? '1 0 auto' : '1 1 0')};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  font: ${({ $state, theme }) => theme.typography.text[$state === 'current' ? 'm-14-strong' : 's-12-base']};
  color: ${({ $state, theme }) => ($state === 'done' ? theme.content.marker.feedback.success : theme.content.usual[$state === 'current' ? 'on-light' : 'regular'])};
  white-space: nowrap;
  padding-inline: ${({ $state, theme }) => ($state === 'current' ? theme.size['12'] : 0)};

  /* Скіс — лише в тла, текст рівний. */
  &::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    transform: skewX(-16deg);
    background: ${({ $state, theme }) =>
      $state === 'current'
        ? theme.content.usual.brand
        : $state === 'done'
          ? theme.bg.marker.feedback['success-subtle']
          : theme.bg.surface['raised-2']};
  }

  &:first-child::before {
    left: calc(${({ theme }) => theme.size['16']} * -1);
  }

  &:last-child::before {
    right: calc(${({ theme }) => theme.size['16']} * -1);
  }

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Дорожка депозитів напрямку: у казино бонус на 7 депозитів, у ставок — на 5. Під нею — квитки поточного. */
function DepositTrack({ total, deposit, children }: { total: number; deposit: NextDeposit; children: ReactNode }) {
  return (
    <Track>
      <TrackText>
        <strong>Bonus on each of {total} deposits</strong>
        <span>{total - deposit} more ahead</span>
      </TrackText>
      <TrackBar aria-label="Deposits with a bonus">
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => {
          const state: SegmentState = n < deposit ? 'done' : n === deposit ? 'current' : 'next';
          return (
            <Segment key={n} $state={state} aria-label={`${nth(n)} deposit — ${SEGMENT_LABEL[state]}`} aria-current={state === 'current' ? 'step' : undefined}>
              {state === 'done' && <Icons.CheckIcon />}
              {state === 'current' && <Icons.BonusIcon />}
              {state === 'current' ? `${nth(n)} deposit` : state === 'next' && nth(n)}
            </Segment>
          );
        })}
      </TrackBar>
      {children}
    </Track>
  );
}

/** Дані флоу: крок, з якого закрили модалку, і час, коли віджет скінчиться. */
const CLOSED_FROM = 'closedFrom';
const WIDGET_END = 'widgetEnd';
/** 32:02 — значення з макета: скільки насправді діє пропозиція, у задачі не сказано. */
const WIDGET_TIME = (32 * 60 + 2) * 1000;

/** Стікі кнопка 89 × 89. Desktop — 14 / 28 від краю, mobile — 8 від краю і 8 над Tab bar (48). */
const WidgetRoot = styled.button`
  position: fixed;
  right: ${({ theme }) => theme.size['8']};
  bottom: ${unit(56)};
  z-index: 90;
  width: ${unit(89)};
  height: ${unit(89)};
  padding: 0;
  border: none;
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.action['raised-3']};
  cursor: pointer;

  &:focus-visible {
    outline: ${({ theme }) => theme.size['2']} solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: ${({ theme }) => theme.size['2']};
  }

  @media (prefers-reduced-motion: no-preference) {
    transition: transform 0.15s;

    &:hover {
      transform: scale(1.05);
    }
  }

  ${({ theme }) => theme.media.md} {
    right: ${({ theme }) => theme.size['14']};
    bottom: ${({ theme }) => theme.size['28']};
  }
`;

/** Шари віджета знизу вгору: кільце, світіння (файли разом з розмиттям), подарунок. */
const WIDGET_ART: { src: string; x: number; y: number; w: number; h: number; blend?: 'screen' | 'hard-light' }[] = [
  { src: 'ring.svg', x: 5.56, y: 5.56, w: 77.88, h: 77.88 },
  { src: 'glow-1.svg', x: 6.12, y: -38.88, w: 86.98, h: 87.34, blend: 'screen' },
  { src: 'glow-2.svg', x: -25.03, y: -71.03, w: 150.12, h: 150.72, blend: 'screen' },
  { src: 'glow-3.svg', x: 6.12, y: -38.88, w: 86.98, h: 87.34, blend: 'hard-light' },
  { src: 'gift.webp', x: 20, y: -28, w: 59.69, h: 63.57 },
];

const WidgetArt = styled.img<{ $art: (typeof WIDGET_ART)[number] }>`
  && {
    position: absolute;
    top: ${({ $art }) => unit($art.y)};
    left: ${({ $art }) => unit($art.x)};
    width: ${({ $art }) => unit($art.w)};
    height: ${({ $art }) => unit($art.h)};
    max-width: none;
    ${({ $art }) => $art.blend && `mix-blend-mode: ${$art.blend};`}
    pointer-events: none;
  }
`;

const WidgetTime = styled.span`
  position: absolute;
  top: ${unit(38)};
  left: 0;
  display: flex;
  justify-content: center;
  width: 100%;
`;

/** Знак таймера — комірка 12 × 14 зі спрайта «0123456789:»: Klapt Cyrillic Medium 18 з макета, самого шрифту в репозиторії немає. */
const WidgetDigit = styled.span<{ $index: number }>`
  width: ${({ theme }) => theme.size['12']};
  height: ${({ theme }) => theme.size['14']};
  ${({ $index }) => $index === 10 && css`margin: 0 calc(${({ theme }) => theme.size['4']} * -1);`}
  background: url('/core/bonus/widget/digits.webp') no-repeat;
  background-size: ${unit(132)} ${({ theme }) => theme.size['14']};
  background-position-x: ${({ $index }) => unit($index * -12)};
`;

/** Віджет бонусу на головній: подарунок і час, що лишився. Час вийшов — віджет зникає. */
function BonusWidget({ endsAt, onClick }: { endsAt: number; onClick: () => void }) {
  const { hours, minutes, seconds, expired } = useCountdown(endsAt);
  if (expired) return null;
  const time = [hours * 60 + minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
  return (
    <WidgetRoot type="button" aria-label={`Deposit bonus, ${time} left`} onClick={onClick}>
      {WIDGET_ART.map((art) => (
        <WidgetArt key={art.src} $art={art} src={`/core/bonus/widget/${art.src}`} alt="" />
      ))}
      <WidgetTime aria-hidden>
        {[...time].map((char, i) => (
          <WidgetDigit key={i} $index={char === ':' ? 10 : Number(char)} />
        ))}
      </WidgetTime>
    </WidgetRoot>
  );
}

/** Головна після закриття: баланс той самий, що під модалкою, і віджет. Крок відкрили напряму — як після «Баланс близький до нуля». */
function ClosedStep() {
  const { go } = useFlow();
  const [from] = useFlowData(CLOSED_FROM, 'tickets-2');
  const [saved] = useFlowData<number | null>(WIDGET_END, null);
  const [fallback] = useState(() => Date.now() + WIDGET_TIME);
  return (
    <>
      <HomePage balance={money(CASES[from.includes('zero') ? 'zero' : 'low'].balance)} />
      <BonusWidget endsAt={saved ?? fallback} onClick={() => go(from)} />
    </>
  );
}

/** Модалка мотивації до наступного депозиту: подарунок, баланс у підзаголовку, вибір напрямку, дорожка депозитів і чотири сходинки. Каса — поза задачею: усі дії закривають модалку. */
function BonusModal({ id, deposit, view }: { id: CaseId; deposit: NextDeposit; view: BonusView }) {
  const { go, step, setData } = useFlow();
  const desktop = useDesktopWidth();
  const [direction, setDirection] = useState<Direction>('casino');
  const { deposits, total } = DIRECTIONS[direction];
  const tiers = deposits[deposit];
  const plates = view === 'cards';
  // Віджет пам'ятає, яку модалку закрили; відлік іде від першого закриття.
  const [endsAt] = useFlowData<number | null>(WIDGET_END, null);
  const close = () => {
    setData(CLOSED_FROM, step);
    if (!endsAt) setData(WIDGET_END, Date.now() + WIDGET_TIME);
    go('closed');
  };

  return (
    <Modal
      open
      onClose={close}
      size="lg"
      media={
        <Scene $plates={plates}>
          {ART.filter((item) => plates || !item.badge).map((item) => {
            const { src, alt } = item.badge ? badge(item.badge, deposit) : { src: item.src, alt: '' };
            return <Item key={item.src} $item={item} $plates={plates} src={`/core/bonus/deposit/${src}`} alt={alt} />;
          })}
        </Scene>
      }
      mediaSize="large"
      mediaHug
      title={plates ? `Activate your ${ORDINAL.en[deposit]} deposit bonus` : `Activate your ${nth(deposit)} deposit bonus!`}
      subtitle={
        plates ? (
          <>
            {CASES[id].lead} Enjoy bonuses on your <Accent>first {DIRECTIONS.casino.total} deposits with Casino</Accent> or your{' '}
            <Accent>first {DIRECTIONS.betting.total} deposits with Betting.</Accent>
          </>
        ) : (
          `${CASES[id].hook} Make your ${ORDINAL.en[deposit]} deposit and claim one of our bonuses.`
        )
      }
      closeLabel="Close"
      backLabel="Back"
      actions={
        // Основний — одна кнопка з напрямком (вийти — ✕). Варіант B — як в ескізі: на desktop кнопки порівну в рядку, на mobile — стовпчиком.
        <ActionGroup
          align={desktop ? 'horizontal-centred' : 'vertical-centred'}
          primary={{ label: plates ? 'Activate & Deposit' : `Activate ${direction} bonuses & deposit`, onClick: close }}
          secondary={plates ? { label: 'Exit without bonus', onClick: close } : undefined}
        />
      }
    >
      <Offers>
        <Tabs
          variant="segment"
          aria-label="Bonus direction"
          value={direction}
          onChange={(v) => setDirection(v as Direction)}
          items={ORDER.map((value) => ({ value, label: DIRECTIONS[value].label.en, icon: DIRECTION_ICON[value] }))}
        />
        {plates ? (
          <Tiers tiers={tiers} lang="en" boost={false} cups={false} />
        ) : (
          <DepositTrack total={total} deposit={deposit}>
            <Tickets tiers={tiers} />
          </DepositTrack>
        )}
      </Offers>
    </Modal>
  );
}

const modalStep = (id: CaseId, deposit: NextDeposit, view: BonusView) =>
  function ModalStep() {
    return (
      <>
        <HomePage balance={money(CASES[id].balance)} />
        <BonusModal id={id} deposit={deposit} view={view} />
      </>
    );
  };

const NOTES: Record<NextDeposit, string> = {
  2: 'Перший депозит уже був. Верхня сходинка казино — з промосторінки, решта сум — умовні.',
  3: 'Другий депозит уже був. Верхня сходинка казино — з промосторінки, решта сум — умовні.',
  4: 'Третій депозит уже був. Суми умовні: ставки — поки копія 3-го депозиту. За задачею, справжні тексти бонусів 4-го депозиту довші — картки перевірити з ними.',
};

/** Два кроки депозиту: баланс близький до нуля → баланс 0. Адреси квитків (tickets-2…) не міняємо: на них посилання й коментарі з рев'ю. */
const depositSteps = (deposit: NextDeposit): FlowStep[] => {
  const section = `${deposit}-й депозит`;
  return [
    {
      id: `tickets-${deposit}`,
      section,
      label: 'Баланс близький до нуля',
      note: `${NOTES[deposit]} Баланс тестовий — 14.00 UAH, поріг — за чинним тригером. Дорожка й кнопка міняються з напрямком: у казино 7 депозитів з бонусом, у ставок 5. Кнопка й ✕ закривають модалку: каси в задачі ще немає.`,
      Component: modalStep('low', deposit, 'tickets'),
    },
    { id: `tickets-${deposit}-zero`, section, label: 'Баланс 0', note: 'Та сама модалка, коли баланс дійшов до нуля: інший початок підзаголовка.', Component: modalStep('zero', deposit, 'tickets') },
  ];
};

/** Варіант B: перший вигляд модалки — плашки з кількістю бонусів, картки сходинок, дві кнопки. */
const cardSteps = (deposit: NextDeposit): FlowStep[] => {
  const suffix = deposit === 2 ? '' : `-${deposit}`;
  const section = 'Варіант B · плашки й картки';
  return [
    { id: `low${suffix}`, section, label: `${deposit}-й депозит · баланс близький до нуля`, note: `${NOTES[deposit]} Кнопки й ✕ закривають модалку.`, Component: modalStep('low', deposit, 'cards') },
    { id: `zero${suffix}`, section, label: `${deposit}-й депозит · баланс 0`, note: 'Та сама модалка з іншим початком підзаголовка.', Component: modalStep('zero', deposit, 'cards') },
  ];
};

export const steps: FlowStep[] = [
  ...depositSteps(2),
  ...depositSteps(3),
  ...depositSteps(4),
  { id: 'closed', section: 'Після модалки', label: 'Головна з віджетом', note: '✕ або головна кнопка — головна зі стікі віджетом; клік по ньому знову відкриває модалку, яку закрили. Час 32:02 — з макета, відлік іде від першого закриття; вийшов — віджет зникає.', Component: ClosedStep },
  ...cardSteps(2),
  ...cardSteps(3),
  ...cardSteps(4),
];
