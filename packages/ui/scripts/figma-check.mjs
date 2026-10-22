import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

// Шукає компоненти, що змінилися у Figma після останньої синхронізації з кодом.
//
//   pnpm figma:check                 — звіт по всіх компонентах зі статусом ✅ / 🟡 в INVENTORY.md
//   pnpm figma:check chips modal     — лише вказані (назва у Figma, назва компонента в коді або id вузла)
//   pnpm figma:check --json          — той самий звіт у JSON (для команди /figma-sync)
//   pnpm figma:check --update chips  — запам'ятати поточний стан Figma як синхронізований (після оновлення коду)
//
// Знімки зберігаються у figma-sync.json: для кожного вузла — властивості компонента й відбиток кожного варіанта.
// Відбиток не залежить від положення компонента на полотні, тож перенесення фрейму змін не дає.
// Потрібен FIGMA_TOKEN (як для icons:sync). Токен не зберігається в репозиторії.

const FILE_KEY = '5lw0DZK6Jv4fhnss4n7j5f';
const INVENTORY = new URL('../INVENTORY.md', import.meta.url);
const SNAPSHOT = new URL('../figma-sync.json', import.meta.url);

const args = process.argv.slice(2);
const update = args.includes('--update');
const asJson = args.includes('--json');
const filters = args.filter((a) => !a.startsWith('--')).map((a) => a.toLowerCase());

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

// --- INVENTORY.md: рядки таблиць зі статусом ✅ або 🟡 → вузли Figma і назва в коді ---

