'use client';

import { BonusBanner, Button, CustomBadge } from '@gg/ui';
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';

// GGPROD-14123 · ідеї: анімація відкриття подарунка з конфеті на банері бонусу. П'ять варіантів у коді, без відео:
// кришка й коробка — та сама картинка bonus/gift-3d, розрізана clip-path по лінії кришки; конфеті — частинки в кольорах токенів.
// Банер — бібліотечний BonusBanner з прозорою графікою, анімований подарунок лежить поверх місця графіки (вимірюємо його позицію),
// тож конфеті може вилітати за межі банера. Якщо варіант оберуть — у бібліотеці з'явиться властивість для власної графіки банера.

/** Прозора картинка 1×1: місце графіки банера лишається, малюємо поверх нього. */
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';

export type GiftVariant = 'pop' | 'burst' | 'rain' | 'glow' | 'loop';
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
  cursor: pointer;
`;

const Tilt = styled.div`
  position: absolute;
  inset: 0;
  transform: rotate(-8deg);
  filter: drop-shadow(0 0 ${({ theme }) => theme.size['12']} color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 50%, transparent));
`;

const Part = styled.img`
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

const squash = keyframes`
  0%, 100% { transform: scale(1, 1); }
  15% { transform: scale(1.08, 0.88); }
  35% { transform: scale(0.95, 1.06); }
  55% { transform: scale(1, 1); }
`;

const lidPop = keyframes`
  0%, 15% { transform: translateY(0) rotate(0); }
  35% { transform: translateY(-42%) rotate(-16deg); }
  70% { transform: translateY(-36%) rotate(-12deg); }
  90%, 100% { transform: translateY(0) rotate(0); }
`;

const shake = keyframes`
  0%, 100% { transform: rotate(0); }
  10%, 30%, 50% { transform: rotate(-10deg); }
  20%, 40%, 60% { transform: rotate(10deg); }
  70% { transform: rotate(0) scale(1.06); }
`;

const lidFly = keyframes`
  0%, 34% { transform: translate(0, 0) rotate(0); opacity: 1; }
  55% { transform: translate(40%, -170%) rotate(70deg); opacity: 1; }
  75% { transform: translate(70%, -240%) rotate(140deg); opacity: 0; }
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
  20%, 75% { transform: rotate(-58deg); }
  100% { transform: rotate(0); }
`;

const lidHover = keyframes`
  0% { transform: translateY(0); }
  20%, 70% { transform: translateY(-36%) rotate(-5deg); }
  45% { transform: translateY(-42%) rotate(-2deg); }
  100% { transform: translateY(0); }
`;

const beam = keyframes`
  0%, 12% { transform: translateX(-50%) scaleY(0); opacity: 0; }
  30% { transform: translateX(-50%) scaleY(1); opacity: 1; }
  70% { transform: translateX(-50%) scaleY(1); opacity: 0.8; }
  100% { transform: translateX(-50%) scaleY(0.6); opacity: 0; }
`;

const floatUp = keyframes`
  0%, 20% { transform: translate(-50%, 0) scale(0.6); opacity: 0; }
  35% { transform: translate(-50%, -60%) scale(1); opacity: 1; }
  80% { transform: translate(-50%, -150%) scale(1); opacity: 1; }
  100% { transform: translate(-50%, -190%) scale(1); opacity: 0; }
`;

// Петля 4 с: спокій, підстрибує, кришка визирає — і знову спокій.
const loopHop = keyframes`
  0%, 70%, 100% { transform: translateY(0); }
  76% { transform: translateY(-18%) scale(0.98, 1.04); }
  82% { transform: translateY(0) scale(1.05, 0.95); }
  86% { transform: translateY(0) scale(1, 1); }
`;

