'use client';

import { ActionGroup, Icons, Modal, ScrollArea, Tabs, useCountdown } from '@gg/ui';
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { useDesktopWidth } from '../cabinet/parts';
import { money } from '../cashbox/Balance';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { HomePage } from '../home/Home';
import { DIRECTIONS, Offers, ORDER, ORDINAL, uah, type Deposit, type Direction } from './GGPROD-15016';

// GGPROD-15192 (епік GGBET-6486 «Deposit Boosting»): між 1-м і 2-м депозитом гравець бачить модалки «Баланс близький до нуля» і «Баланс = 0» —
// тут їхні версії одразу з бонусом наступного депозиту; так само далі, у прототипі — 2–4-й. Ескіз — Figma GvQ08De0lVnQxF4o7bYPnp 10739:11589 (desktop); mobile — за модалкою
// 1-го депозиту 10534:25399, без таймера. Вміст (перемикач Casino / Betting і бонуси сходинок) — крок second з GGPROD-15016, без кубків.
// За коментарями Олі (22.12.2026): бонуси квитками, депозити — дорожкою дугою навколо подарунка, одна кнопка, нові тексти (звичайним регістром).
// Відмінності від ескізу (узгоджено): баланс згадано в підзаголовку, номер депозиту — у заголовку й на дузі. Головна кнопка помаранчева, як у модалці 1-го депозиту.
// Інші варіанти (смуга депозитів над квитками; плашки й картки) прибрано 23.12.2026 — вони в історії git, коміт 3f8aedf.
// За коментарями у Figma (28.12.2026): 2-й депозит — справжні умови; напрямок уже обрано — без перемикача й з іншою кнопкою. 3-й і 4-й лишаються прикладом анімації дуги, суми там умовні.
// Закрита модалка лишає на головній стікі віджет із таймером (10534:25787); клік по ньому знову відкриває ту саму модалку.

type CaseId = 'low' | 'zero';

/** Депозити, до яких мотивує модалка: 1-й — окрема задача. */
type NextDeposit = Exclude<Deposit, 1>;

const CASES: Record<CaseId, { balance: number; hook: string }> = {
  // Поріг «близько до нуля» — тестове значення.
  low: { balance: 14, hook: 'Your balance is running low!' },
  zero: { balance: 0, hook: 'Your balance is 0!' },
};

/** Бонус на квитку: «150% + 150 FS» — відсоток і мітка. */
interface TicketTier {
  min: number;
  bonus: string;
}

/**
 * Справжні умови 2-го депозиту (Confluence «Casino Welcome Bonus GGBET.UA» і «GGBET.UA Betting Welcome Bonus», тексти від Олі 29.12.2026).
 * Лише тут: GGPROD-15016 показує свої умовні суми. У казино межі строгі: рівно 3 000 — ще 140%.
 */
const SECOND: Record<Direction, TicketTier[]> = {
  casino: [
    { min: 3000, bonus: '150% + 150 FS' },
    { min: 1000, bonus: '140% + 70 FS' },
    { min: 500, bonus: '130% + 50 FS' },
    { min: 200, bonus: '120% + 30 FS' },
  ],
  betting: [
    { min: 10000, bonus: `150% + ${uah(7000)} free bet` },
    { min: 2000, bonus: `140% + ${uah(1500)} free bet` },
    { min: 500, bonus: `120% + ${uah(250)} free bet` },
    { min: 200, bonus: `100% + ${uah(100)} free bet` },
  ],
};

const ticketsOf = (direction: Direction, deposit: NextDeposit): TicketTier[] =>
  deposit === 2 ? SECOND[direction] : DIRECTIONS[direction].deposits[deposit].map(({ min, bonus }) => ({ min, bonus: bonus.en }));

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
  /** Амплітуда, px: додатна — вгору, від'ємна — вниз. */
  a: number;
  /** Нахил, °; знак — у який бік предмет дрейфує (на 40% амплітуди). */
  r: number;
  /** Тривалість циклу, с. */
  dur: number;
  /** Зсув початку, с, — щоб предмети не рухались синхронно. */
  delay: number;
}

