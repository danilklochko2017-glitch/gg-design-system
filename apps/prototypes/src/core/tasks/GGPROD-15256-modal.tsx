'use client';

import { ActionGroup, Icons, Modal, RadioCard, useCountdown } from '@gg/ui';
import { useEffect, useState, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { TextLink } from '../auth/parts';
import { useDesktopWidth } from '../cabinet/parts';

// Модалка Welcome bonus, яку відкриває стікі віджет GGPROD-15256. Макети — Figma GvQ08De0lVnQxF4o7bYPnp: desktop 10534:25229, mobile 10534:25399.
// Сцену (подарунок із сяйвом, скляний таймер, плашки, предмети) перенесено з живого коду 10534:25225, вікно, вибір бонусу й кнопки — з бібліотеки.
// Написи шрифтом Klapt Cyrillic — картинки з макета: самого шрифту в репозиторії немає.

type Bonus = 'casino' | 'betting';

const BONUSES: { id: Bonus; icon: ReactNode; title: string; description: string; plate: string; terms: string; href: string }[] = [
  {
    id: 'casino',
    icon: <Icons.AllSlotsIcon />,
    title: 'Up to 3000 EUR + 900 Freespins',
    description: 'Casino welcome bonus',
    plate: '7 casino welcome bonuses for your first deposits',
    terms: 'Casino bonus terms',
    href: 'https://ggbet.ua/en/casino-welcome-bonus',
  },
  {
    id: 'betting',
    icon: <Icons.BettingSportFootballIcon />,
    title: 'Up to 1000 EUR + 250 EUR Freebets',
    description: 'Betting welcome bonus',
    plate: '5 betting welcome bonuses for your first deposits',
    terms: 'Betting bonus terms',
    href: 'https://ggbet.ua/en/betting-welcome-bonus',
  },
];

const ASSETS = '/core/bonus';

// ——— Масштаб сцени ———

/** Розмір з Figma, складений з токена: n / 2 × size/2. */
const unit = (n: number) => css`calc(${({ theme }) => theme.size['2']} * ${n / 2})`;

/** Розмір усередині сцени: --u — один піксель макета з урахуванням масштабу. */
const u = (n: number) => `calc(var(--u) * ${n})`;

/** Те саме в групі подарунка (рамка 389 × 389): на mobile вона менша. */
const g = (n: number) => `calc(var(--g) * ${n})`;

/** Висота сцени до заголовка, px макета. На desktop заголовок заходить на неї на 32: низ кубика й м'яча тане під ним. */
const STAGE = { mobile: { w: 360, h: 352 }, desktop: { w: 760, h: 336 } };
const TITLE_OVERLAP = '32';

const SceneRoot = styled.div`
  container-type: inline-size;
  /* mediaHug додає 24 згори під ✕, а сцена починається від краю вікна. */
  margin-top: calc(${({ theme }) => theme.size['24']} * -1);
`;

/**
 * Mobile: сцена росте м'якше за екран — на 60% приросту ширини, як у коді макета. На низьких екранах зменшується,
 * щоб вибір бонусу й кнопки вмістилися без прокрутки: 424 і 290 — решта вікна з відступами від країв екрана.
 */
const Stage = styled.div`
  --u: clamp(${unit(0.6)}, min(${unit(0.4)} + 100cqw / 600, (100dvh - ${unit(424)}) / ${STAGE.mobile.h}), ${unit(1.25)});
  --g: calc(var(--u) * 0.8255);
  position: relative;
  isolation: isolate;
  left: calc(50% - var(--u) * ${STAGE.mobile.w / 2});
  width: ${u(STAGE.mobile.w)};
  height: ${u(STAGE.mobile.h)};

  ${({ theme }) => theme.media.md} {
    --u: clamp(${unit(0.6)}, min(100cqw / ${STAGE.desktop.w}, (100dvh - ${unit(290)}) / ${STAGE.desktop.h}), ${unit(1)});
    --g: var(--u);
    left: calc(50% - var(--u) * ${STAGE.desktop.w / 2});
    width: ${u(STAGE.desktop.w)};
    height: ${u(STAGE.desktop.h)};
  }
`;

// ——— Подарунок ———

const Gift = styled.div`
  position: absolute;
  top: ${u(-17)};
  left: ${u(19)};

  svg {
    position: absolute;
    top: ${g(34)};
    left: 0;
    width: ${g(389)};
    height: ${g(355)};
    fill: none;
    stroke: ${({ theme }) => theme.content.usual.accent};
    stroke-width: 2.6;
    opacity: 0.1;
  }

  && img {
    position: absolute;
    top: ${g(63)};
    left: ${g(71)};
    width: ${g(246)};
    height: ${g(262)};
    max-width: none;
  }

  ${({ theme }) => theme.media.md} {
    top: ${u(-34)};
    left: ${u(185)};
  }
`;

/** Сяйво — розмиті кола, а не файли: у файлів видно обрізаний край. */
const Glow = styled.span<{ $wide?: boolean; $blend: 'screen' | 'hard-light' }>`
  position: absolute;
  top: ${({ $wide }) => g($wide ? 32 : 103)};
  left: ${({ $wide }) => g($wide ? 34 : 101.5)};
  width: ${({ $wide }) => g($wide ? 322 : 186.5)};
  height: ${({ $wide }) => g($wide ? 324 : 188)};
  border-radius: 50%;
  background: ${({ $wide, theme }) => ($wide ? `color-mix(in srgb, ${theme.content.usual['brand-hover']} 23%, transparent)` : theme.content.usual['brand-hover'])};
  filter: blur(${({ $wide }) => g($wide ? 74 : 43)});
  mix-blend-mode: ${({ $blend }) => $blend};
`;

/** Кільця за подарунком: центр і радіус. */
const RINGS = [
  [194.5, 160.5, 137.5],
  [186.2, 172.5, 117.4],
  [178, 184.5, 97.3],
  [169.8, 196.6, 77.2],
  [161.5, 208.6, 57.1],
  [153.3, 220.6, 37.1],
];

// ——— Скло ———

/** Скло з макета: біла заливка 10%, розмиття й обідок, що світліший зліва згори та праворуч. */
const glass = css`
  background: color-mix(in srgb, ${({ theme }) => theme.content.usual.accent} 10%, transparent);

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: ${u(1.65)};
    border-radius: inherit;
    --edge: color-mix(in srgb, ${({ theme }) => theme.content.usual.accent} 50%, transparent);
    background: linear-gradient(110deg, var(--edge), transparent 65%), linear-gradient(110deg, transparent 50%, var(--edge));
    mask: linear-gradient(black 0 0) content-box exclude, linear-gradient(black 0 0);
    pointer-events: none;
  }
`;

// ——— Таймер ———

/** Сегменти цифри шрифту Digital Numbers з макета: згори за годинниковою стрілкою, останній — середній. */
const SEGMENTS = {
  a: 'M2.2 0H32.88L26.08 7.41H9.27Z',
  b: 'M34.94 2.95V33.63L27.52 26.97V10.02Z',
  c: 'M35.14 66.71L27.73 59.65V42.76L35.14 36.03Z',
  d: 'M2.27 69.73L9.34 62.32H26.29L32.95 69.73Z',
  e: 'M.21 36.03L7.62 43.17V59.99L.21 66.71Z',
  f: 'M0 33.63V2.95L7.41 9.61V26.63Z',
  g: 'M8.17 38.51L3.3 34.73L8.17 31.09H26.91L31.71 34.73L26.91 38.51Z',
};
const DIGITS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcfg'].map((lit) =>
  [...lit].map((s) => SEGMENTS[s as keyof typeof SEGMENTS]).join(''),
);