const loopLid = keyframes`
  0%, 74%, 96%, 100% { transform: translateY(0) rotate(0); }
  80%, 90% { transform: translateY(-16%) rotate(-8deg); }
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

// Та сама траєкторія в петлі 4 с: частинки видно лише коли кришка визирає.
const flyLoop = keyframes`
  0%, 78% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
  80% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
  92% { opacity: 1; }
  100% {
    transform: translate(-50%, -50%) translate(calc(var(--dx) * var(--u)), calc((var(--dy) + var(--fall)) * var(--u))) rotate(var(--rot));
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

const Bit = styled.span<{ $shape: Piece['shape']; $color: ConfettiColor; $mode: 'burst' | 'loop' | 'rain' }>`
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
      : $mode === 'loop'
        ? css`
            left: 50%;
            top: 38%;
            opacity: 0;
            animation: ${flyLoop} 4s ease-out infinite;
          `
        : css`
            left: 50%;
            top: 38%;
            opacity: 0;
            animation: ${fly} var(--duration) cubic-bezier(0.15, 0.7, 0.4, 1) var(--delay) both;
          `}
`;

/** Конфеті навколо подарунка — поза банером, може вилітати за його межі. */
function Confetti({ pieces, mode, startAt = 0 }: { pieces: Piece[]; mode: 'burst' | 'loop'; startAt?: number }) {
  return (
    <>
      {pieces.map((p, i) => (
        <Bit
          key={i}
          $shape={p.shape}
          $color={p.color}
          $mode={mode}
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

/* ---------- Сцени п'яти варіантів ---------- */

const Glow = styled.span`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, ${({ theme }) => theme.bg.marker.feedback.warning} 80%, transparent), transparent 70%);
  opacity: 0;
  animation: ${flash} 1600ms ease-out both;
  pointer-events: none;
`;

const Beam = styled.span`
  position: absolute;
  left: 50%;
  bottom: 50%;
  width: 70%;
  height: 260%;
  transform-origin: 50% 100%;
  background: linear-gradient(
    to top,
    color-mix(in srgb, ${({ theme }) => theme.bg.marker.feedback.warning} 70%, transparent),
    transparent
  );
  filter: blur(${({ theme }) => theme.size['4']});
  opacity: 0;
  animation: ${beam} 2200ms ease-out both;
  pointer-events: none;
`;

const Amount = styled.span`
  position: absolute;
  left: 50%;
  bottom: 90%;
  z-index: 3;
  opacity: 0;
  animation: ${floatUp} 2200ms ease-out both;
  white-space: nowrap;
  pointer-events: none;
`;

const BoxAnim = styled(Box)<{ $v: GiftState }>`
  ${({ $v }) =>
    $v === 'pop'
      ? css`animation: ${squash} 1600ms ease-in-out both;`
      : $v === 'glow' || $v === 'rain'
        ? css`animation: ${squash} 900ms ease-in-out both;`
        : ''}
`;

const LidAnim = styled(Lid)<{ $v: GiftState }>`
  ${({ $v }) =>
    $v === 'pop'
      ? css`animation: ${lidPop} 1800ms cubic-bezier(0.3, 0.7, 0.4, 1) both;`
      : $v === 'burst'
        ? css`animation: ${lidFly} 2400ms ease-out both;`
        : $v === 'rain'
          ? css`
              transform-origin: 6% 50%;
              animation: ${lidHinge} 2600ms ease-in-out both;
            `
          : $v === 'glow'
            ? css`animation: ${lidHover} 2200ms ease-in-out both;`
            : $v === 'loop'
              ? css`animation: ${loopLid} 4s ease-in-out infinite;`
              : ''}
`;

const Shaker = styled.div<{ $v: GiftState }>`
  position: absolute;
  inset: 0;
  ${({ $v }) =>
    $v === 'burst'
      ? css`animation: ${shake} 1400ms ease-in-out both;`
      : $v === 'loop'
        ? css`animation: ${loopHop} 4s ease-in-out infinite;`
        : ''}
`;

// Конфеті кожного варіанта — свій сніп; рахуємо один раз.
const PIECES: Record<Exclude<GiftVariant, 'rain'>, { pieces: Piece[]; startAt: number }> = {
  pop: { pieces: burst(26, 7, -160, -20, [6, 14], 8), startAt: 280 },
  burst: { pieces: burst(36, 11, -180, 180, [8, 18], 6), startAt: 560 },
  glow: { pieces: burst(12, 23, -120, -60, [8, 16], 4), startAt: 450 },
  loop: { pieces: burst(10, 31, -150, -30, [4, 9], 4), startAt: 0 },
};
const RAIN = rain(48, 5);

/** Подарунок одного варіанта; still — закритий, без анімації (до першого наведення). */
function Gift({ variant, amount }: { variant: GiftState; amount: string }) {
  const conf = variant === 'rain' || variant === 'still' ? undefined : PIECES[variant];
  return (
    <>
      {variant === 'glow' && <Beam />}
      {variant === 'burst' && <Glow />}
      <Shaker $v={variant}>
        <Tilt>
          <BoxAnim src={GIFT_BOX} alt="" $v={variant} />
          <LidAnim src={GIFT_LID} alt="" $v={variant} />
        </Tilt>
      </Shaker>
      {conf && <Confetti pieces={conf.pieces} mode={variant === 'loop' ? 'loop' : 'burst'} startAt={conf.startAt} />}
      {variant === 'glow' && (
        <Amount>
          <CustomBadge variant="bonus">+{amount}</CustomBadge>
        </Amount>
      )}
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
 * Банер бонусу з анімованим подарунком. Анімація — при наведенні на будь-яку частину банера (і на кнопку), фокусі з клавіатури,
 * кліку по подарунку й «Повторити» (replay); loop — нескінченна спокійна петля. prefers-reduced-motion вимикає все.
 */
export function AnimatedGiftBanner({
  variant,
  amount,
  run,
  onReplay,
  title,
  description,
  steps,
  button,
}: {
  variant: GiftVariant;
  amount: string;
  run: number;
  onReplay: () => void;
  title: ReactNode;
  description: ReactNode;
  steps: { label: string; done: boolean }[];
  button: { label: string };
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
  const replay = useCallback(() => variant !== 'loop' && onReplay(), [variant, onReplay]);
  // До першого наведення подарунок закритий і нерухомий; петля грає завжди.
  const active = variant === 'loop' || run > 0;
  return (
    // Наведення на будь-яку частину банера (і на кнопку) чи фокус з клавіатури, що прийшов ззовні, — програти ще раз.
    <Wrap
      ref={wrap}
      onMouseEnter={replay}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) replay();
      }}
    >
      <BonusBanner image={BLANK} title={title} description={description} steps={steps} stepsLabel="Bonus conditions" button={button} />
      {spot && active && variant === 'rain' && (
        <RainLayer key={`rain-${run}`} style={{ '--h': `${spot.height}px` } as CSSProperties}>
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
        <Stage key={`stage-${variant}-${run}`} style={{ left: spot.left, top: spot.top }} onClick={replay} aria-hidden>
          <Gift variant={active ? variant : 'still'} amount={amount} />
        </Stage>
      )}
    </Wrap>
  );
}

/* ---------- Сторінка з п'ятьма варіантами ---------- */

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
    id: 'pop',
    name: '1 · Відкриття з феєрверком',
    about: 'Коробка стискається, кришка підскакує й нахиляється, угору вилітає віяло конфеті, кришка повертається. Класичний варіант — коротко (1,8 с) і зрозуміло.',
  },
  {
    id: 'burst',
    name: '2 · Струс і вибух',
    about: 'Подарунок тремтить (очікування), кришка злітає вбік, спалах і конфеті на всі боки. Найемоційніший — для моменту, коли бонус уже нараховано.',
  },
  {
    id: 'rain',
    name: '3 · Конфеті-дощ',
    about: 'Кришка відкидається на «петлі», конфеті падає згори по всьому банеру й не виходить за його межі. Святково, але не заважає сусіднім блокам.',
  },
  {
    id: 'glow',
    name: '4 · Сяйво й сума',
    about: 'Кришка піднімається, з коробки б’є тепле світло, вилітає сума бонусу «+5.00 EUR» і трохи конфеті. Акцент на винагороді, а не на святі.',
  },
  {
    id: 'loop',
    name: '5 · Спокійна петля',
    about: 'Раз на 4 с подарунок підстрибує, кришка визирає й випускає кілька конфеті. Для банера, що висить постійно: привертає увагу, але не набридає.',
  },
];

/** Крок-ідея: п'ять варіантів анімації на однаковому банері. Подарунок перезапускає анімацію наведенням чи кліком, кожен банер — «Повторити». */
export function GiftAnimationsPage({ amount }: { amount: string }) {
  const [runs, setRuns] = useState<Record<GiftVariant, number>>({ pop: 0, burst: 0, rain: 0, glow: 0, loop: 0 });
  const replay = (id: GiftVariant) => setRuns((r) => ({ ...r, [id]: r[id] + 1 }));
  return (
    <Page>
      <Column>
        <Head>
          <h1>Анімація подарунка на банері</h1>
          <p>
            П’ять варіантів відкриття коробки з конфеті. Наведіть курсор на будь-яку частину банера (і на кнопку) — подарунок
            відкривається; ще раз — знову наведіть чи натисніть «Повторити». Коробку й кришку згенеровано в Higgsfield окремими шарами.
            Із системним «зменшити рух» (prefers-reduced-motion) анімації вимкнено.
          </p>
        </Head>
        {VARIANTS.map((v) => (
          <Card key={v.id} aria-labelledby={`gift-${v.id}`}>
            <CardHead>
              <div>
                <h2 id={`gift-${v.id}`}>{v.name}</h2>
                <p>{v.about}</p>
              </div>
              {v.id !== 'loop' && (
                <Button variant="secondary" size="md" onClick={() => replay(v.id)}>
                  Повторити
                </Button>
              )}
            </CardHead>
            <AnimatedGiftBanner
              variant={v.id}
              amount={amount}
              run={runs[v.id]}
              onReplay={() => replay(v.id)}
              title={`Get ${amount} bonus`}
              description="Confirm your contacts and make a deposit to claim it."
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