interface ArtItem {
  src: string;
  desktop: Place;
  /** Немає — на mobile предмета немає. */
  mobile?: Place;
}

/** Порядок — як шари у Figma: подарунок, дрібні предмети навколо дуги. */
const ART: ArtItem[] = [
  { src: 'gift.webp', desktop: { x: 0, y: 92, w: 165, h: 176 }, mobile: { x: 0, y: 88, w: 132, h: 142 } },
  { src: 'football.webp', desktop: { x: 262, y: 34, w: 66, h: 66, float: { a: 10, r: 6, dur: 5, delay: -2.5 } } },
  {
    src: 'chip.webp',
    desktop: { x: -262, y: 36, w: 62, h: 66, float: { a: 8, r: -6, dur: 4.5, delay: 0 } },
    mobile: { x: -152, y: 28, w: 44, h: 47, rotate: 8, float: { a: 6, r: -6, dur: 4.5, delay: 0 } },
  },
  { src: 'dice.webp', desktop: { x: -306, y: 156, w: 94, h: 96, float: { a: 10, r: -3, dur: 5.5, delay: -4 } } },
  {
    src: 'basketball.webp',
    desktop: { x: 306, y: 154, w: 96, h: 96, float: { a: 10, r: 3, dur: 5, delay: -1.5 } },
    mobile: { x: 152, y: 64, w: 42, h: 42, float: { a: 6, r: 3, dur: 5, delay: -1.5 } },
  },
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

/** Висота сцени, px, — за дугою. */
const SCENE_HEIGHT = { desktop: 296, mobile: 252 };

/**
 * Світіння за подарунком: один градієнт замість трьох розмитих файлів з Figma — ті обрізані по межі розмиття, і було видно рівні краї. Спад — крива Гауса, що доходить до нуля всередині сцени.
 */
const GLOW_STOPS = 16;
const glow = (x: number, y: number, cy: number) => css`
  background: radial-gradient(
    ${unit(x)} ${unit(y)} at 50% ${unit(cy)},
    ${({ theme }) =>
      Array.from({ length: GLOW_STOPS + 1 }, (_, i) => {
        const t = i / GLOW_STOPS;
        const alpha = 80 * (Math.exp(-4 * t * t) - Math.exp(-4) * t);
        return `color-mix(in srgb, ${theme.content.usual.brand} ${alpha.toFixed(2)}%, transparent) ${(t * 100).toFixed(2)}%`;
      }).join(', ')}
  );
`;

/**
 * Сцена над заголовком: предмети стоять від середини, зайве обрізає слот модалки.
 * mediaHug додає 24 згори під ✕, а в макеті сцена починається від краю вікна — підтягуємо її на ці 24.
 */
const Scene = styled.div`
  position: relative;
  isolation: isolate;
  height: ${unit(SCENE_HEIGHT.mobile)};
  margin-top: calc(${({ theme }) => theme.size['24']} * -1);

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    /* Донизу світіння сходить нанівець ще в сцені — інакше під заголовком видно зріз. Проміжні точки згладжують початок і кінець спаду. */
    mask-image: linear-gradient(to top, transparent, rgb(0 0 0 / 10%) 12%, rgb(0 0 0 / 50%) 30%, rgb(0 0 0 / 90%) 48%, black 60%);
    ${glow(190, 140, 140)}
  }

  ${({ theme }) => theme.media.md} {
    height: ${unit(SCENE_HEIGHT.desktop)};

    &::before {
      ${glow(270, 165, 152)}
    }
  }
`;

const spin = keyframes`
  to { transform: rotate(1turn); }
`;

/**
 * Промені за подарунком: дві сітки з різним кроком накладаються, тож промені виходять нерівні, як від справжнього світла.
 * Маска стоїть на місці й гасить їх з усіх боків до країв сцени, обертаються лише самі промені.
 */
const Rays = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  mask-image:
    radial-gradient(${unit(180)} ${unit(170)} at 50% ${unit(150)}, black 20%, rgb(0 0 0 / 45%) 55%, rgb(0 0 0 / 10%) 85%, transparent),
    linear-gradient(to top, transparent, rgb(0 0 0 / 15%) 10%, rgb(0 0 0 / 85%) 40%, black 50%);
  mask-composite: intersect;

  &::before {
    --ray: color-mix(in srgb, ${({ theme }) => theme.content.usual.accent} 14%, transparent);
    content: '';
    position: absolute;
    top: ${unit(160 - 300)};
    left: calc(50% - ${unit(300)});
    width: ${unit(600)};
    height: ${unit(600)};
    background:
      repeating-conic-gradient(transparent 0deg, var(--ray) 9deg, transparent 18deg 36deg),
      repeating-conic-gradient(from 20deg, transparent 0deg, var(--ray) 7deg, transparent 14deg 45deg);

    @media (prefers-reduced-motion: no-preference) {
      animation: ${spin} 90s linear infinite;
    }
  }

  ${({ theme }) => theme.media.md} {
    mask-image:
      radial-gradient(${unit(290)} ${unit(190)} at 50% ${unit(165)}, black 20%, rgb(0 0 0 / 45%) 55%, rgb(0 0 0 / 10%) 85%, transparent),
      linear-gradient(to top, transparent, rgb(0 0 0 / 15%) 10%, rgb(0 0 0 / 85%) 40%, black 50%);

    &::before {
      top: ${unit(178 - 300)};
    }
  }
`;

const Item = styled.img<{ $item: ArtItem }>`
  && {
    position: absolute;
    max-width: none;
    object-fit: contain;
    ${({ $item }) => place($item.mobile)}

    ${({ theme }) => theme.media.md} {
      ${({ $item }) => place($item.desktop)}
    }
  }
`;

/** Модалка дає під квитками 12 — доводимо до 16, як з боків. */
const TicketArea = styled.div`
  margin-bottom: ${({ theme }) => theme.size['4']};

  ${({ theme }) => theme.media.md} {
    margin-top: ${({ theme }) => theme.size['8']};
  }
`;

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
 * Квиток сходинки: відсоток і мітка бонусу, під лінією відриву — сума депозиту. Згори — помаранчеве
 * світло й тонка світла грань, на всіх однакові. Картка не натискається, тому без обводки й hover — щоб не здавалась вибраною.
 */
const Ticket = styled.li<{ $wide: boolean }>`
  --stub: ${({ theme }) => theme.size['32']};
  --notch: calc(${({ theme }) => theme.size['2']} * 3);
  flex: none;
  display: flex;
  flex-direction: column;
  /* Ширший — коли в мітці сума фрибету: у 160 вона не вміщається. */
  width: ${({ $wide }) => unit($wide ? 224 : 160)};
  border-radius: ${({ theme }) => theme.rounded.m};
  background:
    radial-gradient(
      ellipse 90% 75% at 50% 0%,
      color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 36%, transparent),
      color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 12%, transparent) 50%,
      transparent
    ),
    ${({ theme }) => theme.bg.surface['raised-2']};
  box-shadow: inset 0 1px color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 60%, transparent);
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

