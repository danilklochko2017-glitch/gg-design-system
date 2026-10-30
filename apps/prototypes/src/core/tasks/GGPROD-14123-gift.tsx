'use client';

import { BonusBanner, Button, type BonusBannerProps } from '@gg/ui';
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import styled, { css, keyframes } from 'styled-components';

// GGPROD-14123 · ідеї: анімація відкриття подарунка з монетою на банері бонусу. Три варіанти в коді, без відео:
// коробка й кришка — окремі шари; у коробці — купка монет, з неї виринає монета бонусу, у боки — кілька монет і конфеті в кольорах токенів.
// Банер — бібліотечний BonusBanner з прозорою графікою, анімований подарунок лежить поверх місця графіки (вимірюємо його позицію),
// тож конфеті може вилітати за межі банера. Основний варіант — burst: він у всіх флоу задачі, грає при появі банера й повторюється один раз за 5 с.

/** Пауза до єдиного повтору анімації на екранах, мс. */
const REPEAT = 5000;

/** Прозора картинка 1×1: місце графіки банера лишається, малюємо поверх нього. */
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export type GiftVariant = 'glow' | 'burst' | 'rain';
/** Варіант, що грає, або still — закритий подарунок у спокої. */
type GiftState = GiftVariant | 'still';

/** Детермінований «випадок»: однакові конфеті при кожному рендері (SSR і клієнт збігаються). */
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Кольори конфеті — маркери теми: бренд, попередження, успіх, інфо, фрибет і білий. */
const COLORS = ['brand', 'warning', 'success', 'info', 'freebet', 'white'] as const;
type ConfettiColor = (typeof COLORS)[number];
const SHAPES = ['strip', 'square', 'dot'] as const;

/** Елемент списку по колу. */
const pick = <T,>(list: readonly T[], i: number): T => list[i % list.length] as T;

interface Piece {
  /** Куди летить, у кроках size/4 (4 px). */
  dx: number;
  dy: number;
  /** Скільки падає після злету — «гравітація». */
  fall: number;
  rot: number;
  delay: number;
  duration: number;
  color: ConfettiColor;
  /** Форма: смужка, квадратик, кружечок. */
  shape: 'strip' | 'square' | 'dot';
  /** Для дощу: старт по горизонталі, % ширини банера. */
  x?: number;
}

/** Сніп конфеті з подарунка: кути від from до to (градуси, 0 — праворуч, -90 — угору), відстань — у кроках по 4 px. */
function burst(count: number, seed: number, from: number, to: number, reach: [number, number], fall: number): Piece[] {
  const r = random(seed);
  return Array.from({ length: count }, (_, i) => {
    const angle = ((from + (to - from) * r()) * Math.PI) / 180;
    const dist = reach[0] + (reach[1] - reach[0]) * r();
    return {
      dx: Math.cos(angle) * dist,
      dy: Math.sin(angle) * dist,
      fall: fall * (0.6 + r() * 0.8),
      rot: (r() - 0.5) * 900,
      delay: r() * 120,
      duration: 900 + r() * 700,
      color: pick(COLORS, i),
      shape: pick(SHAPES, Math.floor(r() * 3)),
    };
  });
}

/** Дощ конфеті згори на весь банер. */
function rain(count: number, seed: number): Piece[] {
  const r = random(seed);
  return Array.from({ length: count }, (_, i) => ({
    dx: (r() - 0.5) * 10,
    dy: 0,
    fall: 0,
    rot: (r() - 0.5) * 1080,
    delay: 250 + r() * 1100,
    duration: 1400 + r() * 1000,
    color: pick(COLORS, i),
    shape: pick(SHAPES, Math.floor(r() * 3)),
    x: r() * 100,
  }));
}

/* ---------- Подарунок: відкрита коробка й кришка — два шари ---------- */

// Згенеровано в Higgsfield одним кадром (кришка над відкритою коробкою — спільна перспектива), розрізано по проміжку між ними.
// Обидва шари 192×192 з однаковим полотном: разом — закритий подарунок, кришку рухаємо transform.
const GIFT_BOX = '/core/bonus/gift-box.png';
const GIFT_LID = '/core/bonus/gift-lid.png';

/** Сцена 48×48 на місці графіки банера; нахил і свічення — як у BonusBanner. */
const Stage = styled.div`
  position: absolute;
  z-index: 1;
  width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  transform: translate(-50%, -50%);
  pointer-events: none;
`;

