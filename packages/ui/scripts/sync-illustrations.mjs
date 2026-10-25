import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';

// Вивантажує ілюстрації img/system-message («❖ Images») з Figma у src/illustrations/png/*.png (2×, для чітких екранів)
// і збирає src/illustrations/illustrations.generated.ts — по одній константі з data URI на ілюстрацію,
// щоб у збірку застосунку потрапляли лише використані. Потрібен FIGMA_TOKEN (як для `pnpm icons:sync`).
//
// Без токена й з `--build` лише перезбирає модуль з уже вивантажених PNG.

const FILE_KEY = '5lw0DZK6Jv4fhnss4n7j5f';
const SET_ID = '11258:323';
const SCALE = 2;

const pngDir = new URL('../src/illustrations/png/', import.meta.url);
const buildOnly = process.argv.includes('--build');

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const pascal = (s) =>
  s
    .split('-')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');

if (!buildOnly) {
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

  const set = (await api(`files/${FILE_KEY}/nodes?ids=${encodeURIComponent(SET_ID)}`)).nodes[SET_ID].document;
  // Варіанти: «name=connection error» → connection-error.
  const items = set.children.map((node) => ({ id: node.id, name: slug(node.name.split('=')[1] ?? node.name), figma: `img/system-message, ${node.name}` }));
  const { images } = await api(`images/${FILE_KEY}?ids=${encodeURIComponent(items.map((i) => i.id).join(','))}&format=png&scale=${SCALE}`);

  // Ілюстрації без макета у Figma (local у маніфесті) лишаємо — решту перевантажуємо.
  const previous = JSON.parse(await readFile(new URL('manifest.json', pngDir), 'utf8').catch(() => '{}'));
  const local = Object.fromEntries(Object.entries(previous).filter(([, meta]) => meta.local));
  await mkdir(pngDir, { recursive: true });
  for (const file of await readdir(pngDir)) {
    if (file.endsWith('.png') && !local[file.replace(/\.png$/, '')]) await rm(new URL(file, pngDir));
  }
  const manifest = { ...local };
  for (const item of items) {
    const png = Buffer.from(await (await fetch(images[item.id])).arrayBuffer());
    await writeFile(new URL(`${item.name}.png`, pngDir), png);
    manifest[item.name] = { figma: item.figma, id: item.id };
  }
  await writeFile(new URL('manifest.json', pngDir), `${JSON.stringify(manifest, null, 2)}\n`);
}

const manifest = JSON.parse(await readFile(new URL('manifest.json', pngDir), 'utf8'));
const files = (await readdir(pngDir)).filter((f) => f.endsWith('.png')).sort();
const lines = [];
let total = 0;
for (const file of files) {
  const name = file.replace(/\.png$/, '');
  const data = await readFile(new URL(file, pngDir));
  total += data.length;
  const meta = manifest[name];
  lines.push(
    meta?.local
      ? `/** ${meta.figma[0].toUpperCase()}${meta.figma.slice(1)}. ${SCALE}× від ${meta.size ?? 120}px. */`
      : `/** Figma: ${meta?.figma ?? name}${meta ? ` (${meta.id})` : ''}. ${SCALE}× від 120px. */`,
    `export const ${pascal(name)}Illustration = ${JSON.stringify(`data:image/png;base64,${data.toString('base64')}`)};`,
  );
}
await writeFile(
  new URL('../src/illustrations/illustrations.generated.ts', import.meta.url),
  `// Згенеровано scripts/sync-illustrations.mjs з Figma img/system-message, не редагувати вручну.\n\n${lines.join('\n')}\n`,
);
console.log(`illustrations: ${files.length}, ${Math.round(total / 1024)} КБ PNG`);
