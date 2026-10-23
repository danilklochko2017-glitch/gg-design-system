import { readFile, readdir, writeFile } from 'node:fs/promises';

// Збирає src/icons/svg/**/*.svg (їх вивантажує `pnpm icons:sync`) у src/icons/icons.generated.ts:
// по одному іменованому компоненту на іконку — у збірку застосунку потрапляють лише імпортовані.
// Одноколірні іконки фарбуються через currentColor (колір задає батьківський елемент), багатоколірні лишаються як у Figma.

const svgDir = new URL('../src/icons/svg/', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('manifest.json', svgDir), 'utf8'));

const pascal = (s) =>
  s
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');

function parse(key, svg) {
  if (/<script|\son\w+=|<foreignObject/i.test(svg)) throw new Error(`${key}: SVG містить скрипт — такий файл не приймаємо`);
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24';
  let body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/>\s+</g, '><')
    .trim();
  // id всередині іконки (clipPath, градієнти) робимо унікальними, щоб різні іконки на сторінці не перебивали одна одну.
  const prefix = `gg-${key.replace(/[^a-z0-9]+/g, '-')}-`;
  body = body.replace(/\bid="([^"]+)"/g, `id="${prefix}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${prefix}$1)`).replace(/href="#([^"]+)"/g, `href="#${prefix}$1"`);
  // Кольори бувають і словами (white, black): бейдж «LIVE» — червона плашка з білими літерами, а не одноколірна іконка.
  // Маски й обрізання не рахуємо: white у <mask> — це «видима область», а не колір.
  const named = { white: '#ffffff', black: '#000000' };
  const painted = body.replace(/<(mask|clipPath|defs)\b[\s\S]*?<\/\1>/g, '');
  const colors = new Set([...painted.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8}|white|black)"/g)].map((m) => named[m[1].toLowerCase()] ?? m[1].toLowerCase()));
  const mono = colors.size === 1 && !/<image/.test(body);
  if (mono) body = body.replace(/(fill|stroke)="#[0-9a-fA-F]{3,8}"/g, '$1="currentColor"');
  return { viewBox, body, mono };
}

const files = (await readdir(svgDir, { recursive: true })).filter((f) => f.endsWith('.svg')).map((f) => f.replaceAll('\\', '/')).sort();

// Назва компонента: остання частина назви в Figma без «-icon» + варіант + Icon. Якщо збігається — додаємо групу.
const entries = files.map((file) => {
  const key = file.replace(/\.svg$/, '');
  const [base, variant = ''] = key.split('/').at(-1).split('--');
  return { key, file, short: `${pascal(base.replace(/-icon$/, ''))}${pascal(variant)}Icon` };
});
const counts = {};
for (const e of entries) counts[e.short] = (counts[e.short] ?? 0) + 1;
// Назва з цифри (наприклад 1x2) — не ідентифікатор JS, тож і їй додаємо групу.
for (const e of entries) {
  const withGroup = counts[e.short] > 1 || /^\d/.test(e.short);
  e.name = withGroup ? `${pascal(e.key.split('/').slice(0, -1).join('-'))}${e.short}` : e.short;
}

const lines = [];
for (const e of entries) {
  const { viewBox, body, mono } = parse(e.key, await readFile(new URL(e.file, svgDir), 'utf8'));
  const meta = manifest[e.key];
  lines.push(
    `/** Figma: ${meta?.figma ?? e.key}${meta ? ` (${meta.id})` : ''}${mono ? '' : '. Багатоколірна — колір не змінюється'}. */`,
    `export const ${e.name} = /*#__PURE__*/ createIcon(${JSON.stringify(e.name)}, ${JSON.stringify(e.key)}, ${JSON.stringify(viewBox)}, ${JSON.stringify(body)});`,
  );
}

await writeFile(
  new URL('../src/icons/icons.generated.ts', import.meta.url),
  `// Згенеровано scripts/build-icons.mjs з Figma «❖ System icons», не редагувати вручну.\nimport { createIcon } from './create-icon';\n\n${lines.join('\n')}\n`,
);
console.log(`icons: ${entries.length} компонентів`);