/** Комірка цифри й місце гліфа в ній. */
const CELL = { w: 55.3, h: 99.1, x: 10.08, y: 16.89 };

/** Цифра перегортається пружно — Smart Animate «Bouncy» з макета: stiffness 600, damping 15. */
const ROLL = 958;
const BOUNCY = (() => {
  const w0 = Math.sqrt(600);
  const z = 15 / (2 * w0);
  const wd = w0 * Math.sqrt(1 - z * z);
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = (i / 40) * (ROLL / 1000);
    return (1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t))).toFixed(3);
  });
  return `linear(${points.join(', ')})`;
})();

const Panel = styled.div`
  /* Панель 288 × 145, на mobile — 215 × 108. */
  --p: calc(var(--u) * 0.7465);
  position: absolute;
  top: ${u(109.5)};
  left: ${u(75.8)};
  width: calc(var(--p) * 288);
  height: calc(var(--p) * 145);
  border-radius: calc(var(--p) * 15.25);
  overflow: hidden;
  backdrop-filter: blur(calc(var(--p) * 13.2));
  ${glass}

  ${({ theme }) => theme.media.md} {
    --p: var(--u);
    top: ${u(138)};
    left: ${u(236)};
  }
`;

const Cell = styled.span<{ $x: number }>`
  position: absolute;
  top: calc(var(--p) * 7.2);
  left: calc(var(--p) * ${({ $x }) => $x});
  width: calc(var(--p) * ${CELL.w});
  height: calc(var(--p) * ${CELL.h});
  overflow: hidden;
`;