const Tilt = styled.div`
  position: absolute;
  inset: 0;
  transform: rotate(-8deg);
  filter: drop-shadow(0 0 ${({ theme }) => theme.size['12']} color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 50%, transparent));
`;

// decoding sync: сцена монтується заново на кожному повторі — картинка малюється одразу, без мерехтіння.
const Part = styled.img.attrs({ decoding: 'sync' })`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

const Box = styled(Part)`
  transform-origin: 50% 100%;
`;

/** Кришка: точка обертання — низ кришки посередині (на полотні ~52% висоти). */
const Lid = styled(Part)`
  z-index: 2;
  transform-origin: 50% 52%;
`;

/* ---------- Ключові кадри ---------- */

const pileRise = keyframes`
  from { transform: translateY(18%); }
  to { transform: translateY(0); }
`;

/** Тривалість кидка кришки, мс: кришка, коробка й монета бонусу «Сяйва» йдуть синхронно. */
const TOSS = 1520;

// Кидок кришки: коробка стискається, кришка злітає, зависає вгорі, падає, коробка пружинить.
// Кришка опускається разом зі стиснутою коробкою. Політ і оберт — окремі анімації: оберт один і з однією кривою, без ривків швидкості.
const lidToss = keyframes`
  0% { translate: 0 0; }
  8.5% { translate: 0 8%; animation-timing-function: cubic-bezier(0.12, 0.75, 0.25, 1); }
  47% { translate: 0 -128%; animation-timing-function: cubic-bezier(0.7, 0, 0.95, 0.6); }
  88.5% { translate: 0 8%; }
  93% { translate: 0 -4%; }
  100% { translate: 0 0; }
`;

const lidSpin = keyframes`
  0%, 8.5% { rotate: 0deg; animation-timing-function: cubic-bezier(0.37, 0, 0.63, 1); }
  88.5%, 100% { rotate: 360deg; }
`;

const boxToss = keyframes`
  0%, 100% { transform: scale(1, 1); }
  8.5% { transform: scale(1.08, 0.86); }
  14% { transform: scale(0.96, 1.1); }
  22%, 84% { transform: scale(1, 1); }
  88.5% { transform: scale(1.08, 0.86); }
  93% { transform: scale(0.96, 1.08); }
`;

/** Монета бонусу виглядає з коробки, поки кришка в повітрі: вилітає й повільно обертається, ховається перед падінням кришки. */
const coinPeek = keyframes`
  0%, 13% { transform: translate(-50%, 60%) rotateY(0) scale(0.8); opacity: 0; }
  15% { opacity: 1; }
  25% { transform: translate(-50%, -50%) rotateY(180deg) scale(1.1); }
  31% { transform: translate(-50%, -50%) rotateY(270deg) scale(1); }
  72% { transform: translate(-50%, -50%) rotateY(720deg) scale(1); opacity: 1; }
  80% { opacity: 1; }
  84%, 100% { transform: translate(-50%, 60%) rotateY(720deg) scale(0.8); opacity: 0; }
`;

const beam = keyframes`
  0%, 12% { transform: translateX(-50%) scaleY(0); opacity: 0; }
  30% { transform: translateX(-50%) scaleY(1); opacity: 1; }
  70% { transform: translateX(-50%) scaleY(1); opacity: 0.8; }
  100% { transform: translateX(-50%) scaleY(0.6); opacity: 0; }
`;

/** Монета вилітає з коробки, обертаючись навколо вертикальної осі. */
const coinFly = keyframes`
  0% { transform: translate(-50%, -50%) scale(0.75); opacity: 0; }
  4%, 70% { opacity: 1; }
  55% {
    transform: translate(-50%, -50%) translate(calc(var(--dx) * var(--u)), calc(var(--dy) * var(--u))) rotateY(calc(var(--rot) * 0.6));
  }
  100% {
    transform: translate(-50%, -50%) translate(calc(var(--dx) * var(--u) * 1.15), calc((var(--dy) + var(--fall)) * var(--u))) rotateY(var(--rot));
    opacity: 0;
  }
`;

const squash = keyframes`
  0%, 100% { transform: scale(1, 1); }
  15% { transform: scale(1.08, 0.88); }
  35% { transform: scale(0.95, 1.06); }
  55% { transform: scale(1, 1); }
`;

const shake = keyframes`
  0%, 100% { transform: rotate(0); }
  10%, 30%, 50% { transform: rotate(-10deg); }
  20%, 40%, 60% { transform: rotate(10deg); }
  70% { transform: rotate(0) scale(1.06); }
