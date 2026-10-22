import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';

// Вивантажує всі іконки зі сторінки «❖ System icons» файлу «🧩 Components» через Figma REST API
// у src/icons/svg/<група>/<назва>.svg і src/icons/svg/manifest.json. Далі `pnpm icons` збирає з них компоненти.
//
// Потрібен персональний токен Figma (Settings → Security → Personal access tokens, доступ File content: read)
// у змінній середовища FIGMA_TOKEN. Токен не зберігається в репозиторії.
//
// Не вивантажуємо: «🚫archive» (застарілі) та icon-template (заглушка).

const FILE_KEY = '5lw0DZK6Jv4fhnss4n7j5f';
const PAGE_ID = '3:2';
// Іконки з вбудованим растром важать мегабайти — такі пропускаємо, їм місце в ассетах, а не в бібліотеці іконок.
const MAX_BYTES = 100_000;

const token = process.env.FIGMA_TOKEN;
if (!token) {
  console.error('Немає FIGMA_TOKEN. Створіть токен у Figma (Settings → Security → Personal access tokens) і задайте змінну середовища.');
  process.exit(1);
}

async function api(path) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`https://api.figma.com/v1/${path}`, { headers: { 'X-Figma-Token': token } });
    if (res.status === 429 && attempt < 5) {
      await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`);
    return res.json();
  }
}

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

// Збираємо компоненти: окремі іконки й варіанти наборів (expand-icon, direction=top → expand-icon--top).
const page = (await api(`files/${FILE_KEY}/nodes?ids=${encodeURIComponent(PAGE_ID)}`)).nodes[PAGE_ID].document;
const icons = [];
(function walk(node, set) {
  if (node.type === 'COMPONENT_SET') {
    node.children.forEach((child) => walk(child, node));
    return;
  }
  if (node.type === 'COMPONENT') {
    const figmaName = set ? set.name : node.name;
    if (!figmaName.startsWith('icon/') || figmaName.includes('archive')) return;
    const parts = figmaName.split('/').slice(1);
    const variant = set ? node.name.split(',').map((p) => slug(p.split('=')[1] ?? p)).join('-') : '';
    const group = parts.slice(0, -1).map(slug).join('/');
    let name = slug(parts.at(-1)) + (variant ? `--${variant}` : '');
    // У Figma трапляються різні іконки з однаковою назвою (наприклад, дві pre-release) — другій додаємо номер.
    for (let n = 2; icons.some((icon) => icon.group === group && icon.name === name); n++) name = `${name.replace(/-\d+$/, '')}-${n}`;
    icons.push({ id: node.id, figma: set ? `${figmaName}, ${node.name}` : figmaName, group, name });
    return;
  }
  node.children?.forEach((child) => walk(child, set));
})(page);

// SVG-рендери партіями.
const urls = {};
for (let i = 0; i < icons.length; i += 80) {
  const ids = icons.slice(i, i + 80).map((icon) => icon.id);
  Object.assign(urls, (await api(`images/${FILE_KEY}?ids=${encodeURIComponent(ids.join(','))}&format=svg&svg_outline_text=true`)).images);
}

const outDir = new URL('../src/icons/svg/', import.meta.url);
await rm(outDir, { recursive: true, force: true });
const manifest = {};
const skipped = [];
for (const icon of icons) {
  const url = urls[icon.id];
  if (!url) {
    skipped.push(`${icon.figma} — Figma не віддала рендер`);
    continue;
  }
  const svg = await (await fetch(url)).text();
  if (svg.length > MAX_BYTES) {
    skipped.push(`${icon.figma} — ${Math.round(svg.length / 1024)} КБ (растр усередині)`);
    continue;
  }
  const dir = new URL(`${icon.group}/`, outDir);
  await mkdir(dir, { recursive: true });
  await writeFile(new URL(`${icon.name}.svg`, dir), svg);
  manifest[`${icon.group}/${icon.name}`] = { figma: icon.figma, id: icon.id };
}
await writeFile(new URL('manifest.json', outDir), `${JSON.stringify(manifest, null, 2)}\n`);

const groups = (await readdir(outDir, { recursive: true })).filter((f) => f.endsWith('.svg')).length;
console.log(`icons: вивантажено ${groups} з ${icons.length}`);
if (skipped.length) console.log(`пропущено:\n  ${skipped.join('\n  ')}`);
