import { mkdir, rm, writeFile } from 'node:fs/promises';

// Вивантажує обкладинки ігор img/casino-game («❖ Images») з Figma у src/storybook/mock/casino-game/*.jpg (192px — карткам 112–192px цього досить і на ретині)
// і збирає src/storybook/mock/casino-games.ts — масив адрес для історій і прототипів.
//
// Це моки: у продукті обкладинки приходять з бекенду, права на арт — у провайдерів ігор, тож у пакет @gg/ui вони не потрапляють.
// Потрібен FIGMA_TOKEN (як для `pnpm icons:sync`).

const FILE_KEY = '5lw0DZK6Jv4fhnss4n7j5f';
const SET_ID = '8323:2358';
const SCALE = 1;

const token = process.env.FIGMA_TOKEN;
if (!token) {
  console.error('Немає FIGMA_TOKEN. Створіть токен у Figma (Settings → Security → Personal access tokens) і задайте змінну середовища.');
  process.exit(1);
}

const api = async (path) => {
  const res = await fetch(`https://api.figma.com/v1/${path}`, { headers: { 'X-Figma-Token': token } });
  if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`);
  return res.json();
};

const dir = new URL('../src/storybook/mock/casino-game/', import.meta.url);
const set = (await api(`files/${FILE_KEY}/nodes?ids=${encodeURIComponent(SET_ID)}`)).nodes[SET_ID].document;
// Варіанти «img=01» … «img=21», «img=placeholder»; сортуємо за номером, заглушку — окремо.
const items = set.children
  .map((node) => ({ id: node.id, name: node.name.split('=')[1] ?? node.name }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
// JPEG у 5–8 разів легший за PNG для фото-арту; заглушка — PNG, бо однотонна.
const games = items.filter((i) => i.name !== 'placeholder');
const placeholder = items.find((i) => i.name === 'placeholder');

const fetchImages = async (list, format) =>
  list.length ? (await api(`images/${FILE_KEY}?ids=${encodeURIComponent(list.map((i) => i.id).join(','))}&format=${format}&scale=${SCALE}`)).images : {};

const jpg = await fetchImages(games, 'jpg');
const png = await fetchImages(placeholder ? [placeholder] : [], 'png');

await rm(dir, { recursive: true, force: true });
await mkdir(dir, { recursive: true });
let total = 0;
for (const item of games) {
  const data = Buffer.from(await (await fetch(jpg[item.id])).arrayBuffer());
  total += data.length;
  await writeFile(new URL(`${item.name}.jpg`, dir), data);
}
if (placeholder) {
  const data = Buffer.from(await (await fetch(png[placeholder.id])).arrayBuffer());
  total += data.length;
  await writeFile(new URL('placeholder.png', dir), data);
}

const lines = [
  '// Згенеровано scripts/sync-mock-games.mjs з Figma img/casino-game, не редагувати вручну.',
  '// Моки для історій і прототипів: у продукті обкладинки приходять з бекенду.',
  '',
  '/** Обкладинки ігор, 192px. */',
  'export const casinoGames: string[] = [',
  ...games.map((i) => `  new URL('./casino-game/${i.name}.jpg', import.meta.url).href,`),
  '];',
  '',
  ...(placeholder ? ['/** Figma: img=placeholder — поки обкладинка не завантажилась. */', "export const casinoGamePlaceholder = new URL('./casino-game/placeholder.png', import.meta.url).href;", ''] : []),
];
await writeFile(new URL('../src/storybook/mock/casino-games.ts', import.meta.url), lines.join('\n'));
console.log(`casino-game: ${games.length} + placeholder, ${Math.round(total / 1024)} КБ`);