`;

const lidFly = keyframes`
  0%, 34% { transform: translate(0, 0) rotate(0); opacity: 1; }
  55% { transform: translate(20%, -85%) rotate(70deg); opacity: 1; }
  75% { transform: translate(35%, -120%) rotate(140deg); opacity: 0; }
  88% { transform: translate(0, -40%) rotate(0); opacity: 0; }
  100% { transform: translate(0, 0) rotate(0); opacity: 1; }
`;

const flash = keyframes`
  0%, 32% { transform: scale(0.2); opacity: 0; }
  42% { transform: scale(1.6); opacity: 0.9; }
  100% { transform: scale(2.4); opacity: 0; }
`;

const lidHinge = keyframes`
  0% { transform: rotate(0); }
  20%, 75% { transform: rotate(-85deg); }
  100% { transform: rotate(0); }
`;

/** Злет частинки з подарунка: вгору по дузі, далі падає й гасне. */
const fly = keyframes`
  /* Під час затримки (fill-mode both) діє 0% — частинка прихована, інакше видно купку конфеті на подарунку до старту. */
  0% { transform: translate(-50%, -50%) translate(0, 0) rotate(0); opacity: 0; }
  4%, 55% { opacity: 1; }
  60% {
    transform: translate(-50%, -50%) translate(calc(var(--dx) * var(--u)), calc(var(--dy) * var(--u))) rotate(calc(var(--rot) * 0.6));
  }
  100% {
    transform: translate(-50%, -50%) translate(calc(var(--dx) * var(--u) * 1.15), calc((var(--dy) + var(--fall)) * var(--u))) rotate(var(--rot));
    opacity: 0;
  }
`;

const fall = keyframes`
  0% { transform: translate(0, 0) rotate(0); opacity: 0; }
  10% { opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translate(calc(var(--dx) * var(--u)), calc(var(--h) * 1.2)) rotate(var(--rot)); opacity: 0; }
`;

const shapes = {
  strip: css`
    width: ${({ theme }) => theme.size['4']};
    height: ${({ theme }) => theme.size['8']};
    border-radius: 1px;
  `,
  square: css`
    width: ${({ theme }) => theme.size['4']};
    height: ${({ theme }) => theme.size['4']};
  `,
  dot: css`
    width: ${({ theme }) => theme.size['4']};
    height: ${({ theme }) => theme.size['4']};
    border-radius: 50%;
  `,
};

const Bit = styled.span<{ $shape: Piece['shape']; $color: ConfettiColor; $mode: 'burst' | 'rain' }>`
  position: absolute;
  ${({ $shape }) => shapes[$shape]};
  background: ${({ theme, $color }) => ($color === 'white' ? theme.content.usual.accent : $color === 'freebet' ? theme.bg.marker.bet.freebet : theme.bg.marker.feedback[$color])};
  pointer-events: none;
  --u: ${({ theme }) => theme.size['4']};

  ${({ $mode }) =>
    $mode === 'rain'
      ? css`
          top: calc(${({ theme }) => theme.size['8']} * -1);
          opacity: 0;
          animation: ${fall} var(--duration) cubic-bezier(0.3, 0.1, 0.6, 1) var(--delay) both;
        `
      : css`
          left: 50%;
          top: 38%;
          opacity: 0;
          animation: ${fly} var(--duration) cubic-bezier(0.15, 0.7, 0.4, 1) var(--delay) both;
        `}
`;

/** Конфеті навколо подарунка — поза банером, може вилітати за його межі. */
function Confetti({ pieces, startAt = 0 }: { pieces: Piece[]; startAt?: number }) {
  return (
    <>
      {pieces.map((p, i) => (
        <Bit
          key={i}
          $shape={p.shape}
          $color={p.color}
          $mode="burst"
          style={
            {
              '--dx': p.dx,
              '--dy': p.dy,
              '--fall': p.fall,
              '--rot': `${p.rot}deg`,
              '--delay': `${startAt + p.delay}ms`,
              '--duration': `${p.duration}ms`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

/* ---------- Монети ---------- */

/** Монета бібліотеки (gamification/coin). */
const COIN = '/core/bonus/coin.png';

// Отвір коробки на полотні: задній кут (50%, 29%), бокові (21%, 40%) і (79.5%, 40%), передній (50%, 51%).
// Купку обрізаємо лише по передньому краю: спереду її ховає стінка коробки, ззаду монети виглядають над бортом.
const COIN_PILE = [
  [38, 31, -14], [50, 30, 10], [62, 31, 18],
  [30, 36, 12], [44, 36, -8], [57, 36, 16], [70, 36, -12],
  [37, 41, 8], [50, 41, -16], [63, 41, 10],
  [44, 45, 14], [56, 45, -10],
] as const;

const PileClip = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  clip-path: polygon(21% 40%, 50% 51%, 79.5% 40%, 79.5% 0, 21% 0);
`;

