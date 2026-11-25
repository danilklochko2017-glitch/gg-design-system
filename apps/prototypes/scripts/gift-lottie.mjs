// GGPROD-14123 · Lottie-файл анімації подарунка (варіант burst — «Струс і вибух») для розробки: iOS, Android і веб.
// Числа — ті самі, що в src/core/tasks/GGPROD-14123-gift.tsx: тривалості, затримки, криві cubic-bezier, конфеті й монети
// з тим самим «випадком» (seed). Запуск: node apps/prototypes/scripts/gift-lottie.mjs → public/core/bonus/gift-open.json.
// Перегляд і все для розробки — крок «Анімація подарунка · Lottie» флоу GGPROD-14123.
// Відмінності від CSS: оберт монет навколо вертикальної осі (rotateY) — стиснення по ширині (cos кута); свічення під подарунком
// (drop-shadow) у файл не входить — його дає банер.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const bonus = join(root, 'public/core/bonus');

const FPS = 60;
/** Сцена 48×48 (місце графіки банера) посередині полотна 240×240 — конфеті й монети вилітають за її межі. */
const W = 240;
const STAGE = 48;
const OFF = (W - STAGE) / 2;
/** Крок відстаней у CSS — size/4 = 4 px. */
const U = 4;

/** Кольори токенів (@gg/tokens) для конфеті й спалаху. */
const HEX = {
  brand: '#ff6633',
  warning: '#ffbb00',
  success: '#2bd06c',
  info: '#3994ff',
  freebet: '#00acc0',
  white: '#ffffff',
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/* ---------- Ті самі конфеті й монети, що в прототипі ---------- */

function random(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const COLORS = ['brand', 'warning', 'success', 'info', 'freebet', 'white'];
const SHAPES = ['strip', 'square', 'dot'];
const pick = (list, i) => list[i % list.length];

function burst(count, seed, from, to, reach, fall) {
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
const sides = (count, seed, reach, fall) => [...burst(count, seed, -170, -115, reach, fall), ...burst(count, seed + 1, -65, -10, reach, fall)];
const coins = (count, seed, reach, fall) => sides(count, seed, reach, fall).map((p, i) => ({ ...p, delay: i * 70, duration: p.duration + 200 }));

const CONFETTI = burst(36, 11, -180, 180, [8, 18], 6);
const FLY_COINS = coins(3, 71, [8, 15], 8);
/** Коли кришка вже відкрилась — старт конфеті й монет; монета бонусу — зі своєю затримкою. */
const START = 800;
const COIN_DELAY = 590;
const COIN_DURATION = 1750;

const COIN_PILE = [
  [38, 31, -14], [50, 30, 10], [62, 31, 18],
  [30, 36, 12], [44, 36, -8], [57, 36, 16], [70, 36, -12],
  [37, 41, 8], [50, 41, -16], [63, 41, 10],
  [44, 45, 14], [56, 45, -10],
];

/* ---------- Час і криві ---------- */

const f = (ms) => (ms * FPS) / 1000;
const EASE_IN_OUT = [0.42, 0, 0.58, 1];
const EASE_OUT = [0, 0, 0.58, 1];
const FLY = [0.15, 0.7, 0.4, 1];

/** Точка кривої cubic-bezier: прогрес часу x → прогрес значення y. */
function bezier([x1, y1, x2, y2]) {
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  return (x) => {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}

/**
 * Анімована властивість із ключових кадрів CSS: [відсоток, значення] за тривалістю й затримкою.
 * Крива — для кожного проміжку, як animation-timing-function у CSS.
 */
function track(stops, { duration, delay = 0, ease = EASE_IN_OUT }) {
  const dims = Array.isArray(stops[0][1]) ? stops[0][1].length : 1;
  const k = stops.map(([pct, value], i) => {
    const key = { t: f(delay + (duration * pct) / 100), s: Array.isArray(value) ? value : [value] };
    if (i < stops.length - 1) {
      key.o = { x: Array(dims).fill(ease[0]), y: Array(dims).fill(ease[1]) };
      key.i = { x: Array(dims).fill(ease[2]), y: Array(dims).fill(ease[3]) };
    }
    return key;
  });
  return { a: 1, k };
}
const fixed = (value) => ({ a: 0, k: value });

/** Значення по кадрах (для того, що Lottie не вміє напряму — оберт навколо вертикальної осі). */
function baked(from, to, fn) {
  const k = [];
  // Ключ на кожен другий кадр (30 на секунду): між ними лінійно — на око не відрізнити, а файл удвічі менший.
  for (let fr = Math.floor(from); fr <= Math.ceil(to) + 1; fr += 2) {
    const v = fn(fr);
    // Лінійно між сусідніми кадрами.
    k.push({ t: fr, s: Array.isArray(v) ? v : [v], o: { x: 0, y: 0 }, i: { x: 1, y: 1 } });
  }
  delete k[k.length - 1].o;
  delete k[k.length - 1].i;
  return { a: 1, k };
}

/** Значення CSS-ключових кадрів у момент ms (лінійно між ключами, крива — на проміжку). */
function sample(stops, ms, { duration, delay = 0, ease = EASE_IN_OUT }) {
  const pct = ((ms - delay) / duration) * 100;
  if (pct <= stops[0][0]) return stops[0][1];
  for (let i = 0; i < stops.length - 1; i++) {
    const [p0, v0] = stops[i];
    const [p1, v1] = stops[i + 1];
    if (pct <= p1) {
      const t = bezier(ease)((pct - p0) / (p1 - p0));
      return v0 + (v1 - v0) * t;
    }
  }
  return stops[stops.length - 1][1];
}

/* ---------- Шари ---------- */

let ind = 0;
const transform = ({ a = [0, 0], p = [0, 0], s = [100, 100], r = 0, o = 100 } = {}) => ({
  a: a.k ? a : fixed([...a, 0]),
  p: p.k ? p : fixed([...p, 0]),
  s: s.k ? s : fixed([...s, 100]),
  r: r.k ? r : fixed(r),
  o: o.k ? o : fixed(o),
});
const layerBase = (name, ty, ks, extra = {}) => ({ ddd: 0, ind: ++ind, ty, nm: name, sr: 1, ks, ao: 0, ip: 0, op: 9999, st: 0, bm: 0, ...extra });
const nullLayer = (name, ks, parent) => layerBase(name, 3, ks, parent ? { parent } : {});
const image = (name, refId, ks, parent) => layerBase(name, 2, ks, { refId, ...(parent ? { parent } : {}) });

/** Позиція з px сцени в координати полотна. */
const cv = (x, y) => [OFF + x, OFF + y];

const png = (file) => `data:image/png;base64,${readFileSync(join(bonus, file)).toString('base64')}`;
const assets = [
  { id: 'box', w: 192, h: 192, u: '', p: png('gift-box.png'), e: 1 },
  { id: 'lid', w: 192, h: 192, u: '', p: png('gift-lid.png'), e: 1 },
  { id: 'coin', w: 32, h: 32, u: '', p: png('coin.png'), e: 1 },
  { id: 'coin-blank', w: 128, h: 128, u: '', p: png('coin-blank.png'), e: 1 },
];

/** Маска-багатокутник у відсотках сцени (як clip-path), у координатах полотна. */
function polygonMask(points) {
  const v = points.map(([x, y]) => cv((x / 100) * STAGE, (y / 100) * STAGE));
  return [{ inv: false, mode: 'a', pt: fixed({ c: true, v, i: v.map(() => [0, 0]), o: v.map(() => [0, 0]) }), o: fixed(100), x: fixed(0), nm: 'clip' }];
}

/* Купка монет: піднімається, коли кришка відлітає; ховається за передньою стінкою коробки. */
const pileLayers = [];
{
  ind = 0;
  const rise = nullLayer('pile-rise', transform({
    p: track([[0, [0, 0.18 * STAGE, 0]], [100, [0, 0, 0]]], { duration: 500, delay: START - 200, ease: [0.2, 0.9, 0.3, 1.2] }),
  }));
  pileLayers.push(rise);
  for (const [x, y, tilt] of COIN_PILE) {
    const size = 0.22 * STAGE;
    pileLayers.push(image('pile-coin', 'coin', transform({ a: [16, 16], p: cv((x / 100) * STAGE, (y / 100) * STAGE), s: [(size / 32) * 100, (size / 32) * 100], r: tilt }), rise.ind));
  }
}

/* Монета бонусу: виринає з коробки, обертається (стиснення по ширині), ховається назад. */
const bonusCoinLayers = [];
{
  ind = 0;
  const peek = (ms) => {
    const pct = ((ms - COIN_DELAY) / COIN_DURATION) * 100;
    const lin = (stops) => {
      if (pct <= stops[0][0]) return stops[0][1];
      for (let i = 0; i < stops.length - 1; i++) {
        const [p0, v0] = stops[i];
        const [p1, v1] = stops[i + 1];
        if (pct <= p1) return v0 + ((v1 - v0) * (pct - p0)) / (p1 - p0);
      }
      return stops[stops.length - 1][1];
    };
    // translate(-50%, 60%) ↔ (-50%, -50%) від монети 24 px з top: -4%: центр по y 24.48 ↔ -1.92.
    const y = lin([[13, 24.48], [25, -1.92], [31, -1.92], [72, -1.92], [84, 24.48]]);
    const turn = lin([[13, 0], [25, 180], [31, 270], [72, 720], [84, 720]]);
    const scale = lin([[13, 0.8], [25, 1.1], [31, 1], [72, 1], [84, 0.8]]);
    const opacity = lin([[13, 0], [15, 1], [80, 1], [84, 0]]);
    return { y, sx: Math.abs(Math.cos((turn * Math.PI) / 180)) * scale, scale, opacity };
  };
  const from = f(COIN_DELAY);
  const to = f(COIN_DELAY + COIN_DURATION);
  const k = 24 / 128;
  bonusCoinLayers.push(
    image('bonus-coin', 'coin-blank', transform({
      a: [64, 64],
      p: baked(from, to, (fr) => [...cv(24, peek((fr * 1000) / FPS).y), 0]),
      s: baked(from, to, (fr) => { const v = peek((fr * 1000) / FPS); return [Math.max(v.sx, 0.02) * k * 100, v.scale * k * 100, 100]; }),
      o: baked(from, to, (fr) => peek((fr * 1000) / FPS).opacity * 100),
    })),
  );
}

/* Конфеті й монети навколо подарунка: старт у точці (50%, 38%) сцени. */
const LAUNCH = cv(STAGE / 2, 0.38 * STAGE);

function confettiLayer(p) {
  const opt = { duration: p.duration, delay: START + p.delay, ease: FLY };
  const [w, h] = p.shape === 'strip' ? [4, 8] : [4, 4];
  const shape = p.shape === 'dot'
    ? { ty: 'el', p: fixed([0, 0]), s: fixed([w, h]), nm: 'dot' }
    : { ty: 'rc', p: fixed([0, 0]), s: fixed([w, h]), r: fixed(p.shape === 'strip' ? 1 : 0), nm: p.shape };
  return layerBase('confetti', 4, transform({
    p: track([[0, [...LAUNCH, 0]], [60, [LAUNCH[0] + p.dx * U, LAUNCH[1] + p.dy * U, 0]], [100, [LAUNCH[0] + p.dx * U * 1.15, LAUNCH[1] + (p.dy + p.fall) * U, 0]]], opt),
    r: track([[0, 0], [60, p.rot * 0.6], [100, p.rot]], opt),
    o: track([[0, 0], [4, 100], [55, 100], [100, 0]], opt),
  }), {
    shapes: [{ ty: 'gr', nm: 'bit', it: [shape, { ty: 'fl', c: fixed([...rgb(HEX[p.color]), 1]), o: fixed(100), r: 1, nm: 'fill' }, { ty: 'tr', p: fixed([0, 0]), a: fixed([0, 0]), s: fixed([100, 100]), r: fixed(0), o: fixed(100) }] }],
  });
}

function flyCoinLayer(p) {
  const duration = p.duration;
  const delay = START + p.delay;
  const at = (ms) => {
    const xy = [
      sample([[0, 0], [55, p.dx * U], [100, p.dx * U * 1.15]], ms, { duration, delay, ease: FLY }),
      sample([[0, 0], [55, p.dy * U], [100, (p.dy + p.fall) * U]], ms, { duration, delay, ease: FLY }),
    ];
    const turn = sample([[0, 0], [55, p.rot * 0.6], [100, p.rot]], ms, { duration, delay, ease: FLY });
    const scale = sample([[0, 0.75], [55, 1], [100, 1]], ms, { duration, delay, ease: FLY });
    const opacity = sample([[0, 0], [4, 1], [70, 1], [100, 0]], ms, { duration, delay, ease: FLY });
    return { xy, sx: Math.abs(Math.cos((turn * Math.PI) / 180)) * scale, scale, opacity };
  };
  const from = f(delay);
  const to = f(delay + duration);
  const k = (12 / 32) * 100;
  const ms = (fr) => (fr * 1000) / FPS;
  return image('fly-coin', 'coin', transform({
    a: [16, 16],
    p: baked(from, to, (fr) => { const v = at(ms(fr)); return [LAUNCH[0] + v.xy[0], LAUNCH[1] + v.xy[1], 0]; }),
    s: baked(from, to, (fr) => { const v = at(ms(fr)); return [Math.max(v.sx, 0.02) * k, v.scale * k, 100]; }),
    o: baked(from, to, (fr) => at(ms(fr)).opacity * 100),
  }));
}

/* ---------- Основна композиція ---------- */

ind = 0;
const layers = [];
const end = Math.max(
  START + Math.max(...CONFETTI.map((p) => p.delay + p.duration)),
  START + Math.max(...FLY_COINS.map((p) => p.delay + p.duration)),
  COIN_DELAY + COIN_DURATION,
  2400,
);

// Верхні шари — першими: монети, конфеті, далі подарунок, спалах — найнижче.
for (const p of FLY_COINS) layers.push(flyCoinLayer(p));
for (const p of CONFETTI) layers.push(confettiLayer(p));

// Струс подарунка: обертання й «вдих» навколо центру сцени, 1,4 с.
const shaker = nullLayer('shake', transform({
  p: cv(24, 24),
  r: track([[0, 0], [10, -10], [20, 10], [30, -10], [40, 10], [50, -10], [60, 10], [70, 0], [100, 0]], { duration: 1400 }),
  s: track([[0, [100, 100, 100]], [60, [100, 100, 100]], [70, [106, 106, 100]], [100, [100, 100, 100]]], { duration: 1400 }),
}));
// Нахил -8°, як у графіки банера.
const tilt = nullLayer('tilt', transform({ r: -8 }), shaker.ind);
layers.push(shaker, tilt);

const lidOpt = { duration: 2400, ease: EASE_OUT };
const lidPivot = [24, 0.52 * STAGE];
const lid = image('lid', 'lid', transform({
  a: [96, 0.52 * 192],
  p: track([
    [0, [lidPivot[0] - 24, lidPivot[1] - 24, 0]],
    [34, [lidPivot[0] - 24, lidPivot[1] - 24, 0]],
    [55, [lidPivot[0] - 24 + 0.2 * STAGE, lidPivot[1] - 24 - 0.85 * STAGE, 0]],
    [75, [lidPivot[0] - 24 + 0.35 * STAGE, lidPivot[1] - 24 - 1.2 * STAGE, 0]],
    [88, [lidPivot[0] - 24, lidPivot[1] - 24 - 0.4 * STAGE, 0]],
    [100, [lidPivot[0] - 24, lidPivot[1] - 24, 0]],
  ], lidOpt),
  r: track([[0, 0], [34, 0], [55, 70], [75, 140], [88, 0], [100, 0]], lidOpt),
  o: track([[0, 100], [34, 100], [55, 100], [75, 0], [88, 0], [100, 100]], lidOpt),
  s: [25, 25],
}), tilt.ind);
layers.push(lid);

// Монета бонусу й купка — передкомпозиції з маскою: спереду їх ховає стінка коробки.
const sub = (name, refId, mask) => layerBase(name, 0, transform({ a: [W / 2, W / 2], p: [0, 0] }), { refId, w: W, h: W, parent: tilt.ind, hasMask: true, masksProperties: mask });
layers.push(sub('bonus-coin', 'bonus-coin', polygonMask([[-30, 40], [21, 40], [50, 51], [79.5, 40], [130, 40], [130, -100], [-30, -100]])));
layers.push(sub('pile', 'pile', polygonMask([[21, 40], [50, 51], [79.5, 40], [79.5, 0], [21, 0]])));

layers.push(image('box', 'box', transform({ a: [96, 192], p: [0, 24], s: [25, 25] }), tilt.ind));

// Спалах — радіальний градієнт warning 80% → прозорий на 70% радіуса, не нахиляється й не трясеться.
const flashOpt = { duration: 1600, delay: 300, ease: EASE_OUT };
const [wr, wg, wb] = rgb(HEX.warning);
layers.push(layerBase('flash', 4, transform({
  p: cv(24, 24),
  s: track([[0, [20, 20, 100]], [32, [20, 20, 100]], [42, [160, 160, 100]], [100, [240, 240, 100]]], flashOpt),
  o: track([[0, 0], [32, 0], [42, 90], [100, 0]], flashOpt),
}), {
  shapes: [{
    ty: 'gr', nm: 'glow', it: [
      { ty: 'el', p: fixed([0, 0]), s: fixed([STAGE, STAGE]), nm: 'circle' },
      { ty: 'gf', t: 2, s: fixed([0, 0]), e: fixed([STAGE / 2, 0]), h: fixed(0), a: fixed(0), o: fixed(100), r: 1, nm: 'gradient', g: { p: 2, k: fixed([0, wr, wg, wb, 1, wr, wg, wb, 0, 0.8, 0.7, 0, 1, 0]) } },
      { ty: 'tr', p: fixed([0, 0]), a: fixed([0, 0]), s: fixed([100, 100]), r: fixed(0), o: fixed(100) },
    ],
  }],
}));

const op = Math.ceil(f(end));
for (const l of [...layers, ...pileLayers, ...bonusCoinLayers]) l.op = op;

const lottie = {
  v: '5.12.2',
  nm: 'GGPROD-14123 gift open (burst)',
  fr: FPS,
  ip: 0,
  op,
  w: W,
  h: W,
  ddd: 0,
  assets: [
    ...assets,
    { id: 'pile', layers: pileLayers },
    { id: 'bonus-coin', layers: bonusCoinLayers },
  ],
  layers,
  markers: [],
};

// Три знаки після коми — точніше за піксель, а файл менший.
const json = JSON.stringify(lottie, (_, v) => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v));
writeFileSync(join(bonus, 'gift-open.json'), json);
console.log(`gift-open.json: ${op} кадрів (${(end / 1000).toFixed(2)} с), ${W}×${W}, ${(json.length / 1024).toFixed(0)} КБ`);