const Strip = styled.svg<{ $pos: number; $rows: number; $animate: boolean }>`
  display: block;
  width: 100%;
  height: ${({ $rows }) => $rows * 100}%;
  fill: ${({ theme }) => theme.content.usual.accent};
  transform: translateY(${({ $pos, $rows }) => (-$pos / $rows) * 100}%);

  @media (prefers-reduced-motion: no-preference) {
    transition: ${({ $animate }) => ($animate ? `transform ${ROLL}ms ${BOUNCY}` : 'none')};
  }
`;

const Colon = styled.svg`
  position: absolute;
  top: calc(var(--p) * 56.7);
  left: calc(var(--p) * 141.1);
  width: calc(var(--p) * 8.3);
  height: calc(var(--p) * 27.9);
  fill: ${({ theme }) => theme.content.usual.accent};
`;

const UnitLabel = styled.img<{ $x: number; $w: number }>`
  && {
    position: absolute;
    top: calc(var(--p) * 120);
    left: calc(var(--p) * ${({ $x, $w }) => $x - $w / 2});
    width: calc(var(--p) * ${({ $w }) => $w});
    height: calc(var(--p) * 9);
    max-width: none;
  }
`;

/** Стрічка max…0 і ще раз max: перехід 0 → max теж іде вниз, а потім непомітно повертається нагору. */
function Digit({ value, max, x }: { value: number; max: number; x: number }) {
  const [shown, setShown] = useState({ value, wrapped: false, animate: false });
  if (shown.value !== value) setShown({ value, wrapped: shown.value === 0 && value === max, animate: true });

  useEffect(() => {
    if (!shown.wrapped) return;
    const timer = setTimeout(() => setShown((s) => (s.wrapped ? { ...s, wrapped: false, animate: false } : s)), ROLL);
    return () => clearTimeout(timer);
  }, [shown.wrapped]);

  const rows = max + 2;
  return (
    <Cell $x={x}>
      <Strip $pos={shown.wrapped ? max + 1 : max - shown.value} $rows={rows} $animate={shown.animate} viewBox={`0 0 ${CELL.w} ${CELL.h * rows}`} preserveAspectRatio="none">
        {Array.from({ length: rows }, (_, i) => (
          <path key={i} d={DIGITS[i > max ? max : max - i]} transform={`translate(${CELL.x} ${CELL.y + CELL.h * i})`} />
        ))}
      </Strip>
    </Cell>
  );
}