/** Монети в коробці: піднімаються, коли кришка відкривається. */
const PileRise = styled.div<{ $delay: number }>`
  position: absolute;
  inset: 0;
  animation: ${pileRise} 500ms cubic-bezier(0.2, 0.9, 0.3, 1.2) ${({ $delay }) => $delay}ms both;
`;

const PileCoin = styled.img`
  position: absolute;
  width: 22%;
  height: 22%;
  transform: translate(-50%, -50%) rotate(var(--tilt));
`;

/** Монета, що вилітає з коробки. */
const FlyCoin = styled.img`
  position: absolute;
  left: 50%;
  top: 38%;
  width: ${({ theme }) => theme.size['12']};
  height: ${({ theme }) => theme.size['12']};
  pointer-events: none;
  --u: ${({ theme }) => theme.size['4']};
  opacity: 0;
  animation: ${coinFly} var(--duration) cubic-bezier(0.15, 0.7, 0.4, 1) var(--delay) both;
`;

/* ---------- Сцени трьох варіантів ---------- */

const Glow = styled.span`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, ${({ theme }) => theme.bg.marker.feedback.warning} 80%, transparent), transparent 70%);
  opacity: 0;
  animation: ${flash} 1600ms ease-out 300ms both;
  pointer-events: none;
`;

const Beam = styled.span`
  position: absolute;
  left: 50%;
  bottom: 50%;
  width: 70%;
  height: 260%;
  transform-origin: 50% 100%;
  background: linear-gradient(to top, color-mix(in srgb, ${({ theme }) => theme.bg.marker.feedback.warning} 70%, transparent), transparent);
  filter: blur(${({ theme }) => theme.size['4']});
  opacity: 0;
  animation: ${beam} ${TOSS}ms ease-out both;
  pointer-events: none;
`;

/** Вікно монети бонусу: обрізане лише переднім краєм коробки, тож монета виринає з-за стінки. */
const BonusCoinClip = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  clip-path: polygon(-30% 40%, 21% 40%, 50% 51%, 79.5% 40%, 130% 40%, 130% -100%, -30% -100%);
  pointer-events: none;
`;

/** Монета бонусу: заготовка без символів (Higgsfield) — без суми й валюти, одна анімація на всі валюти. */
const BonusCoin = styled.span<{ $delay: number; $duration: number }>`
  position: absolute;
  left: 50%;
  top: -4%;
  width: ${({ theme }) => theme.size['24']};
  height: ${({ theme }) => theme.size['24']};
  background: url('/core/bonus/coin-blank.png') center / contain no-repeat;
  opacity: 0;
  animation: ${coinPeek} ${({ $duration }) => $duration}ms linear ${({ $delay }) => $delay}ms both;
`;

const BoxAnim = styled(Box)<{ $v: GiftState }>`
  ${({ $v }) => ($v === 'rain' ? css`animation: ${squash} 900ms ease-in-out both;` : $v === 'glow' ? css`animation: ${boxToss} ${TOSS}ms ease-in-out both;` : '')}
`;

const LidAnim = styled(Lid)<{ $v: GiftState }>`
  ${({ $v }) =>
    $v === 'burst'
      ? css`animation: ${lidFly} 2400ms ease-out both;`
      : $v === 'rain'
        ? css`
            transform-origin: 6% 50%;
            animation: ${lidHinge} 2600ms ease-in-out both;
          `
        : $v === 'glow'
          ? css`
              transform-origin: 50% 33%;
              animation: ${lidToss} ${TOSS}ms both, ${lidSpin} ${TOSS}ms both;
            `
          : ''}
`;

const Shaker = styled.div<{ $v: GiftState }>`
  position: absolute;
  inset: 0;
  ${({ $v }) => ($v === 'burst' ? css`animation: ${shake} 1400ms ease-in-out both;` : '')}
