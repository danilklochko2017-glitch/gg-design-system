import StyleDictionary from 'style-dictionary';

// Вложенный объект темы: путь токена → ссылка на CSS-переменную.
// Компоненты берут значения из темы styled-components, а сами значения живут в tokens.css.
function toThemeTree(tokens) {
  const tree = {};
  for (const token of tokens) {
    let node = tree;
    token.path.slice(0, -1).forEach((key) => {
      node = node[key] ??= {};
    });
    node[token.path.at(-1)] = `var(--${token.name})`;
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

StyleDictionary.registerFormat({
  name: 'gg/theme-js',
  format: ({ dictionary }) =>
    `// Сгенерировано из tokens.json, не редактировать вручную.\nexport const theme = ${JSON.stringify(toThemeTree(dictionary.allTokens), null, 2)};\n`,
});

StyleDictionary.registerFormat({
  name: 'gg/theme-dts',
  format: ({ dictionary }) =>
    `// Сгенерировано из tokens.json, не редактировать вручную.\nexport declare const theme: ${toTypeLiteral(toThemeTree(dictionary.allTokens))};\nexport type Theme = typeof theme;\n`,
});

const sd = new StyleDictionary({
  source: ['tokens.json'],
  platforms: {
    css: {
      transformGroup: 'css',
      buildPath: 'dist/',
      files: [{ destination: 'tokens.css', format: 'css/variables' }],
    },
    theme: {
      transformGroup: 'css',
      buildPath: 'dist/',
      files: [
        { destination: 'theme.js', format: 'gg/theme-js' },
        { destination: 'theme.d.ts', format: 'gg/theme-dts' },
      ],
    },
  },
});

await sd.buildAllPlatforms();