/** «140% + 70 FS» → відсоток і мітка «+ 70 FS»; у ставок — сума фрибету, а в умовних 3-му й 4-му депозитах — «bonus». */
function Tickets({ tiers }: { tiers: TicketTier[] }) {
  const wide = tiers.some(({ bonus }) => bonus.includes('free bet'));
  return (
    <TicketArea>
      <ScrollArea direction="horizontal" fade="s" arrows prevLabel="Previous" nextLabel="Next">
        <TicketRow>
          {tiers.map((tier) => {
            const [percent, ...extra] = tier.bonus.split(' ');
            return (
              <Ticket key={tier.min} $wide={wide}>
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
    </TicketArea>
  );
}

/** Короткий порядковий номер: 1st, 2nd, 3rd, 4th… */
const nth = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;

type StepState = 'done' | 'current' | 'next';

const STEP_LABEL: Record<StepState, string> = { done: 'done', current: 'bonus available now', next: 'bonus ahead' };

/** Дуга, px: центр і радіуси еліпса від середини сцени, розмір ступенів. На mobile — рівне півколо: вища за ширину дуга виглядає кривою. */
const ARC = {
  desktop: { cy: 244, rx: 232, ry: 192, node: 40, current: 72 },
  mobile: { cy: 198, rx: 142, ry: 142, node: 34, current: 68 },
};

/** Поверх сцени, а не в ній: маска сцени затемнила б крайні ступені. */
const ArcRoot = styled.div`
  position: relative;
`;

const ArcLayer = styled.div`
  position: absolute;
  top: 0;
  left: 50%;
  width: 0;
`;

/** Лінія «доїжджає» до поточного депозиту. */
const draw = keyframes`
  from { stroke-dashoffset: 1; }
`;

/** Ступінь з'являється на місці. */
const pop = keyframes`
  from { opacity: 0; scale: 0.4; }
`;

/** Хвиля від поточного ступеня. */
const pulse = keyframes`
  0% { opacity: 0.6; transform: scale(0.9); }
  70%, 100% { opacity: 0; transform: scale(1.5); }
`;

const ArcLine = styled.svg<{ $w: number; $h: number; $intro: boolean }>`
  && {
    position: absolute;
    top: 0;
    left: ${({ $w }) => unit(-$w / 2)};
    width: ${({ $w }) => unit($w)};
    height: ${({ $h }) => unit($h)};
    max-width: none;
    overflow: visible;
  }

  path {
    fill: none;
    stroke-linecap: round;
  }

  /* Жолоб на всю дугу й пунктир майбутніх депозитів у ньому. */
  path[data-line='groove'] {
    stroke: color-mix(in srgb, ${({ theme }) => theme.content.usual.accent} 8%, transparent);
    stroke-width: 10;
  }

  path[data-line='ahead'] {
    stroke: color-mix(in srgb, ${({ theme }) => theme.content.usual.accent} 40%, transparent);
    stroke-width: 2;
    stroke-dasharray: 0.1 8;
  }

  /* Пройдене: від зеленого до помаранчевого поточного. */
  path[data-line='done'] {
    stroke-width: 4;
    stroke-dasharray: 1;

    @media (prefers-reduced-motion: no-preference) {
      ${({ $intro }) => $intro && css`animation: ${draw} 0.8s ease-out 0.3s backwards;`}
    }
  }

  stop {
    stop-color: ${({ theme }) => theme.content.marker.feedback.success};
  }

  stop + stop {
    stop-color: ${({ theme }) => theme.content.usual.brand};
  }
`;

const ArcList = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
`;

/**
 * Депозит на дузі: об'єм від світла згори, пройдені — зелені з галочкою, поточний — великий помаранчевий (від нього
 * йде хвиля), наступні — темні з номером. Обідок — суцільне кільце з відблиском, як на медалі; у поточного повільно обертається.
 * Тло непрозоре: лінія не просвічує. Місце й видимість міняються щокадру під час зміни напрямку, тому вони — змінні в style, а не класи.
 */
const ArcStep = styled.li.attrs<{ $x: number; $y: number; $shown: number }>(({ $x, $y, $shown }) => ({
  style: { '--x': $x, '--y': $y, '--shown': $shown } as CSSProperties,
}))<{ $state: StepState; $size: number; $order: number; $delay: number | null }>`
  position: absolute;
  z-index: ${({ $order }) => $order};
  top: calc(${({ theme }) => theme.size['2']} / 2 * var(--y));
  left: calc(${({ theme }) => theme.size['2']} / 2 * var(--x));
  opacity: var(--shown);
  scale: calc(0.4 + 0.6 * var(--shown));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: ${({ $size }) => unit($size)};
  height: ${({ $size }) => unit($size)};
  border-radius: 50%;
  translate: -50% -50%;
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  color: ${({ $state, theme }) => ($state === 'done' ? theme.content.marker.feedback.success : theme.content.usual[$state === 'current' ? 'on-light' : 'accent'])};
  --face: ${({ $state, theme }) =>
    $state === 'current'
      ? theme.content.usual.brand
      : $state === 'done'
        ? `color-mix(in srgb, ${theme.content.marker.feedback.success} 24%, ${theme.bg.surface['sunken-1']})`
        : theme.bg.surface['raised-2']};
  --rim: ${({ $state, theme }) =>
    $state === 'current' ? theme.content.usual.accent : $state === 'done' ? theme.content.marker.feedback.success : theme.content.usual.regular};
  background: radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--face) 80%, ${({ theme }) => theme.content.usual.accent}), var(--face) 70%);
  box-shadow: ${({ $state, theme }) =>
    $state === 'current'
      ? css`0 0 ${theme.size['24']} color-mix(in srgb, ${theme.content.usual.brand} 60%, transparent)`
      : css`0 ${theme.size['4']} ${theme.size['8']} color-mix(in srgb, ${theme.bg.surface['sunken-2']} 60%, transparent)`};

  /* Обідок: кільце з двома відблисками. */
  &::before {
    content: '';
    position: absolute;
    inset: ${({ theme }) => theme.size['2']};
    border-radius: 50%;
    background: repeating-conic-gradient(from 45deg, var(--rim) 0deg, color-mix(in srgb, var(--rim) 25%, transparent) 90deg, var(--rim) 180deg);
    opacity: ${({ $state }) => ($state === 'current' ? 0.9 : 0.6)};
    mask: radial-gradient(closest-side, transparent calc(100% - ${({ theme }) => theme.size['2']} - 0.5px), black calc(100% - ${({ theme }) => theme.size['2']}));
  }

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }

  strong {
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }

  span {
    margin-top: calc(${({ theme }) => theme.size['2']} * -3);
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  @media (prefers-reduced-motion: no-preference) {
    ${({ $delay }) => $delay !== null && css`animation: ${pop} 0.3s ease-out ${$delay}s backwards;`}

    ${({ $state, theme }) =>
      $state === 'current' &&
      css`
        &::before {
          animation: ${spin} 24s linear infinite;
        }

        &::after {
          content: '';
          position: absolute;
          inset: 0;
          z-index: -1;
          border: ${theme.size['2']} solid ${theme.content.usual.brand};
          border-radius: 50%;
          animation: ${pulse} 2.4s ease-out 1s infinite backwards;
        }
      `}
  }
`;

/** Зміна напрямку, мс. */
const SPREAD_TIME = 600;

/** Кількість ступенів, що плавно йде до нової: 7 → 6.4 → 5. Гравець просив менше руху — одразу нова. */
function useSpread(total: number) {
  const [value, setValue] = useState(total);
  const latest = useRef(total);
  useEffect(() => {
    const from = latest.current;
    if (from === total) return;
    const time = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SPREAD_TIME;
    let start: number | undefined;
    let frame = requestAnimationFrame(function tick(now) {
      start ??= now;
      const t = time ? Math.min(1, (now - start) / time) : 1;
      latest.current = t === 1 ? total : from + (total - from) * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2);
      setValue(latest.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [total]);
  return value;
}

/**
 * Дорожка депозитів дугою навколо подарунка: зліва направо, у казино 7 ступенів, у ставок 5. Зміна напрямку — один рух уздовж дуги:
 * ступені розсуваються, 6-й і 7-й доїжджають до краю й ховаються за сусіднім; назад — виходять з-за 5-го. Поява по черзі — лише на відкритті.
 */
function DepositArc({ direction, deposit, intro }: { direction: Direction; deposit: NextDeposit; intro: boolean }) {
  const total = useSpread(DIRECTIONS[direction].total);
  const { cy, rx, ry, node, current } = ARC[useDesktopWidth() ? 'desktop' : 'mobile'];
  const gradient = useId();
  const width = rx * 2;
  const point = (n: number) => {
    const angle = Math.PI * (1 - Math.min(1, (n - 1) / (total - 1)));
    // Округлення — щоб сервер і браузер дали однакові стилі.
    return { x: Number((rx * Math.cos(angle)).toFixed(2)), y: Number((cy - ry * Math.sin(angle)).toFixed(2)) };
  };
  const line = (from: number, to: number) => {
    const [a, b] = [point(from), point(to)];
    return `M ${a.x + rx} ${a.y} A ${rx} ${ry} 0 0 1 ${b.x + rx} ${b.y}`;
  };
  const [start, end] = [point(1), point(deposit)];
  return (
    <ArcLayer>
      <ArcLine $intro={intro} $w={width} $h={cy} viewBox={`0 0 ${width} ${cy}`} aria-hidden>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1={start.x + rx} y1={start.y} x2={end.x + rx} y2={end.y}>
          <stop offset="0.3" />
          <stop offset="1" />
        </linearGradient>
        <path data-line="groove" d={line(1, total)} />
        <path data-line="ahead" d={line(deposit, total)} />
        <path data-line="done" pathLength={1} stroke={`url(#${gradient})`} d={line(1, deposit)} />
      </ArcLine>
      <ArcList aria-label="Deposits with a bonus">
        {Array.from({ length: Math.ceil(total) }, (_, i) => i + 1).map((n) => {
          const state: StepState = n < deposit ? 'done' : n === deposit ? 'current' : 'next';
          const { x, y } = point(n);
          return (
            <ArcStep
              key={n}
              $state={state}
              $x={x}
              $y={y}
              $shown={Number(Math.min(1, total - n + 1).toFixed(3))}
              $order={state === 'current' ? DIRECTIONS.casino.total : DIRECTIONS.casino.total - n}
              $size={state === 'current' ? current : node}
              $delay={intro ? 0.1 + n * 0.07 : null}
              aria-label={`${nth(n)} deposit — ${STEP_LABEL[state]}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              {state === 'done' && <Icons.CheckIcon />}
              {state === 'next' && nth(n)}
              {state === 'current' && (
                <>
                  <strong>{nth(n)}</strong>
                  <span>deposit</span>
                </>
              )}
            </ArcStep>
          );
        })}
      </ArcList>
    </ArcLayer>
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
  const [from] = useFlowData(CLOSED_FROM, 'arc-2');
  const [saved] = useFlowData<number | null>(WIDGET_END, null);
  const [fallback] = useState(() => Date.now() + WIDGET_TIME);
  return (
    <>
      <HomePage balance={money(CASES[from.includes('zero') ? 'zero' : 'low'].balance)} />
      <BonusWidget endsAt={saved ?? fallback} onClick={() => go(from)} />
    </>
  );
}

/**
 * Модалка мотивації до наступного депозиту: подарунок, баланс у підзаголовку, вибір напрямку, дорожка депозитів і чотири сходинки. Каса — поза задачею: усі дії закривають модалку.
 * `chosen` — бонус напрямку вже активовано (на сторінці акцій): лише цей напрямок, без перемикача, а кнопка тільки веде на депозит.
 */
function BonusModal({ id, deposit, chosen }: { id: CaseId; deposit: NextDeposit; chosen?: Direction }) {
  const { go, step, setData } = useFlow();
  const desktop = useDesktopWidth();
  const [direction, setDirection] = useState<Direction>(chosen ?? 'casino');
  const [switched, setSwitched] = useState(false);
  const tiers = ticketsOf(direction, deposit);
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
        <ArcRoot>
          <Scene>
            <Rays />
            {ART.map((item) => (
              <Item key={item.src} $item={item} src={`/core/bonus/deposit/${item.src}`} alt="" />
            ))}
          </Scene>
          <DepositArc direction={direction} deposit={deposit} intro={!switched} />
        </ArcRoot>
      }
      mediaSize="large"
      mediaHug
      title={`Activate your ${nth(deposit)} deposit bonus!`}
      subtitle={`${CASES[id].hook} Make your ${ORDINAL.en[deposit]} deposit and claim one of our bonuses.`}
      closeLabel="Close"
      backLabel="Back"
      actions={
        // Одна кнопка; вийти — ✕.
        <ActionGroup
          align={desktop ? 'horizontal-centred' : 'vertical-centred'}
          primary={{ label: chosen ? 'Deposit & claim bonus' : `Activate ${direction} bonuses & deposit`, onClick: close }}
        />
      }
    >
      <Offers>
        {!chosen && (
          <Tabs
            variant="segment"
            aria-label="Bonus direction"
            value={direction}
            onChange={(v) => {
              setDirection(v as Direction);
              setSwitched(true);
            }}
            items={ORDER.map((value) => ({ value, label: DIRECTIONS[value].label.en, icon: DIRECTION_ICON[value] }))}
          />
        )}
        <Tickets tiers={tiers} />
      </Offers>
    </Modal>
  );
}

const modalStep = (id: CaseId, deposit: NextDeposit, chosen?: Direction) =>
  function ModalStep() {
    return (
      <>
        <HomePage balance={money(CASES[id].balance)} />
        <BonusModal id={id} deposit={deposit} chosen={chosen} />
      </>
    );
  };

const NOTES: Record<NextDeposit, string> = {
  2: 'Перший депозит уже був, напрямок ще не обрано. Умови справжні.',
  3: 'Другий депозит уже був. Верхня сходинка казино — з промосторінки, решта сум — умовні.',
  4: 'Третій депозит уже був. Суми умовні: ставки — поки копія 3-го депозиту. За задачею, справжні тексти бонусів 4-го депозиту довші — картки перевірити з ними.',
};

/** Два кроки депозиту: баланс близький до нуля → баланс 0. Адреси arc-2… не міняємо: на них уже дано посилання для рев'ю. */
const depositSteps = (deposit: NextDeposit): FlowStep[] => {
  const section = `${deposit}-й депозит`;
  return [
    {
      id: `arc-${deposit}`,
      section,
      label: 'Баланс близький до нуля',
      note: `${NOTES[deposit]} Баланс тестовий — 14.00 UAH, поріг — за чинним тригером. Дуга й кнопка міняються з напрямком: у казино 7 депозитів з бонусом, у ставок 5. Кнопка й ✕ закривають модалку: каси в задачі ще немає.`,
      Component: modalStep('low', deposit),
    },
    { id: `arc-${deposit}-zero`, section, label: 'Баланс 0', note: 'Та сама модалка, коли баланс дійшов до нуля: інший початок підзаголовка.', Component: modalStep('zero', deposit) },
  ];
};

/** Бонус напрямку вже активовано на сторінці акцій — модалка лише веде на депозит. */
const CHOSEN_STEPS: FlowStep[] = ORDER.map((direction) => ({
  id: `arc-2-${direction}`,
  section: '2-й депозит, напрямок обрано',
  label: `Обрано ${DIRECTIONS[direction].label.en}`,
  note: 'Гравець уже активував бонус цього напрямку на сторінці акцій: перемикача немає, кнопка лише відкриває депозит. При балансі 0 — та сама модалка з іншим початком підзаголовка.',
  Component: modalStep('low', 2, direction),
}));

export const steps: FlowStep[] = [
  ...depositSteps(2),
  ...CHOSEN_STEPS,
  ...depositSteps(3),
  ...depositSteps(4),
  { id: 'closed', section: 'Після модалки', label: 'Головна з віджетом', note: '✕ або головна кнопка — головна зі стікі віджетом; клік по ньому знову відкриває модалку, яку закрили. Час 32:02 — з макета, відлік іде від першого закриття; вийшов — віджет зникає.', Component: ClosedStep },
];