`;

// Конфеті й монети кожного варіанта; рахуємо один раз. START — коли кришка вже відкрилась, COIN_DELAY — зсув монети бонусу.
// «Сяйво»: помірно й у боки — центр над коробкою лишається вільним для монети бонусу.
const sides = (count: number, seed: number, reach: [number, number], fall: number) => [
  ...burst(count, seed, -170, -115, reach, fall),
  ...burst(count, seed + 1, -65, -10, reach, fall),
];
const coins = (count: number, seed: number, reach: [number, number], fall: number) =>
  sides(count, seed, reach, fall).map((p, i) => ({ ...p, delay: i * 70, duration: p.duration + 200 }));
const COINS: Record<GiftVariant, Piece[]> = { glow: coins(3, 61, [7, 13], 7), burst: coins(3, 71, [8, 15], 8), rain: coins(3, 81, [7, 13], 7) };
const CONFETTI: Partial<Record<GiftVariant, Piece[]>> = { glow: sides(7, 23, [6, 12], 5), burst: burst(36, 11, -180, 180, [8, 18], 6) };
const START: Record<GiftVariant, number> = { glow: 210, burst: 800, rain: 420 };
const COIN_DELAY: Record<GiftVariant, number> = { glow: 0, burst: 590, rain: 200 };
const COIN_DURATION: Record<GiftVariant, number> = { glow: TOSS, burst: 1750, rain: 1750 };
const RAIN = rain(48, 5);

/** Подарунок одного варіанта; still — закритий, без анімації (до першого запуску). */
function Gift({ variant }: { variant: GiftState }) {
  const confetti = variant === 'still' ? undefined : CONFETTI[variant];
  return (
    <>
      {variant === 'glow' && <Beam />}
      {variant === 'burst' && <Glow />}
      <Shaker $v={variant}>
        <Tilt>
          <BoxAnim src={GIFT_BOX} alt="" $v={variant} />
          {variant !== 'still' && (
            <PileClip>
              <PileRise $delay={START[variant] - 200}>
                {COIN_PILE.map(([x, y, tilt], i) => (
                  <PileCoin key={i} src={COIN} alt="" style={{ left: `${x}%`, top: `${y}%`, '--tilt': `${tilt}deg` } as CSSProperties} />
                ))}
              </PileRise>
            </PileClip>
          )}
          {variant !== 'still' && (
            <BonusCoinClip>
              <BonusCoin $delay={COIN_DELAY[variant]} $duration={COIN_DURATION[variant]} />
            </BonusCoinClip>
          )}
          <LidAnim src={GIFT_LID} alt="" $v={variant} />
        </Tilt>
      </Shaker>
      {confetti && variant !== 'still' && <Confetti pieces={confetti} startAt={START[variant]} />}
      {variant !== 'still' &&
        COINS[variant].map((p, i) => (
          <FlyCoin
            key={i}
            src={COIN}
            alt=""
            style={
              {
                '--dx': p.dx,
                '--dy': p.dy,
                '--fall': p.fall,
                '--rot': `${p.rot}deg`,
                '--delay': `${START[variant] + p.delay}ms`,
                '--duration': `${p.duration}ms`,
              } as CSSProperties
            }
          />
        ))}
    </>
  );
}

/** Дощ конфеті — шар на весь банер з тими самими кутами, частинки не виходять за його межі. */
const RainLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  pointer-events: none;
`;

const Wrap = styled.div`
  position: relative;

  @media (prefers-reduced-motion: reduce) {
    & * {
      animation: none !important;
    }
  }
`;

/**
 * Банер бонусу з анімованим подарунком. Без run анімація грає при появі банера й повторюється один раз за 5 с (екрани флоу);
 * run — номер запуску кнопкою на сторінці варіантів, новий номер перезапускає анімацію. prefers-reduced-motion вимикає все.
 */