function inventoryEntries(markdown) {
  const entries = [];
  for (const line of markdown.split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 8) continue;
    const [, names, ids, , , , status] = cells;
    if (!/^[✅🟡]/u.test(status)) continue;
    const nodeIds = ids.replace(/\(.*?\)/g, '').match(/\d+:\d+/g);
    if (!nodeIds) continue;
    const code = status.match(/`([^`]+)`/)?.[1] ?? '';
    const parts = names.split(' · ');
    nodeIds.forEach((id, i) => entries.push({ id, inventory: parts[i] ?? parts[0], code }));
  }
  return entries;
}

// --- Відбиток вузла ---

// Положення на полотні й службові поля Figma не впливають на вигляд компонента.
const SKIP = new Set(['id', 'absoluteBoundingBox', 'absoluteRenderBounds', 'pluginData', 'sharedPluginData', 'exportSettings', 'scrollBehavior']);

/** Дерево без службових полів; розмір і зсув кожного шару — відносно кореня варіанта. */
function normalize(node, origin) {
  const out = {};
  for (const key of Object.keys(node).sort()) {
    if (SKIP.has(key)) continue;
    const value = node[key];
    if (key === 'children') out.children = value.map((child) => normalize(child, origin));
    else out[key] = value;
  }
  const box = node.absoluteBoundingBox;
  if (box) out.box = [box.x - origin.x, box.y - origin.y, box.width, box.height].map((n) => Math.round(n * 100) / 100);
  return out;
}

const hash = (value) => createHash('sha1').update(JSON.stringify(value)).digest('hex').slice(0, 12);

function propertyDefinitions(node) {
  const defs = node.componentPropertyDefinitions ?? {};
  return Object.fromEntries(
    Object.keys(defs)
      .sort()
      // Ключ булевих / текстових властивостей у Figma має суфікс #id — прибираємо, щоб назва читалася.
      .map((key) => [key.replace(/#[\d:]+$/, ''), { type: defs[key].type, default: defs[key].defaultValue, options: defs[key].variantOptions }]),
  );
}

/** Знімок вузла: властивості й відбиток кожного варіанта (компоненти всередині, не заходячи в екземпляри). */
function snapshot(node) {
  const variants = {};
  (function walk(n) {
    if (n.type === 'COMPONENT') {
      const box = n.absoluteBoundingBox ?? { x: 0, y: 0, width: 0, height: 0 };
      variants[n.name] = { hash: hash(normalize(n, box)), size: `${Math.round(box.width)}×${Math.round(box.height)}` };
      return;
    }
    if (n.type === 'INSTANCE') return;
    n.children?.forEach(walk);
  })(node);
  if (!Object.keys(variants).length) {
    const box = node.absoluteBoundingBox ?? { x: 0, y: 0, width: 0, height: 0 };
    variants[''] = { hash: hash(normalize(node, box)), size: `${Math.round(box.width)}×${Math.round(box.height)}` };
  }
  return { name: node.name, type: node.type, properties: propertyDefinitions(node), variants };
}

// --- Порівняння ---

function compare(before, after) {
  if (!before) return ['ще не синхронізовано'];
  const changes = [];
  if (before.name !== after.name) changes.push(`назва: «${before.name}» → «${after.name}»`);
  const props = new Set([...Object.keys(before.properties), ...Object.keys(after.properties)]);
  for (const prop of props) {
    const a = before.properties[prop];
    const b = after.properties[prop];
    if (!a) changes.push(`нова властивість ${prop} (${b.type}${b.options ? `: ${b.options.join('/')}` : ''})`);
    else if (!b) changes.push(`прибрано властивість ${prop}`);
    else if (JSON.stringify(a) !== JSON.stringify(b)) {
      const added = (b.options ?? []).filter((o) => !(a.options ?? []).includes(o));
      const removed = (a.options ?? []).filter((o) => !(b.options ?? []).includes(o));
      const parts = [added.length && `+${added.join(', +')}`, removed.length && `−${removed.join(', −')}`, a.default !== b.default && `типово ${a.default} → ${b.default}`].filter(Boolean);
      changes.push(`властивість ${prop}: ${parts.join('; ') || 'змінено'}`);
    }
  }
  const names = new Set([...Object.keys(before.variants), ...Object.keys(after.variants)]);
  for (const name of names) {
    const a = before.variants[name];
    const b = after.variants[name];
    const label = name || 'вигляд';
    if (!a) changes.push(`новий варіант ${label} (${b.size})`);
    else if (!b) changes.push(`прибрано варіант ${label}`);
    else if (a.hash !== b.hash) changes.push(`змінено ${label}${a.size !== b.size ? ` (розмір ${a.size} → ${b.size})` : ''}`);
  }
  return changes;
}

// --- Запуск ---

const matches = (entry, name) =>
  !filters.length || filters.some((f) => [entry.id, entry.inventory, entry.code, name].some((v) => v?.toLowerCase().includes(f)));

const entries = inventoryEntries(await readFile(INVENTORY, 'utf8')).filter((e) => matches(e));
if (!entries.length) {
  console.error(filters.length ? `Не знайдено в INVENTORY.md: ${filters.join(', ')}` : 'В INVENTORY.md немає компонентів зі статусом ✅ / 🟡.');
  process.exit(1);
}

let stored = {};
try {
  stored = JSON.parse(await readFile(SNAPSHOT, 'utf8'));
} catch {
  // Першого запуску ще немає знімків — усі компоненти будуть «ще не синхронізовано».
}

const file = await api(`files/${FILE_KEY}?depth=1`);
const current = {};
// Великі набори (modal, button) важать мегабайти — запитуємо невеликими порціями.
for (let i = 0; i < entries.length; i += 5) {
  const ids = entries.slice(i, i + 5).map((e) => e.id);
  const { nodes } = await api(`files/${FILE_KEY}/nodes?ids=${encodeURIComponent(ids.join(','))}`);
  for (const id of ids) current[id] = nodes[id]?.document ? snapshot(nodes[id].document) : null;
}

const report = entries.map((entry) => {
  const now = current[entry.id];
  const before = stored.nodes?.[entry.id];
  return {
    id: entry.id,
    figma: now?.name ?? entry.inventory,
    code: entry.code,
    changes: now ? compare(before, now) : ['вузол не знайдено у Figma — видалено або перенесено'],
  };
});

if (update) {
  stored = { file: FILE_KEY, nodes: { ...stored.nodes } };
  for (const entry of entries) {
    if (current[entry.id]) stored.nodes[entry.id] = { ...current[entry.id], syncedAt: new Date().toISOString().slice(0, 10), figmaVersion: file.version };
  }
  stored.nodes = Object.fromEntries(Object.entries(stored.nodes).sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true })));
  await writeFile(SNAPSHOT, `${JSON.stringify(stored, null, 2)}\n`);
  console.log(`Запам'ятали стан Figma для ${entries.length} вузлів (версія файлу ${file.version}, змінено ${file.lastModified}).`);
  process.exit(0);
}

if (asJson) {
  console.log(JSON.stringify({ figmaVersion: file.version, lastModified: file.lastModified, components: report.filter((r) => r.changes.length) }, null, 2));
  process.exit(0);
}

const changed = report.filter((r) => r.changes.length);
console.log(`Figma «${file.name}», змінено ${file.lastModified}. Перевірено вузлів: ${report.length}.`);
if (!changed.length) {
  console.log('Змін немає — код відповідає Figma на момент останньої синхронізації.');
} else {
  console.log(`\nЗмінилося: ${changed.length}\n`);
  for (const r of changed) {
    console.log(`● ${r.figma} (${r.id})${r.code ? ` → ${r.code}` : ''}`);
    for (const change of r.changes) console.log(`    ${change}`);
  }
  console.log('\nОновити код: /figma-sync у Claude Code. Після оновлення: pnpm figma:check --update <назва>.');
}
