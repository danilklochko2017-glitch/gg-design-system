'use client';

import { ActionGroup, Button, ChatFab, ContentBox, EventCard, Footer, Header, HomeLayout, Icons, Input, ScrollToTopFab, useCountdown, useToast } from '@gg/ui';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { useFlowData, type FlowStep } from '../flow';
import { homeFooter } from '../home/footer';
import { BetslipContext, Game, HomePage, MATCHES, useEvent, type Pick } from '../home/Home';
import { LOGO_HREF, mobileTabBar, navItems } from '../shared';
import { WelcomeModal } from './GGPROD-15256-modal';

// GGPROD-15256: стікі віджет Welcome bonus — менший і не заважає сторінці. Макети — Figma GvQ08De0lVnQxF4o7bYPnp, сторінка Web:
// розміри 10800:9140, Mobile 10802:48969, Tablet і Desktop 10802:61586, правила 10804:47231.
// Вигляд віджета (картинки, кільце, цифри) — з GGPROD-15192. Модалка за кліком — GGPROD-15256-modal.tsx.
// Купона й Cookie Banner у бібліотеці немає: тут — спрощені блоки на токенах, лише щоб показати місце віджета (вигляд банера — GGPROD-13511).

/** Розмір з Figma, складений з токена: n / 2 × size/2. */
const unit = (n: number) => css`calc(${({ theme }) => theme.size['2']} * ${n / 2})`;

// ——— Розміри й пороги (Figma «4 · Правила») ———

/** Від цієї ширини віджет більший. */
const WIDE = 1440;
const TABLET = 768;

/** Згорнути після 80 px униз, показати після 8 px угору — від останньої зміни напрямку. */
const HIDE_AFTER = 80;
/** Варіант для порівняння (крок home-late): віджет довше лишається повним. */
const HIDE_AFTER_LATE = 450;
const SHOW_AFTER = 8;

const WIDGET = {
  /** Подарунок виступає над колом: повна висота 79 і 100. */
  S: { box: 60, tall: 79, digit: 13 / 18 },
  L: { box: 76, tall: 100, digit: 17 / 18 },
};
/** Язичок біля краю, до 1440 і від 1440. З-за краю видно лише `shown` — три чверті; із запасом PEEK_HIT зона натискання на mobile — 47 × 68. */
const PEEK = {
  S: { w: 52, h: 60, shown: 39 },
  L: { w: 66, h: 76, shown: 50 },
};
/** Зона натискання язичка більша за нього: +8 ліворуч і згори (знизу вже Tab Bar чи Back to top). */
const PEEK_HIT = 8;
/** У цих розмірах задано місце подарунка й сяйва в язичку; далі масштабується. */
const PEEK_ART = { w: 40, h: 48 };
/**
 * Частина віджета, захована за край у язичку, — рівно півколо. Кути лишаються круглими весь час, а рівний правий бік дає край:
 * форма не перебудовується на очах, віджет просто заїжджає за край.
 */
const tucked = (size: keyof typeof PEEK) => PEEK[size].h / 2;

/** Нижні елементи, px: місце згорнутого купона, підказки BetBuilder, кнопки Back to top. */
const PILL = 40;
const PILL_GAP = { mobile: 12, desktop: 16 };
const HINT = { mobile: 24, desktop: 32 };
const TO_TOP = { height: 32, bottom: 16 };

/** Стовпчик знизу з віджетом не вищий за 40 % екрана — інакше віджет ховаємо. */
const MAX_STACK = 0.4;

type CouponState = 'mini' | 'half' | 'full';

// ——— Поведінка ———

/** Розмір вікна й висота Tab Bar (сховано — 0): коли її показувати, вирішує HomeLayout. На сервері — desktop. */
function useViewport() {
  const [size, setSize] = useState({ width: WIDE, height: 900, tabBar: 0 });
  useLayoutEffect(() => {
    const update = () =>
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
        tabBar: document.querySelector<HTMLElement>('nav[aria-label="Main navigation"]')?.offsetHeight ?? 0,
      });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return size;
}

/**
 * Згорнутий чи ні за прокруткою. Відстань рахуємо від останньої зміни напрямку, тож дрібні рухи віджет не смикають.
 * Угорі сторінки він завжди повний; пружний відскок iOS (вище верху й нижче низу) не враховуємо.
 */
function useScrollPeek(hideAfter: number) {
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    const position = () => Math.min(Math.max(window.scrollY, 0), Math.max(0, document.documentElement.scrollHeight - window.innerHeight));
    let last = position();
    let turn = last;
    let down = true;
    const onScroll = () => {
      const y = position();
      if (y === last) return;
      if (y > last !== down) {
        down = !down;
        turn = last;
      }
      last = y;
      if (y === 0) setPeek(false);
      else if (down && y - turn >= hideAfter) setPeek(true);
      else if (!down && turn - y >= SHOW_AFTER) setPeek(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [hideAfter]);
  return peek;
}

/** Back to top — після трьох екранів прокрутки. */
function usePastScreens(screens: number, enabled: boolean) {
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    const update = () => setPast(window.scrollY > window.innerHeight * screens);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [screens, enabled]);
  return enabled && past;
}