export function AnimatedGiftBanner({
  variant = 'burst',
  run,
  ...banner
}: Omit<BonusBannerProps, 'image'> & {
  variant?: GiftVariant;
  run?: number;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<{ left: number; top: number; height: number }>();
  // Позиція графіки банера змінюється з шириною (на mobile кнопка переходить під текст) — міряємо щоразу.
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const img = el.querySelector('img');
      if (!img) return;
      const a = el.getBoundingClientRect();
      const b = img.getBoundingClientRect();
      setSpot({ left: b.left - a.left + b.width / 2, top: b.top - a.top + b.height / 2, height: a.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [auto, setAuto] = useState(0);
  const manual = run !== undefined;
  useEffect(() => {
    if (manual || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const tick = () => setAuto((r) => r + 1);
    const first = setTimeout(tick, 0);
    const again = setTimeout(tick, REPEAT);
    return () => {
      clearTimeout(first);
      clearTimeout(again);
    };
  }, [manual]);
  const current = run ?? auto;
  // До першого запуску подарунок закритий і нерухомий.
  const active = current > 0;
  return (
    <Wrap ref={wrap}>
      <BonusBanner image={BLANK} {...banner} />
      {spot && active && variant === 'rain' && (
        <RainLayer key={`rain-${current}`} style={{ '--h': `${spot.height}px` } as CSSProperties}>
          {RAIN.map((p, i) => (
            <Bit
              key={i}
              $shape={p.shape}
              $color={p.color}
              $mode="rain"
              style={
                {
                  left: `${p.x}%`,
                  '--dx': p.dx,
                  '--rot': `${p.rot}deg`,
                  '--delay': `${p.delay}ms`,
                  '--duration': `${p.duration}ms`,
                } as CSSProperties
              }
            />
          ))}
        </RainLayer>
      )}
      {spot && (
        <Stage key={`stage-${variant}-${current}`} style={{ left: spot.left, top: spot.top }} aria-hidden>
          <Gift variant={active ? variant : 'still'} />
        </Stage>
      )}
    </Wrap>
  );
}

/* ---------- Сторінка з трьома варіантами ---------- */

const Page = styled.main`
  min-height: 100vh;
  padding: ${({ theme }) => `${theme.size['40']} ${theme.size['16']}`};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Column = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['40']};
  max-width: calc(${({ theme }) => theme.size['8']} * 111);
  margin: 0 auto;
`;

const Head = styled.header`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};

  h1 {
    margin: 0;
    font: ${({ theme }) => theme.typography.headline.h1};
  }

  p {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const Card = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
`;

const CardHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['12']};

  h2 {
    margin: 0;
    font: ${({ theme }) => theme.typography.headline.h3};
  }

  p {
    margin: ${({ theme }) => theme.size['4']} 0 0;
    max-width: calc(${({ theme }) => theme.size['8']} * 70);
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const VARIANTS: { id: GiftVariant; name: string; about: string }[] = [
  {
    id: 'glow',
    name: '1 · Сяйво й сума',
    about: 'Коробка стискається, кришка злітає й крутиться в повітрі, падає назад, коробка пружинить. Поки кришка вгорі, з коробки виринає монета бонусу, у боки розлітаються кілька монет і конфеті.',
  },
  {
    id: 'burst',
    name: '2 · Струс і вибух (основний)',
    about: 'Подарунок тремтить, кришка злітає вбік, спалах і конфеті на всі боки, з коробки виринає монета бонусу, у боки — кілька монет. Найемоційніший — для моменту, коли бонус уже нараховано.',
  },
  {
    id: 'rain',
    name: '3 · Конфеті-дощ',
    about: 'Кришка відкидається на «петлі», з коробки виринає монета бонусу, у боки — кілька монет, конфеті падає згори по всьому банеру.',
  },
];

/** Крок-ідея: три варіанти анімації на однаковому банері, кожен запускається своєю кнопкою. */
export function GiftAnimationsPage({ amount }: { amount: string }) {
  const [runs, setRuns] = useState<Record<GiftVariant, number>>({ glow: 0, burst: 0, rain: 0 });
  return (
    <Page>
      <Column>
        <Head>
          <h1>Анімація подарунка на банері</h1>
          <p>
            Три варіанти відкриття коробки: у ній монети, виринає монета бонусу. Анімацію запускає кнопка «Запустити». Коробку й кришку
            згенеровано в Higgsfield окремими шарами. Із системним «зменшити рух» (prefers-reduced-motion) анімації вимкнено.
          </p>
        </Head>
        {VARIANTS.map((v) => (
          <Card key={v.id} aria-labelledby={`gift-${v.id}`}>
            <CardHead>
              <div>
                <h2 id={`gift-${v.id}`}>{v.name}</h2>
                <p>{v.about}</p>
              </div>
              <Button variant="secondary" size="md" onClick={() => setRuns((r) => ({ ...r, [v.id]: r[v.id] + 1 }))}>
                Запустити
              </Button>
            </CardHead>
            <AnimatedGiftBanner
              variant={v.id}
              run={runs[v.id]}
              title={`Get ${amount} bonus`}
              description="Confirm your contacts and make a deposit to claim it."
              stepsLabel="Bonus conditions"
              steps={[
                { label: 'Phone confirmed', done: true },
                { label: 'Email', done: false },
                { label: 'Deposit', done: false },
              ]}
              button={{ label: 'Confirm email' }}
            />
          </Card>
        ))}
      </Column>
    </Page>
  );
}
