import { readdir, readFile, writeFile } from 'node:fs/promises';

// Збирає SVG-ассети з Figma в TypeScript-модулі з data URI для <img>:
//   src/flags/svg/*.svg      → src/flags/flags.generated.ts   (❖ Logos → language-flag)
//   src/assets/<group>/*.svg|png → src/assets/assets.generated.ts (бейджі сторів, декор FAB, растрові іконки бейджів)
// PNG — лише там, де в Figma растр (наприклад gift-graphic-icon): експортуємо в 4× від розміру показу.
// Експорт варіанта з Figma іноді тягне фон рамки набору — ці шари вирізаємо.

const clean = (svg) => {
  if (/<script|on\w+=/i.test(svg)) throw new Error('SVG містить скрипт — такий файл не приймаємо');
  return svg
    .replace(/<rect width="24" height="24" fill="#EBEDF5"\/>/g, '')
    .replace(/<rect[^>]*width="415" height="215"[^>]*\/>/g, '')
    .replace(/\s+id="[^"]*"/g, '')
    .replace(/\s+style="[^"]*"/g, '')
    .replace(/>\s+</g, '><')
    .trim();
};

const toUri = (svg) => `data:image/svg+xml,${encodeURIComponent(clean(svg))}`;
const header = '// Згенеровано scripts/build-assets.mjs, не редагувати вручну.\n';

async function svgFiles(dir) {
  return (await readdir(dir)).filter((f) => f.endsWith('.svg')).sort();
}

async function assetFiles(dir) {
  return (await readdir(dir)).filter((f) => /\.(svg|png)$/.test(f)).sort();
}

const fileToUri = async (url, file) =>
  file.endsWith('.png') ? `data:image/png;base64,${(await readFile(url)).toString('base64')}` : toUri(await readFile(url, 'utf8'));

// Прапори
const flagsDir = new URL('../src/flags/svg/', import.meta.url);
const flagEntries = [];
for (const file of await svgFiles(flagsDir)) {
  flagEntries.push(`  ${JSON.stringify(file.replace(/\.svg$/, ''))}: ${JSON.stringify(toUri(await readFile(new URL(file, flagsDir), 'utf8')))},`);
}
await writeFile(
  new URL('../src/flags/flags.generated.ts', import.meta.url),
  `${header}export const flags = {\n${flagEntries.join('\n')}\n} as const;\n\nexport type FlagCountry = keyof typeof flags;\n`,
);

// Інші ассети: ключ — «група/ім'я»
const assetsDir = new URL('../src/assets/', import.meta.url);
const assetEntries = [];
for (const group of (await readdir(assetsDir, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
  const dir = new URL(`${group}/`, assetsDir);
  for (const file of await assetFiles(dir)) {
    assetEntries.push(`  ${JSON.stringify(`${group}/${file.replace(/\.(svg|png)$/, '')}`)}: ${JSON.stringify(await fileToUri(new URL(file, dir), file))},`);
  }
}
await writeFile(
  new URL('../src/assets/assets.generated.ts', import.meta.url),
  `${header}export const assets = {\n${assetEntries.join('\n')}\n} as const;\n\nexport type AssetName = keyof typeof assets;\n`,
);

console.log(`assets: ${flagEntries.length} прапорів, ${assetEntries.length} ассетів`);