function Countdown({ endsAt }: { endsAt: number }) {
  const { hours, minutes, seconds } = useCountdown(endsAt);
  const m = Math.min(99, hours * 60 + minutes);
  return (
    <Panel role="timer" aria-label={`${m} minutes ${seconds} seconds left`}>
      <Digit x={22.9} max={9} value={Math.floor(m / 10)} />
      <Digit x={78.2} max={9} value={m % 10} />
      <Colon viewBox="0 0 8.32 27.85" aria-hidden>
        <path d="M0 19.6H8.32V27.85H0ZM0 0H8.32V8.45H0Z" />
      </Colon>
      <Digit x={157} max={5} value={Math.floor(seconds / 10)} />
      <Digit x={212.3} max={9} value={seconds % 10} />
      <UnitLabel src={`${ASSETS}/welcome/minutes.svg`} alt="" $x={78.2} $w={65} />
      <UnitLabel src={`${ASSETS}/welcome/seconds.svg`} alt="" $x={211} $w={68} />
    </Panel>
  );
}

// ——— Плашки «7 casino / 5 betting welcome bonuses» ———

const Plate = styled.div<{ $bonus: Bonus }>`
  /* Плашка 180 × 103, на mobile — 144 × 82. */
  --p: calc(var(--u) * 0.8);
  position: absolute;
  top: ${u(265)};
  left: ${({ $bonus }) => u($bonus === 'casino' ? 29 : 187)};
  width: calc(var(--p) * 180);
  height: calc(var(--p) * 103);

  ${({ theme }) => theme.media.md} {
    --p: var(--u);
    top: ${u(90)};
    left: ${({ $bonus }) => u($bonus === 'casino' ? 39 : 541)};
  }
`;

const PlateGlass = styled.span`
  position: absolute;
  inset: 0 0 auto;
  height: calc(var(--p) * 81);
  border-radius: calc(var(--p) * 12) calc(var(--p) * 12) 0 0;
  backdrop-filter: blur(calc(var(--p) * 3));
  ${glass}
`;

const PlateFooter = styled.span`
  position: absolute;
  inset: auto 0 0;
  height: calc(var(--p) * 22);
  border-radius: 0 0 calc(var(--p) * 12) calc(var(--p) * 12);
  background: ${({ theme }) => theme.content.usual.brand};
`;

const PlateText = styled.img<{ $x: number; $y: number; $w: number; $h: number }>`
  && {
    position: absolute;
    top: calc(var(--p) * ${({ $y }) => $y});
    left: calc(var(--p) * ${({ $x }) => $x});
    width: calc(var(--p) * ${({ $w }) => $w});
    height: calc(var(--p) * ${({ $h }) => $h});
    max-width: none;
  }
`;

const PLATE_TEXT: Record<Bonus, { $x: number; $y: number; $w: number; $h: number }> = {
  casino: { $x: 12.3, $y: 15.7, $w: 156, $h: 50 },
  betting: { $x: 8.5, $y: 14.7, $w: 163, $h: 50 },
};

// ——— Предмети ———

interface Place {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  /** На ширшому екрані предмет відходить від таймера: у який бік, наскільки щонайбільше і скільки його за краєм макета. */
  drift?: { side: -1 | 1; max: number; out: number };
}

/** a — амплітуда, px: додатна — вгору; r — нахил, °, знак задає бік дрейфу; dur і delay — секунди. */
interface Floater {
  src: string;
  above?: boolean;
  desktop: Place & { a: number };
  mobile?: Place & { a: number };
  r: number;
  dur: number;
  delay: number;
}