/** Розмір елемента, що з'являється й зникає; немає — 0. */
function useElementSize<T extends HTMLElement>(shown: boolean): [RefObject<T | null>, { width: number; height: number }] {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const node = ref.current;
    if (!shown || !node) return;
    const update = () => setSize({ width: node.offsetWidth, height: node.offsetHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, [shown]);
  return [ref, shown ? size : { width: 0, height: 0 }];
}

// ——— Віджет ———

const EASE_HIDE = '240ms cubic-bezier(0.4, 0, 0.2, 1)';
const EASE_SHOW = '200ms cubic-bezier(0, 0, 0.2, 1)';

/** Лівий край колонки купона (280 праворуч у сітці 1280), від правого краю екрана; 1px — заходить на її рамку, щоб не було шва. */
const columnEdge = css`calc(50% - ${({ theme }) => theme.size['40']} * 9 - 1px)`;

/** Відступ праворуч: 8 чи 16 від краю екрана; column — 16 ліворуч від колонки купона. */
type Edge = '8' | '16' | 'column';
/** Від повного віджета до краю, за який він ховається, px (у колонки +1 — нахлист columnEdge). */
const EDGE_GAP: Record<Edge, number> = { '8': 8, '16': 16, column: 17 };

/** Купон розгорнули в колонку чи згорнули — віджет не їде через неї, а проявляється на новому місці. */
const appear = keyframes`from { opacity: 0; }`;

/**
 * Край, за який ховається віджет: точка на краю екрана чи колонки купона, праворуч від неї нічого не видно.
 * Обрізка нерухома навмисно: якщо анімувати її разом із віджетом, браузер веде їх окремо, і посеред руху віджет зрізає не там.
 * Відступ знизу — змінна в style: він рахується зі стану сторінки.
 */
const WidgetEdge = styled.div.attrs<{ $bottom: number }>(({ $bottom }) => ({
  style: { '--bottom': $bottom } as CSSProperties,
}))<{ $right: Edge }>`
  position: fixed;
  right: ${({ $right }) => ($right === 'column' ? columnEdge : 0)};
  bottom: calc(${({ theme }) => theme.size['2']} / 2 * var(--bottom));
  z-index: 80;
  width: 0;
  height: 0;
  clip-path: inset(${unit(-200)} 0 ${unit(-200)} ${unit(-200)});

  @media (prefers-reduced-motion: no-preference) {
    transition: bottom 200ms ease-out;
  }
`;

const WidgetRoot = styled.button<{ $right: Edge; $size: keyof typeof WIDGET; $peek: boolean; $held: boolean; $hidden: boolean }>`
  --ease: ${({ $peek }) => ($peek ? EASE_HIDE : EASE_SHOW)};
  position: absolute;
  right: ${({ $peek, $right, $size }) => unit($peek ? -tucked($size) : EDGE_GAP[$right])};
  bottom: 0;
  isolation: isolate;
  box-sizing: border-box;
  width: ${({ $size, $peek }) => unit($peek ? PEEK[$size].shown + tucked($size) : WIDGET[$size].box)};
  height: ${({ $size, $peek }) => unit($peek ? PEEK[$size].h : WIDGET[$size].box)};
  padding: 0;
  border: none;
  border-radius: ${({ $size }) => unit(WIDGET[$size].box / 2)};
  background: ${({ theme }) => theme.bg.action['raised-3']};
  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};
  visibility: ${({ $hidden }) => ($hidden ? 'hidden' : 'visible')};
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;

  /* Рамка язичка; праворуч її не видно — вона за краєм. */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 1px solid ${({ theme }) => theme.border.usual['w-raised-1']};
    border-radius: inherit;
    opacity: ${({ $peek }) => ($peek ? 1 : 0)};
    pointer-events: none;

    @media (prefers-reduced-motion: no-preference) {
      transition: opacity var(--ease);
    }
  }

  /*
   * Зона натискання: у повного — разом з подарунком, у язичка — на 8 більша ліворуч і згори.
   * Повернутий наведенням тримає її аж до краю: інакше курсор біля краю опинявся поза віджетом, і той смикався туди-сюди.
   */
  &::before {
    content: '';
    position: absolute;
    inset: ${({ $size, $peek, $right, $held }) => ($peek ? css`${unit(-PEEK_HIT)} 0 0 ${unit(-PEEK_HIT)}` : css`${unit(WIDGET[$size].box - WIDGET[$size].tall)} ${$held ? unit(-EDGE_GAP[$right]) : '0'} 0 0`)};
  }

  &:focus-visible {
    outline: ${({ theme }) => theme.size['2']} solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: ${({ theme }) => theme.size['2']};
  }

  @media (prefers-reduced-motion: no-preference) {
    transition:
      width var(--ease),
      height var(--ease),
      right var(--ease),
      opacity ${({ $hidden }) => ($hidden ? '150ms' : '200ms')} linear,
      visibility 0s ${({ $hidden }) => ($hidden ? '150ms' : '0s')};
    animation: ${appear} 200ms ease-out;
  }
`;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface ArtLayer {
  src: string;
  /** Місце в колі 89 з GGPROD-15192; у віджета масштабується. */
  full: Box;
  /** Місце в язичку 40 × 48 (PEEK_ART). Немає — шар зникає разом із таймером. */
  peek?: Box;
  blend?: 'screen' | 'hard-light';
}

const LAYERS: ArtLayer[] = [
  { src: 'ring.svg', full: { x: 5.56, y: 5.56, w: 77.88, h: 77.88 } },
  { src: 'glow-1.svg', full: { x: 6.12, y: -38.88, w: 86.98, h: 87.34 }, peek: { x: 1, y: 4, w: 40, h: 40 }, blend: 'screen' },
  { src: 'glow-2.svg', full: { x: -25.03, y: -71.03, w: 150.12, h: 150.72 }, blend: 'screen' },
  { src: 'glow-3.svg', full: { x: 6.12, y: -38.88, w: 86.98, h: 87.34 }, peek: { x: 1, y: 4, w: 40, h: 40 }, blend: 'hard-light' },
  { src: 'gift.webp', full: { x: 20, y: -28, w: 59.69, h: 63.57 }, peek: { x: 7, y: 9, w: 28.2, h: 30 } },
];

/** Місце шару в язичку: розмір — за шириною, центр — на тій самій частці висоти. */
const inTab = (box: Box, size: keyof typeof PEEK): Box => {
  const k = PEEK[size].w / PEEK_ART.w;
  return { x: box.x * k, y: ((box.y + box.h / 2) * PEEK[size].h) / PEEK_ART.h - (box.h * k) / 2, w: box.w * k, h: box.h * k };
};

const Layer = styled.img<{ $layer: ArtLayer; $size: keyof typeof WIDGET; $peek: boolean }>`
  && {
    ${({ $layer, $size, $peek }) => {
      const k = WIDGET[$size].box / 89;
      const box = $peek && $layer.peek ? inTab($layer.peek, $size) : { x: $layer.full.x * k, y: $layer.full.y * k, w: $layer.full.w * k, h: $layer.full.h * k };
      return css`
        top: ${unit(box.y)};
        left: ${unit(box.x)};
        width: ${unit(box.w)};
        height: ${unit(box.h)};
      `;
    }}
    position: absolute;
    max-width: none;
    ${({ $layer }) => $layer.blend && `mix-blend-mode: ${$layer.blend};`}
    opacity: ${({ $peek, $layer }) => ($peek && !$layer.peek ? 0 : 1)};
    pointer-events: none;

    @media (prefers-reduced-motion: no-preference) {
      transition:
        top var(--ease),
        left var(--ease),
        width var(--ease),
        height var(--ease),
        opacity 120ms linear;
    }
  }
`;

const Time = styled.span<{ $size: keyof typeof WIDGET; $peek: boolean }>`
  position: absolute;
  top: ${({ $size }) => unit((38 * WIDGET[$size].box) / 89)};
  left: 0;
  display: flex;
  justify-content: center;
  width: ${({ $size }) => unit(WIDGET[$size].box)};
  opacity: ${({ $peek }) => ($peek ? 0 : 1)};
  pointer-events: none;

  @media (prefers-reduced-motion: no-preference) {
    transition: opacity 120ms linear;
  }
`;

/** Знак таймера зі спрайта «0123456789:» (Klapt Cyrillic, комірка 12 × 14 для кегля 18) — зменшений до кегля 13 або 17. */
const Digit = styled.span<{ $index: number; $k: number }>`
  width: ${({ $k }) => unit(12 * $k)};
  height: ${({ $k }) => unit(14 * $k)};
  ${({ $index, $k }) => $index === 10 && css`margin: 0 ${unit(-4 * $k)};`}
  background: url('/core/bonus/widget/digits.webp') no-repeat;
  background-size: ${({ $k }) => unit(132 * $k)} ${({ $k }) => unit(14 * $k)};
  background-position-x: ${({ $index, $k }) => unit($index * -12 * $k)};
`;

/** Віджет: повний або язичок. Фокус з клавіатури й наведення мишею повертають його повністю. Час вийшов — зникає. */
function StickyWidget({
  endsAt,
  size,
  right,
  bottom,
  peek,
  hidden,
  hover,
  onClick,
}: {
  endsAt: number;
  size: keyof typeof WIDGET;
  right: Edge;
  bottom: number;
  peek: boolean;
  hidden: boolean;
  /** Чи повертати наведенням: на mobile миші немає. */
  hover: boolean;
  onClick: () => void;
}) {
  const { hours, minutes, seconds, expired } = useCountdown(endsAt);
  const [held, setHeld] = useState(false);
  // Нова прокрутка вниз згортає й тоді, коли фокус лишився на віджеті (модалка після закриття повертає його сюди).
  const [wasPeek, setWasPeek] = useState(peek);
  if (wasPeek !== peek) {
    setWasPeek(peek);
    if (peek) setHeld(false);
  }
  if (expired) return null;
  const total = hours * 60 + minutes;
  const time = [total, seconds].map((n) => String(n).padStart(2, '0')).join(':');
  // Назва — у хвилинах: щосекунди скрінрідер її не перечитує.
  const left = total === 0 ? 'less than a minute' : total === 1 ? '1 minute' : `${total} minutes`;
  const small = peek && !held;
  return (
    <WidgetEdge $right={right} $bottom={bottom}>
      <WidgetRoot
        type="button"
        data-widget={small ? 'peek' : 'full'}
        aria-label={`Welcome bonus, ${left} left`}
        aria-haspopup="dialog"
        $size={size}
        $right={right}
        $peek={small}
        $held={held}
        $hidden={hidden}
        onClick={onClick}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && setHeld(true)}
        onBlur={() => setHeld(false)}
        onPointerEnter={(e) => hover && e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
      >
        {LAYERS.map((layer) => (
          <Layer key={layer.src} $layer={layer} $size={size} $peek={small} src={`/core/bonus/widget/${layer.src}`} alt="" />
        ))}
        <Time $size={size} $peek={small} aria-hidden>
          {[...time].map((char, i) => (
            <Digit key={i} $index={char === ':' ? 10 : Number(char)} $k={WIDGET[size].digit} />
          ))}
        </Time>
      </WidgetRoot>
    </WidgetEdge>
  );
}

// ——— Купон: лише місце й стани, без логіки ставок ———

/** Елемент над нижнім краєм: --bottom рахує сцена. */
const bottomVar = (n: number) => ({ '--bottom': n }) as CSSProperties;
const aboveBottom = css`
  bottom: calc(${({ theme }) => theme.size['2']} / 2 * var(--bottom));
`;

const focusRing = css`
  &:focus-visible {
    outline: ${({ theme }) => theme.size['2']} solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: ${({ theme }) => theme.size['2']};
  }
`;

/** Згорнутий купон: mobile — по центру, за вмістом; від 768 — 280 праворуч унизу. */
const Pill = styled.button`
  position: fixed;
  left: 50%;
  ${aboveBottom}
  z-index: 90;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  height: ${({ theme }) => theme.size['40']};
  padding: 0 ${({ theme }) => theme.size['8']};
  border: none;
  border-radius: ${({ theme }) => theme.size['24']};
  background: ${({ theme }) => theme.bg.action.brand};
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual['w-base']};
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  cursor: pointer;
  transform: translateX(-50%);
  ${focusRing}

  & > svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  ${({ theme }) => theme.media.md} {
    right: ${({ theme }) => theme.size['16']};
    left: auto;
    width: calc(${({ theme }) => theme.size['40']} * 7);
    transform: none;

    [data-count] {
      margin-right: auto;
    }
  }
`;

const Count = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: ${({ theme }) => theme.size['18']};
  height: ${({ theme }) => theme.size['22']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.content.usual.accent};
  color: ${({ theme }) => theme.content.usual['on-light']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const Odds = styled.span`
  padding: ${({ theme }) => theme.size['4']} ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.size['12']};
  background: ${({ theme }) => theme.bg.marker.bet.coefficient};
`;

const PillMark = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  height: ${({ theme }) => theme.size['24']};
  padding: 0 ${({ theme }) => theme.size['4']};
  border-radius: ${({ theme }) => theme.size['12']};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.marker.bet.betbuilder};

  &[data-freebet] {
    padding: 0 ${({ theme }) => theme.size['8']};
    background: ${({ theme }) => theme.bg.marker.bet.freebet};
    color: ${({ theme }) => theme.content.usual['on-light']};
  }

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Підказка BetBuilder: mobile — смугою на всю ширину під купоном, від 768 — під ним, тієї ж ширини. */
const Hint = styled.p`
  position: fixed;
  right: 0;
  left: 0;
  ${aboveBottom}
  z-index: 90;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  height: ${({ theme }) => theme.size['24']};
  margin: 0;
  background: ${({ theme }) => theme.bg.surface['raised-3']};
  color: ${({ theme }) => theme.content.marker.bet.betbuilder};
  font: ${({ theme }) => theme.typography.caption['10-base']};

  svg {
    width: ${({ theme }) => theme.size['12']};
    height: ${({ theme }) => theme.size['12']};
  }

  ${({ theme }) => theme.media.md} {
    right: ${({ theme }) => theme.size['16']};
    left: auto;
    width: calc(${({ theme }) => theme.size['40']} * 7);
    border-radius: ${({ theme }) => theme.rounded.m};
  }
`;

const SheetScrim = styled.div`
  position: fixed;
  inset: 0;
  ${aboveBottom}
  z-index: 105;
  background: ${({ theme }) => theme.layout.scrim};
`;

const panel = css`
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Відкритий купон: mobile — шторка до Tab Bar (наполовину чи повністю), від 768 — вікно 280 поверх сторінки. */
const Sheet = styled.section<{ $state: Exclude<CouponState, 'mini'> }>`
  ${panel}
  position: fixed;
  right: 0;
  left: 0;
  ${aboveBottom}
  z-index: 110;
  height: ${({ $state, theme }) =>
    $state === 'half' ? '50vh' : css`calc(100vh - ${theme.size['16']} - ${theme.size['2']} / 2 * var(--bottom))`};
  border-radius: ${({ theme }) => theme.rounded.l} ${({ theme }) => theme.rounded.l} 0 0;
  box-shadow: ${({ theme }) => theme.shadow.floating};

  @media (prefers-reduced-motion: no-preference) {
    transition: height 200ms ease-out;
  }

  ${({ theme }) => theme.media.md} {
    right: ${({ theme }) => theme.size['16']};
    left: auto;
    width: calc(${({ theme }) => theme.size['40']} * 7);
    height: min(calc(${({ theme }) => theme.size['40']} * 14), calc(100vh - ${({ theme }) => theme.size['40']} * 4));
    border: 1px solid ${({ theme }) => theme.border.usual.base};
    border-radius: ${({ theme }) => theme.rounded.m};
  }
`;

const Grip = styled.button`
  align-self: center;
  flex: none;
  padding: ${({ theme }) => theme.size['8']} ${({ theme }) => theme.size['40']};
  border: none;
  background: none;
  cursor: pointer;
  ${focusRing}

  &::before {
    content: '';
    display: block;
    width: ${({ theme }) => theme.size['40']};
    height: ${({ theme }) => theme.size['4']};
    border-radius: ${({ theme }) => theme.size['2']};
    background: ${({ theme }) => theme.content.usual.muted};
  }

  ${({ theme }) => theme.media.md} {
    display: none;
  }
`;

const SheetHead = styled.header`
  display: flex;
  flex: none;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['32']};
  padding: ${({ theme }) => theme.size['8']} ${({ theme }) => theme.size['16']};

  h2 {
    margin: 0 auto 0 0;
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
  }
