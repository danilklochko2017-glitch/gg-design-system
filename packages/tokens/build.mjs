import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import StyleDictionary from 'style-dictionary';
import { formattedVariables } from 'style-dictionary/utils';

// Источник — tokens/*.json (выгрузка из Figma, формат DTCG).
// responsive.mobile.json — значения по умолчанию, responsive.desktop.json перекрывает их с брейкпоинта md.
const DESKTOP_FROM = 'md';
const all = (await readdir('tokens')).filter((f) => f.endsWith('.json')).map((f) => `tokens/${f}`);
const base = all.filter((f) => !f.endsWith('responsive.desktop.json'));
const desktop = all.filter((f) => !f.endsWith('responsive.mobile.json'));

StyleDictionary.registerTransformGroup({
  name: 'gg/css',
  // Цвета не трансформируем: hex с альфой (#ffffff14) — как в Figma и короче rgba().
  transforms: ['name/kebab', 'fontFamily/css', 'typography/css/shorthand', 'shadow/css/shorthand'],
});

const isBreakpoint = (token) => token.path[0] === 'breakpoint';
const toEm = (px) => `${parseFloat(px) / 16}em`;

StyleDictionary.registerFormat({
  name: 'gg/css-root',
  format: ({ dictionary, options }) => {
    const vars = formattedVariables({ format: 'css', dictionary, outputReferences: true, usesDtcg: true, formatting: { indentation: options.indent } });
    return options.media ? `${options.media} {\n  :root {\n${vars}\n  }\n}\n` : `:root {\n${vars}\n}\n`;
  },
});

// Тема для styled-components: путь токена → ссылка на CSS-переменную.
// Брейкпоинты нельзя использовать через var() в @media, поэтому они идут значениями,
// а theme.media даёт готовые медиазапросы в em (уважают пользовательский размер шрифта).
function toThemeTree(tokens) {
  const tree = { media: {} };
  for (const token of tokens) {
    let node = tree;
    token.path.slice(0, -1).forEach((key) => {
      node = node[key] ??= {};
    });
    node[token.path.at(-1)] = isBreakpoint(token) ? token.$value : `var(--${token.name})`;
    if (isBreakpoint(token)) tree.media[token.path.at(-1)] = `@media (min-width: ${toEm(token.$value)})`;
  }
  return tree;
}

function toTypeLiteral(node, indent = '  ') {
  const lines = Object.entries(node).map(([key, value]) => {
    const type = typeof value === 'string' ? 'string' : toTypeLiteral(value, indent + '  ');
    return `${indent}readonly ${JSON.stringify(key)}: ${type};`;
  });
  return `{\n${lines.join('\n')}\n${indent.slice(2)}}`;
}

const header = '// Сгенерировано из tokens/*.json, не редактировать вручную.\n';

StyleDictionary.registerFormat({
  name: 'gg/theme-js',
  format: ({ dictionary }) => `${header}export const theme = ${JSON.stringify(toThemeTree(dictionary.allTokens), null, 2)};\n`,
});

StyleDictionary.registerFormat({
  name: 'gg/theme-dts',
  format: ({ dictionary }) =>
    `${header}export declare const theme: ${toTypeLiteral(toThemeTree(dictionary.allTokens))};\nexport type Theme = typeof theme;\n`,
});

const breakpoints = JSON.parse(await readFile('tokens/breakpoints.json', 'utf8')).breakpoint;
const desktopMedia = `@media (min-width: ${toEm(breakpoints[DESKTOP_FROM].$value)})`;

await new StyleDictionary({
  source: base,
  log: { verbosity: 'silent' },
  platforms: {
    css: {
      transformGroup: 'gg/css',
      buildPath: 'dist/',
      files: [{ destination: 'base.css', format: 'gg/css-root', options: { indent: '  ' } }],
    },
    theme: {
      transformGroup: 'gg/css',
      buildPath: 'dist/',
      files: [
        { destination: 'theme.js', format: 'gg/theme-js' },
        { destination: 'theme.d.ts', format: 'gg/theme-dts' },
      ],
    },
  },
}).buildAllPlatforms();

await new StyleDictionary({
  source: desktop,
  log: { verbosity: 'silent' },
  platforms: {
    css: {
      transformGroup: 'gg/css',
      buildPath: 'dist/',
      files: [
        {
          destination: 'desktop.css',
          format: 'gg/css-root',
          filter: (token) => token.filePath.endsWith('responsive.desktop.json'),
          options: { indent: '    ', media: desktopMedia },
        },
      ],
    },
  },
}).buildAllPlatforms();

const css = `/* Сгенерировано из tokens/*.json, не редактировать вручную. */\n${await readFile('dist/base.css', 'utf8')}\n${await readFile('dist/desktop.css', 'utf8')}`;
await writeFile('dist/tokens.css', css);
await rm('dist/base.css');
await rm('dist/desktop.css');
console.log('tokens: dist/tokens.css, dist/theme.js, dist/theme.d.ts');