/** Під desktop-плашками кубик і м'яч ширяють униз — щоб не закривати їхній текст. */
const FLOATERS: Floater[] = [
  { src: 'deposit/football.webp', desktop: { x: 485.2, y: 9.2, w: 78.3, h: 78.4, a: 10 }, r: 6, dur: 5, delay: -2.5 },
  {
    src: 'deposit/chip.webp',
    desktop: { x: 173.5, y: 40.8, w: 73.1, h: 77.7, a: 8 },
    mobile: { x: 40.9, y: 12.6, w: 54.6, h: 58, rotate: 8.3, a: 6 },
    r: -6,
    dur: 4.5,
    delay: 0,
  },
  {
    src: 'deposit/dice.webp',
    above: true,
    desktop: { x: 89, y: 211, w: 120, h: 122, a: -10 },
    mobile: { x: -11, y: 112.3, w: 97.5, h: 99.2, a: 10, drift: { side: -1, max: 10.7, out: 11 } },
    r: -3,
    dur: 5.5,
    delay: -4,
  },
  {
    src: 'deposit/basketball.webp',
    above: true,
    desktop: { x: 544, y: 186, w: 129, h: 129, a: -10 },
    mobile: { x: 272, y: 142, w: 112, h: 111, a: 10, drift: { side: 1, max: 18.8, out: 24 } },
    r: 3,
    dur: 5,
    delay: -1.5,
  },
  { src: 'welcome/whistle.webp', above: true, desktop: { x: 694, y: 79, w: 59, h: 54, a: 6 }, r: 8, dur: 4, delay: -3 },
  { src: 'welcome/clover.webp', above: true, desktop: { x: 10, y: 139, w: 45, h: 59, a: 6 }, r: -8, dur: 4.5, delay: -1 },
];

/** Вгору на --a з дрейфом --x і нахилом --r, легкий відкат і назад; --base — власний поворот предмета в макеті. */
const float = keyframes`
  0%, 100% { transform: rotate(var(--base)); }
  35% { transform: rotate(var(--base)) translate(var(--x), var(--a)) rotate(var(--r)); }
  70% { transform: rotate(var(--base)) translate(calc(var(--x) * 0.3), calc(var(--a) * 0.35)) rotate(calc(var(--r) * -0.5)); }
`;

const place = (p: (Place & { a: number }) | undefined, r: number) =>
  p
    ? css`
        display: block;
        top: ${u(p.y)};
        left: ${p.drift
          ? css`calc(${u(p.x)} + ${p.drift.side} * clamp(0px, 50cqw - ${u(STAGE.mobile.w / 2 + p.drift.out)} + ${unit(p.drift.out)}, ${u(p.drift.max)}))`
          : u(p.x)};
        width: ${u(p.w)};
        height: ${u(p.h)};
        --base: ${p.rotate ?? 0}deg;
        --a: ${u(-p.a)};
        --x: ${u(Math.sign(r) * Math.abs(p.a) * 0.4)};
        --r: ${r}deg;
        transform: rotate(var(--base));
      `
    : css`
        display: none;
      `;

const FloaterImage = styled.img<{ $item: Floater }>`
  && {
    position: absolute;
    max-width: none;
    ${({ $item }) => place($item.mobile, $item.r)}

    ${({ theme }) => theme.media.md} {
      ${({ $item }) => place($item.desktop, $item.r)}
    }

    @media (prefers-reduced-motion: no-preference) {
      animation: ${float} ${({ $item }) => $item.dur}s ease-in-out ${({ $item }) => $item.delay}s infinite;
    }
  }
`;

const floaters = (above: boolean) => FLOATERS.filter((f) => Boolean(f.above) === above).map((f) => <FloaterImage key={f.src} $item={f} src={`${ASSETS}/${f.src}`} alt="" />);