`;

const Picks = styled.ul`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  min-height: 0;
  margin: 0;
  padding: ${({ theme }) => theme.size['8']} ${({ theme }) => theme.size['16']};
  overflow-y: auto;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: 1fr auto auto;
    align-items: center;
    gap: ${({ theme }) => theme.size['4']} ${({ theme }) => theme.size['8']};
    padding: ${({ theme }) => theme.size['8']} ${({ theme }) => theme.size['12']};
    border-radius: ${({ theme }) => theme.rounded.s};
    background: ${({ theme }) => theme.bg.surface.base};
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }

  small {
    grid-column: 1 / -1;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }
`;

const Empty = styled.p`
  flex: 1;
  margin: 0;
  padding: ${({ theme }) => theme.size['24']} ${({ theme }) => theme.size['16']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-align: center;
`;

const Controls = styled.div`
  display: flex;
  flex: none;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['12']} ${({ theme }) => theme.size['16']} ${({ theme }) => theme.size['16']};
  background: ${({ theme }) => theme.bg.surface.base};

  p {
    display: flex;
    justify-content: space-between;
    margin: 0;
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }
`;

const totalOdds = (picks: Pick[]) => picks.reduce((sum, p) => sum * Number(p.odds), 1).toFixed(2);

function CouponBody({ picks, onRemove, onPlace, head }: { picks: Pick[]; onRemove: (pick: Pick) => void; onPlace: () => void; head?: ReactNode }) {
  const [stake, setStake] = useState('200');
  const amount = Number(stake.replace(',', '.'));
  const valid = Number.isFinite(amount) && amount > 0;
  const total = totalOdds(picks);
  return (
    <>
      <SheetHead>
        <Count>{picks.length}</Count>
        <h2>Betslip</h2>
        {head}
      </SheetHead>
      {picks.length === 0 ? (
        <Empty>Your betslip is empty. Pick odds to add a bet.</Empty>
      ) : (
        <>
          <Picks>
            {picks.map((pick) => (
              <li key={pick.id}>
                {pick.title}
                <Odds>{pick.odds}</Odds>
                <Button variant="tertiary" size="md" icon={<Icons.CloseIcon />} aria-label={`Remove ${pick.title}`} onClick={() => onRemove(pick)} />
                <small>{[pick.market, pick.event].filter(Boolean).join(' · ')}</small>
              </li>
            ))}
          </Picks>
          <Controls>
            <Input aria-label="Stake, UAH" inputMode="decimal" value={stake} onChange={(e) => setStake(e.target.value)} />
            <p>
              Total odds <strong>{total}</strong>
            </p>
            <Button variant="primary" size="xl" disabled={!valid} onClick={onPlace}>
              {valid ? `Place bet ${amount} UAH` : 'Place bet'}
            </Button>
          </Controls>
        </>
      )}
    </>
  );
}

// ——— Cookie Banner (заглушка), Back to top, чат ———

/**
 * Cookie Banner: на mobile — bottom sheet бібліотеки (шапка, вміст, Action group) із затемненням, стоїть на Tab Bar; від 768 — картка ліворуч.
 * Сам Modal тут не підходить: він блокує всю сторінку, а за GGPROD-13511 Tab Bar лишається доступним. Тому ті самі частини, затемнення — до Tab Bar.
 */
const Cookies = styled.section`
  position: fixed;
  right: 0;
  left: 0;
  ${aboveBottom}
  z-index: 106;
  overflow: hidden;
  border-radius: ${({ theme }) => `${theme.rounded.xl} ${theme.rounded.xl} 0 0`};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  box-shadow: ${({ theme }) => theme.shadow.floating};

  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${({ theme }) => theme.size['8']};
    padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
    border-bottom: 1px solid ${({ theme }) => theme.border.usual['w-base']};
  }

  h2 {
    margin: 0;
    color: ${({ theme }) => theme.content.usual.accent};
    font: ${({ theme }) => theme.typography.headline.h3};
  }

  p {
    margin: 0;
    padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['m-14-base']};
  }

  ${({ theme }) => theme.media.md} {
    right: auto;
    left: ${({ theme }) => theme.size['16']};
    width: calc(${({ theme }) => theme.size['40']} * 9);
    border-radius: ${({ theme }) => theme.rounded.xl};
  }
