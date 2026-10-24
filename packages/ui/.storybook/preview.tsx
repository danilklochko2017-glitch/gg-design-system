import '@gg/tokens/css';
import type { Preview } from '@storybook/react-vite';
import { GlobalStyles } from '../src/global-styles';
import { DSProvider } from '../src/provider';
import { docsTheme } from './docs-theme';
import { UsageDocsPage } from './usage-docs';

const preview: Preview = {
  // Сторінка Docs у кожного компонента: опис з Figma й «Як використовувати» з USAGE.md (темна, як історії).
  tags: ['autodocs'],
  decorators: [
    // Шаблони (parameters.fullBleed) — на весь екран, без відступу вітрини.
    (Story, { parameters }) => (
      <DSProvider>
        <GlobalStyles />
        <div style={{ background: 'var(--bg-surface-base)', padding: parameters.fullBleed ? 0 : 24, minHeight: '100vh' }}>
          <Story />
        </div>
      </DSProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: { page: UsageDocsPage, theme: docsTheme },
    a11y: { test: 'error' },
    options: {
      // Вступ і журнал змін, далі розділи за атомарним дизайном: токени, атоми, молекули, організми, шаблони, допоміжні; усередині — за алфавітом.
      // Історії всередині компонента не сортуємо: лишається порядок з файлу (Playground … Matrix).
      // Функцію Storybook серіалізує, тому вона не може посилатися на змінні поза собою.
      storySort: (a, b) => {
        const sections = ['Introduction', 'Changelog', 'Foundations', 'Atoms', 'Molecules', 'Organisms', 'Templates', 'Utilities'];
        const sa = sections.indexOf(a.title.split('/')[0]);
        const sb = sections.indexOf(b.title.split('/')[0]);
        if (sa !== sb) return sa - sb;
        return a.title === b.title ? 0 : a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
      },
    },
  },
};

export default preview;