function Scene({ endsAt }: { endsAt: number }) {
  return (
    <SceneRoot>
      <Stage>
        <Gift aria-hidden>
          <Glow $wide $blend="screen" />
          <Glow $blend="screen" />
          <Glow $blend="hard-light" />
          <svg viewBox="0 0 389 355">
            {RINGS.map(([cx, cy, r]) => (
              <circle key={r} cx={cx} cy={cy} r={r} />
            ))}
          </svg>
          <img src={`${ASSETS}/deposit/gift.webp`} alt="" />
        </Gift>
        <Countdown endsAt={endsAt} />
        {floaters(false)}
        {BONUSES.map(({ id, plate }) => (
          <Plate key={id} $bonus={id} role="img" aria-label={plate}>
            <PlateGlass />
            <PlateFooter />
            <PlateText src={`${ASSETS}/welcome/plate-${id}.svg`} alt="" {...PLATE_TEXT[id]} />
            <PlateText src={`${ASSETS}/welcome/plate-footer.svg`} alt="" $x={15.5} $y={89} $w={150} $h={8} />
          </Plate>
        ))}
        {floaters(true)}
      </Stage>
    </SceneRoot>
  );
}

// ——— Вікно ———

const Window = styled(Modal)`
  /* У макеті під сценою темний фон вікна: градієнт large-image разом із сяйвом зафарбував би всю шапку. */
  div:has(> header)::before {
    display: none;
  }

  header b {
    color: ${({ theme }) => theme.content.usual.accent};
  }

  ${({ theme }) => theme.media.md} {
    header {
      margin-top: calc(${({ theme }) => theme.size[TITLE_OVERLAP]} * -1);
    }
  }
`;

const Choice = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};

  ${({ theme }) => theme.media.md} {
    grid-template-columns: 1fr 1fr;
  }
`;

/** Figma: selectable-tile — іконка, назва з описом і радіо; вибрана — з брендовою обводкою. У бібліотеці це Radio card з ширшим підписом. */
const Tile = styled(RadioCard)`
  && {
    padding: ${({ theme }) => theme.size['12']};
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual['w-sunken']};
  }

  &&:has(input:checked) {
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual.brand};
  }
`;

const TileLabel = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  small {
    display: block;
    margin-top: ${({ theme }) => theme.size['2']};
    font: ${({ theme }) => theme.typography.caption['10-base']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const Terms = styled.p`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.size['8']};
  margin: ${({ theme }) => theme.size['12']} 0 0;

  a {
    text-decoration: underline;
  }
`;

/** Модалка Welcome bonus: відлік той самий, що у віджеті. Каса — поза задачею, тому обидві кнопки закривають модалку. */
export function WelcomeModal({ open, endsAt, onClose }: { open: boolean; endsAt: number; onClose: () => void }) {
  const [bonus, setBonus] = useState<Bonus>('casino');
  const desktop = useDesktopWidth();
  return (
    <Window
      open={open}
      onClose={onClose}
      size="lg"
      media={<Scene endsAt={endsAt} />}
      mediaSize="large"
      mediaHug
      title="Activate your bonus"
      subtitle={
        <>
          Enjoy bonuses on your <b>first 7 deposits with Casino</b> or your <b>first 5 deposits with Betting.</b>
        </>
      }
      closeLabel="Close"
      backLabel="Back"
      actions={<ActionGroup align={desktop ? 'horizontal-centred' : 'vertical-centred'} primary={{ label: 'Activate & Deposit', onClick: onClose }} secondary={{ label: 'Exit without bonus', onClick: onClose }} />}
    >
      <Choice role="radiogroup" aria-label="Welcome bonus">
        {BONUSES.map(({ id, icon, title, description }) => (
          <Tile
            key={id}
            name="welcome-bonus"
            value={id}
            checked={bonus === id}
            onChange={() => setBonus(id)}
            label={
              <TileLabel>
                {icon}
                <span>
                  {title}
                  <small>{description}</small>
                </span>
              </TileLabel>
            }
          />
        ))}
      </Choice>
      <Terms>
        {BONUSES.map(({ id, terms, href }, i) => (
          <span key={id}>
            {i > 0 && <b aria-hidden>|&ensp;</b>}
            <TextLink href={href} target="_blank" rel="noreferrer">
              {terms}
            </TextLink>
          </span>
        ))}
      </Terms>
    </Window>
  );
}