`;

/** Back to top: mobile — праворуч лише іконка, від 768 — по центру з підписом. */
const ToTop = styled.div`
  position: fixed;
  right: ${({ theme }) => theme.size['16']};
  ${aboveBottom}
  z-index: 85;

  ${({ theme }) => theme.media.md} {
    right: auto;
    left: 50%;
    transform: translateX(-50%);
  }
`;

const Chat = styled.div`
  position: fixed;
  left: ${({ theme }) => theme.size['16']};
  ${aboveBottom}
  z-index: 85;
`;

// ——— Сцена: сторінка, нижні елементи й віджет ———

const WELCOME_END = 'welcomeEnd';
/** 32:02 — значення з макета. */
const WELCOME_TIME = (32 * 60 + 2) * 1000;

const PICKS: Pick[] = [
  { id: 'popular-0-0', title: 'Chelsea', market: '1x2', event: 'Chelsea vs Manchester City', odds: '1.41' },
  { id: 'popular-1-0', title: 'Paris Saint-Germain', market: '1x2', event: 'Paris Saint-Germain vs Club Brugge', odds: '1.27' },
  { id: 'popular-2-0', title: 'Newcastle', market: '1x2', event: 'Newcastle vs Wolverhampton', odds: '1.95' },
];

interface SceneProps {
  page: 'home' | 'betting' | 'casino';
  /** Скільки подій у купоні на початку. */
  picks?: number;
  coupon?: CouponState;
  /** Подія з BetBuilder: поки вона одна — підказка додати ще ринок. */
  betBuilder?: boolean;
  freebet?: boolean;
  cookies?: boolean;
  chat?: boolean;
  /** Відкрити сторінку вже прокрученою, в екранах. */
  scrolled?: number;
  /** Свій час таймера, с. */
  seconds?: number;
  /** Через скільки px прокрутки вниз згортати віджет. */
  hideAfter?: number;
}

function Scene({ page, picks: initialPicks = 0, coupon: initialCoupon = 'mini', betBuilder = false, freebet = false, cookies: initialCookies = false, chat = false, scrolled = 0, seconds, hideAfter = HIDE_AFTER }: SceneProps) {
  const toast = useToast();
  const { width, height, tabBar: floor } = useViewport();
  const mobile = width < TABLET;
  const wide = width >= WIDE;

  const [picks, setPicks] = useState<Pick[]>(() => PICKS.slice(0, initialPicks));
  const [coupon, setCoupon] = useState<CouponState>(initialCoupon);
  // Колонка купона у ставках від 1440: згорнута — той самий рядок унизу, що й на інших сторінках.
  const [column, setColumn] = useState(initialPicks === 0 || initialCoupon !== 'mini');
  const [cookies, setCookies] = useState(initialCookies);
  const [modal, setModal] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Відлік спільний для всіх кроків: іде далі, коли перемикаєш стани.
  const [saved, save] = useFlowData<number | null>(WELCOME_END, null);
  const [ownEnd] = useState(() => Date.now() + (seconds ? seconds * 1000 : WELCOME_TIME));
  const endsAt = seconds ? ownEnd : (saved ?? ownEnd);
  useEffect(() => {
    if (!seconds && saved === null) save(ownEnd);
  });

  const betslip = useMemo(
    () => ({
      has: (id: string) => picks.some((p) => p.id === id),
      toggle: (pick: Pick) => setPicks((list) => (list.some((p) => p.id === pick.id) ? list.filter((p) => p.id !== pick.id) : [...list, pick])),
    }),
    [picks],
  );

  // У ставках на широкому екрані відкритий чи порожній купон — закріплена колонка, а не плаваюче вікно.
  const pinned = page === 'betting' && wide && (column || picks.length === 0);
  const floating = picks.length > 0 && !pinned;
  // Банер на mobile — шторка із затемненням: віджет, купон і плаваючі кнопки повертаються, коли його закриють.
  const covered = mobile && cookies;
  const mini = floating && coupon === 'mini' && !covered;
  const open = floating && coupon !== 'mini';
  const hint = mini && betBuilder && picks.length === 1;

  const peek = useScrollPeek(hideAfter);
  const toTop = usePastScreens(3, page !== 'home');
  const [pillRef, pill] = useElementSize<HTMLButtonElement>(mini);

  // Стан «посеред сторінки»: прокрутка після того, як студія поставила новий крок угору. Картинки мають розмір, тож висота вже справжня.
  useEffect(() => {
    if (!scrolled) return;
    const frame = requestAnimationFrame(() => window.scrollTo(0, window.innerHeight * scrolled));
    return () => cancelAnimationFrame(frame);
  }, [scrolled]);

  // ——— Місце віджета, px від низу екрана ———
  const hintHeight = hint ? (mobile ? HINT.mobile : HINT.desktop) : 0;
  const pillBottom = floor + hintHeight + (mobile ? PILL_GAP.mobile : PILL_GAP.desktop);
  const size = wide ? 'L' : 'S';
  const box = WIDGET[size];

  let bottom = floor + hintHeight + (floor ? 8 : 16);
  if (mobile) {
    // Широка кнопка купона (фрибет на 320): проміжок менший за 8 — віджет стає над нею.
    const gap = (width - pill.width) / 2 - (8 + box.box);
    if (mini && pill.width > 0 && gap < 8) bottom = pillBottom + PILL + 8;
    if (toTop) bottom = Math.max(bottom, floor + hintHeight + TO_TOP.bottom + TO_TOP.height + 8);
  } else if (mini) {
    bottom = pillBottom + PILL + 16;
  }

  const tooTall = mobile && bottom + box.tall > height * MAX_STACK;
  const hidden = open || modal || covered || tooTall;
  const right: Edge = pinned ? 'column' : mobile || wide ? '8' : '16';

  const collapse = () => {
    setCoupon('mini');
    setColumn(false);
  };
  const expand = () => {
    setCoupon('half');
    setColumn(true);
  };
  const place = () => {
    setPicks([]);
    setCoupon('mini');
    setColumn(true);
    toast.show({ variant: 'success', title: 'Bet placed' });
  };
  // Порожній купон згортати нікуди.
  const collapseButton = picks.length > 0 && <Button variant="tertiary" size="md" icon={<Icons.ChevronBottomIcon />} aria-label="Collapse betslip" onClick={collapse} />;
  const body = <CouponBody picks={picks} onRemove={betslip.toggle} onPlace={place} head={collapseButton} />;

  // Під банером-шторкою сторінка не гортається.
  useEffect(() => {
    if (!covered) return;
    const root = document.documentElement;
    const previous = root.style.overflowY;
    root.style.overflowY = 'hidden';
    return () => {
      root.style.overflowY = previous;
    };
  }, [covered]);

  // Escape згортає купон.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setCoupon('mini');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <BetslipContext.Provider value={betslip}>
      {page === 'home' && <HomePage balance="0.00 UAH" />}
      {page === 'betting' && <BettingPage aside={pinned ? body : undefined} />}
      {page === 'casino' && <CasinoPage />}

      <StickyWidget key={pinned ? 'column' : 'edge'} endsAt={endsAt} size={size} right={right} bottom={bottom} peek={peek} hidden={hidden} hover={!mobile} onClick={() => setModal(true)} />

      {toTop && !open && !covered && (
        <ToTop style={bottomVar(floor + hintHeight + TO_TOP.bottom)}>
          <ScrollToTopFab label={mobile ? '' : 'Back to top'} aria-label="Back to top" />
        </ToTop>
      )}
      {chat && !open && !covered && (
        <Chat style={bottomVar(floor + 16)}>
          <ChatFab open={chatOpen} openLabel="Open support chat" closeLabel="Close chat" onClick={() => setChatOpen((v) => !v)} />
        </Chat>
      )}
      {mini && (
        <Pill ref={pillRef} type="button" style={bottomVar(pillBottom)} aria-label={`Open betslip: ${picks.length} selected, odds ${totalOdds(picks)}`} onClick={expand}>
          {betBuilder && (
            <PillMark>
              <Icons.BetbuilderIconIcon />
            </PillMark>
          )}
          <Count data-count>{picks.length}</Count>
          {freebet && (
            <PillMark data-freebet>
              <Icons.FreebetIcon />
              Freebet
            </PillMark>
          )}
          <Odds>{totalOdds(picks)}</Odds>
          <Icons.ChevronTopIcon />
        </Pill>
      )}
      {hint && (
        <Hint style={bottomVar(mobile ? floor : floor + 12)}>
          <Icons.BetbuilderIconIcon aria-hidden />
          Add 1 more market from BetBuilder
        </Hint>
      )}
      {covered && <SheetScrim style={bottomVar(floor)} />}
      {cookies && (
        <Cookies style={bottomVar(floor + (mobile ? 0 : 16))} aria-label="Cookies">
          <header>
            <h2>We use cookies</h2>
            <Button variant="secondary" size="md" icon={<Icons.CloseIcon />} aria-label="Close" onClick={() => setCookies(false)} />
          </header>
          <p>They keep the site working and help us improve it.</p>
          <ActionGroup align="horizontal-centred" primary={{ label: 'Accept all', onClick: () => setCookies(false) }} secondary={{ label: 'Settings', onClick: () => setCookies(false) }} />
        </Cookies>
      )}
      {open && (
        <>
          {mobile && coupon === 'full' && <SheetScrim style={bottomVar(floor)} onClick={collapse} />}
          <Sheet $state={coupon} style={bottomVar(floor + (mobile ? 0 : 16))} aria-label="Betslip">
            <Grip type="button" aria-label={coupon === 'half' ? 'Expand betslip' : 'Shrink betslip'} onClick={() => setCoupon(coupon === 'half' ? 'full' : 'half')} />
            {body}
          </Sheet>
        </>
      )}
      {/* Завжди на сторінці: закритий <dialog> сам повертає фокус на віджет. */}
      <WelcomeModal open={modal} endsAt={endsAt} onClose={() => setModal(false)} />
    </BetslipContext.Provider>
  );
}

// ——— Сторінки ставок і казино: спрощені, з карток головної ———

function Layout({ current, children }: { current: 'bets' | 'casino'; children: ReactNode }) {
  return (
    <HomeLayout
      header={
        <Header
          login
          logoHref={LOGO_HREF}
          items={navItems}
          value={current}
          showGetApp
          getAppLabel="Get app"
          showLanguage
          language="greatbritain"
          languageLabel="Language: English"
          showNotifications
          balance="0.00 UAH"
          depositLabel="Deposit"
          showUser
          userName="anna_anna"
          moreLabel="More"
        />
      }
      footer={<Footer {...homeFooter} />}
      tabBar={mobileTabBar(current)}
      timeBar
    >
      {children}
    </HomeLayout>
  );
}

const Betting = styled.div<{ $pinned: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr) ${({ $pinned, theme }) => $pinned && css`calc(${theme.size['40']} * 7)`};
  align-items: start;
  gap: ${({ theme }) => theme.size['24']};
`;

