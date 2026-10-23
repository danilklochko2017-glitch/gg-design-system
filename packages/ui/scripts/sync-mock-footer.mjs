// Завантажує з Figma логотипи для історій футера: провайдери, нагороди, платіжні системи, сертифікати.
// Це моки для Storybook (src/storybook/mock/footer), не частина пакета: у продукті логотипи приходять з CMS.
// Потрібен FIGMA_TOKEN у змінних середовища. Запуск: pnpm mock:footer
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILE = '5lw0DZK6Jv4fhnss4n7j5f';
const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'storybook', 'mock');
const outDir = join(root, 'footer');

// Вузли з footer device=desk, type=casino (19876:10488).
const groups = {
  providers: { format: 'png', ids: Array.from({ length: 15 }, (_, i) => `19718:${7131 + i}`) },
  awards: { format: 'png', ids: ['19718:4191', '19718:4195', '19718:4317', '19718:4393', '19718:4402'] },
  payments: { format: 'svg', ids: ['19718:4407', '19718:4408', '19718:4409', '19718:4410'] },
  certificates: { format: 'png', ids: ['19729:9695', '19729:9700', '20769:6161', '19729:9704', '19729:9724'] },
};
// Підписи нагород — з тих самих фреймів у Figma.
const awardLabels = ['Esports operator of the year 2024', 'Brand of the year bronze awards 2024', 'Best esports operator 2024', 'Best esports operator 2023', 'Esports operator of the year 2023'];

const token = process.env.FIGMA_TOKEN;
if (!token) {
  console.error('Немає FIGMA_TOKEN у змінних середовища.');
  process.exit(1);
}
const headers = { 'X-Figma-Token': token };

await mkdir(outDir, { recursive: true });
const files = {};
for (const [group, { format, ids }] of Object.entries(groups)) {
  const query = new URLSearchParams({ ids: ids.join(','), format, ...(format === 'png' ? { scale: '2' } : {}) });
  const res = await fetch(`https://api.figma.com/v1/images/${FILE}?${query}`, { headers });
  if (!res.ok) throw new Error(`Figma images ${group}: ${res.status}`);
  const { images } = await res.json();
  files[group] = [];
  for (const [i, id] of ids.entries()) {
    const name = `${group}-${String(i + 1).padStart(2, '0')}.${format}`;
    const body = Buffer.from(await (await fetch(images[id])).arrayBuffer());
    await writeFile(join(outDir, name), body);
    files[group].push(name);
  }
  console.log(`${group}: ${ids.length}`);
}

const list = (group) => files[group].map((name) => `  new URL('./footer/${name}', import.meta.url).href,`).join('\n');
await writeFile(
  join(root, 'footer.ts'),
  `// Згенеровано scripts/sync-mock-footer.mjs з Figma footer, не редагувати вручну.
// Моки для історій: у продукті логотипи приходять з CMS.

/** Логотипи провайдерів, 64×43. */
export const footerProviders: string[] = [
${list('providers')}
];

/** Нагороди: картинка 116×44 і підпис. */
export const footerAwards: { src: string; label: string }[] = [
${files.awards.map((name, i) => `  { src: new URL('./footer/${name}', import.meta.url).href, label: ${JSON.stringify(awardLabels[i])} },`).join('\n')}
];

/** Платіжні системи, 40×40. */
export const footerPayments: string[] = [
${list('payments')}
];

/** Сертифікати й регулятори, 40×40. */
export const footerCertificates: string[] = [
${list('certificates')}
];
`,
);
console.log('footer.ts оновлено');