/** Стрічка подій. Із закріпленим купоном — запас 120 знизу, щоб останній рядок вийшов з-під віджета. */
const Events = styled.div<{ $pinned: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.size['8']};
  padding-bottom: ${({ $pinned }) => $pinned && unit(120)};
`;

const Aside = styled.aside`
  ${panel}
  position: sticky;
  top: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['8']});
  height: calc(100vh - ${({ theme }) => theme.size['40']} * 2 - ${({ theme }) => theme.size['24']});
  border: 1px solid ${({ theme }) => theme.border.usual.base};
  border-radius: ${({ theme }) => theme.rounded.m};
`;

function BettingPage({ aside }: { aside?: ReactNode }) {
  const event = useEvent();
  return (
    <Layout current="bets">
      <Betting $pinned={!!aside}>
        <Events $pinned={!!aside}>
          {Array.from({ length: 24 }, (_, i) => {
            const m = MATCHES[i % MATCHES.length]!;
            // Перші картки мають ті самі id, що й вибір у купоні на старті кроку.
            return <EventCard key={i} {...event(`popular-${i}`, { ...m, odds: [...m.odds], handicap: [...m.handicap] })} />;
          })}
        </Events>
        {aside && <Aside aria-label="Betslip">{aside}</Aside>}
      </Betting>
    </Layout>
  );
}

const CASINO = ['Popular', 'New games', 'Slots', 'Megaways', 'Jackpots', 'Bonus buy', 'Classic slots', 'Crash games', 'Table games', 'Fruits', 'Adventure', 'Top of the week'];

function CasinoPage() {
  return (
    <Layout current="casino">
      {CASINO.map((title, row) => (
        <ContentBox key={title} title={title} icon={<Icons.FeaturedSlotsIcon />} pagination>
          {Array.from({ length: 10 }, (_, i) => (
            <Game key={i} i={(i + row * 3) % 20} />
          ))}
        </ContentBox>
      ))}
    </Layout>
  );
}

// ——— Малий екран 320 × 568 ———

const SmallRoot = styled.div`
  display: grid;
  min-height: 100vh;
  place-items: center;
  background: ${({ theme }) => theme.bg.surface['raised-3']};

  iframe {
    width: calc(${({ theme }) => theme.size['40']} * 8);
    height: calc(${({ theme }) => theme.size['40']} * 14 + ${({ theme }) => theme.size['8']});
    border: none;
  }
`;

/** Той самий екран у кадрі 320 × 568: студія показує лише iPhone 16 і desktop. */
const smallScreen = (step: string, title: string) =>
  function SmallScreen() {
    return (
      <SmallRoot>
        <iframe src={`?step=${step}&frame=1&thumb=1`} title={title} />
      </SmallRoot>
    );
  };

const scene = (props: SceneProps) =>
  function SceneStep() {
    return <Scene {...props} />;
  };

const HOME = 'Головна';
const BETS = 'Ставки (Esports — так само)';
const CASINO_SECTION = 'Казино';
const LIMITS = 'Крайні випадки';

const TABLET_SECTION = 'Tablet і desktop до 1440';

const list: FlowStep[] = [
  {
    id: 'home',
    section: HOME,
    label: 'Без купона',
    note: 'Гортай сторінку: після 80 px униз віджет ховається за край: видно 39 px язичка заввишки 60, від 1440 — 50 px заввишки 76. Після 8 px угору — повертається; угорі сторінки завжди повний. Від 1440 він 76 px і стоїть біля краю, поруч із сіткою; згортається так само. Клік відкриває модалку, відлік у ній той самий. «Add to coupon» і коефіцієнти додають у купон.',
    Component: scene({ page: 'home' }),
  },
  { id: 'home-late', section: HOME, label: 'Варіант: згортається після 450 px', note: 'Для порівняння з кроком «Без купона», де поріг 80 px. Гортай униз: віджет лишається повним перші 450 px, потім ховається за край. Після 8 px угору — повертається; далі знову потрібно 450 px униз.', Component: scene({ page: 'home', hideAfter: HIDE_AFTER_LATE }) },
  { id: 'home-peek', section: HOME, label: 'Згорнутий віджет', note: 'Сторінку відкрито прокрученою вниз: від віджета лишився язичок, що визирає з-за правого краю на три чверті. Прокрути трохи вгору — віджет повернеться. Клік по язичку одразу відкриває модалку.', Component: scene({ page: 'home', scrolled: 0.6 }) },
  { id: 'home-peek-coupon', section: HOME, label: 'Згорнутий віджет і купон', note: 'Mobile: язичок у ряду з купоном. Tablet і desktop: над купоном.', Component: scene({ page: 'home', picks: 1, scrolled: 0.6 }) },
  { id: 'home-coupon', section: HOME, label: 'Згорнутий купон', note: 'Mobile: купон по центру, віджет праворуч у тому самому ряду. Tablet і desktop: віджет над купоном, проміжок 16. Клік по купону відкриває його — віджет зникає.', Component: scene({ page: 'home', picks: 1 }) },
  { id: 'home-cookies', section: HOME, label: 'Cookie Banner', note: 'Mobile: банер — bottom sheet із затемненням над Tab Bar, сам Tab Bar працює. Віджет сховано, закрили банер — він з’являється. Від 768 банер — картка ліворуч. Тексти банера тимчасові, дизайн у GGPROD-13511.', Component: scene({ page: 'home', cookies: true }) },
  { id: 'home-cookies-coupon', section: HOME, label: 'Cookie Banner і купон', note: 'Mobile: під банером сховано і віджет, і купон; закрий банер — вони з’являться. Від 768 банер ліворуч і нічого не закриває.', Component: scene({ page: 'home', cookies: true, picks: 1 }) },
  { id: 'home-chat', section: HOME, label: 'Чат увімкнено', note: 'FAB чату ліворуч унизу — з віджетом не перетинається.', Component: scene({ page: 'home', chat: true }) },
  { id: 'betting', section: BETS, label: 'Без купона', note: 'Натисни коефіцієнт — з’явиться купон. Від 1440 купон — закріплена колонка, віджет 76 px стоїть ліворуч від неї й на скролі згортається впритул до неї; стрілка в заголовку купона згортає колонку.', Component: scene({ page: 'betting' }) },
  { id: 'betting-coupon', section: BETS, label: 'Згорнутий купон', note: 'Купон унизу, віджет поруч або над ним. Клік розгортає купон: на mobile — шторкою, від 1440 — закріпленою колонкою; стрілка в його заголовку згортає назад.', Component: scene({ page: 'betting', picks: 1 }) },
  { id: 'betting-builder', section: BETS, label: 'Підказка BetBuilder', note: 'Підказка підіймає купон і віджет: на mobile на 24 px. Додай ще одну подію — підказка зникне, усе опуститься.', Component: scene({ page: 'betting', picks: 1, betBuilder: true }) },
  { id: 'betting-half', section: BETS, label: 'Купон відкрито наполовину', note: 'Віджет сховано. Смужка згори розгортає купон повністю, стрілка — згортає, і віджет повертається.', Component: scene({ page: 'betting', picks: 2, coupon: 'half' }) },
  { id: 'betting-full', section: BETS, label: 'Купон відкрито повністю', note: 'Mobile: віджет сховано до згортання купона. Від 1440 купон — колонка, віджет стоїть ліворуч і на скролі згортається впритул до неї.', Component: scene({ page: 'betting', picks: 3, coupon: 'full' }) },
  { id: 'betting-top', section: BETS, label: 'Купон і Back to top', note: 'Сторінку відкрито прокрученою. Mobile: купон по центру, Back to top праворуч, віджет над нею. Трохи вгору — віджет повний.', Component: scene({ page: 'betting', picks: 1, scrolled: 3.3 }) },
  { id: 'betting-top-builder', section: BETS, label: 'Те саме з підказкою BetBuilder', Component: scene({ page: 'betting', picks: 1, betBuilder: true, scrolled: 3.3 }) },
  { id: 'casino', section: CASINO_SECTION, label: 'Згори сторінки', note: 'Back to top з’являється після трьох екранів прокрутки: на mobile віджет підіймається над нею.', Component: scene({ page: 'casino' }) },
  { id: 'casino-top', section: CASINO_SECTION, label: 'Back to top', note: 'Сторінку відкрито прокрученою. На desktop Back to top по центру, віджет праворуч.', Component: scene({ page: 'casino', scrolled: 3.3 }) },
  { id: 'tablet', section: TABLET_SECTION, label: '768 · Згорнутий купон', width: 768, note: 'Віджет 60 px над купоном, проміжок 16. На скролі вниз згортається в язичок, як на mobile.', Component: scene({ page: 'betting', picks: 1 }) },
  { id: 'desktop-1280', section: TABLET_SECTION, label: '1280 · Згорнутий купон', width: 1280, note: 'До 1440 купон лежить поверх сторінки. На скролі віджет згортається; наведення мишею або фокус з клавіатури повертає його.', Component: scene({ page: 'betting', picks: 1 }) },
  { id: 'small', section: LIMITS, label: '320 × 568: банер і купон', note: 'Найменший екран: банер стоїть на Tab Bar, віджет і купон сховано. Закрий банер, і вони з’являться.', Component: smallScreen('home-cookies-coupon', '320 × 568: банер і купон') },
  { id: 'small-freebet', section: LIMITS, label: '320 × 568: купон із фрибетом', note: 'Кнопка купона ширша, проміжок менший за 8 px — віджет стає над нею.', Component: smallScreen('home-freebet', '320 × 568: купон із фрибетом') },
  { id: 'home-freebet', section: LIMITS, label: 'Купон із фрибетом', note: 'На звичайній ширині місця вистачає — віджет у тому самому ряду.', Component: scene({ page: 'home', picks: 1, freebet: true }) },
  { id: 'expiring', section: LIMITS, label: 'Час виходить', note: 'Таймер на 10 секунд: дійшов до 00:00 — віджет зникає.', Component: scene({ page: 'home', seconds: 10 }) },
];

/** Кадр Desktop — 1440, як у макетах: на вужчому полотні студія зменшує його, і видно великий віджет. */
export const steps: FlowStep[] = list.map((step) => ({ width: WIDE, ...step }));
