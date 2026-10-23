import '@gg/tokens/css';
import type { Preview } from '@storybook/react-vite';
import { GlobalStyles } from '../src/global-styles';
import { DSProvider } from '../src/provider';
import { UsageDocsPage } from './usage-docs';

const preview: Preview = {
  // Сторінка Docs у кожного компонента: опис з Figma, «Як використовувати» з USAGE.md, Playground.
  tags: ['autodocs'],
  decorators: [
    (Story, { viewMode }) => (
      <DSProvider>
        <GlobalStyles />
        {/* На сторінці Docs історія — у рамці за висотою вмісту, а не на весь екран. */}
        <div style={{ background: 'var(--bg-surface-base)', padding: 24, minHeight: viewMode === 'docs' ? undefined : '100vh' }}>
          <Story />
        </div>
      </DSProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    docs: { page: UsageDocsPage },
    a11y: { test: 'error' },
    options: {
      // Розділи за атомарним дизайном: вступ, токени, атоми, молекули, організми, допоміжні; усередині — за алфавітом.
      // Історії всередині компонента не сортуємо: лишається порядок з файлу (Playground … Matrix).
      // Функцію Storybook серіалізує, тому вона не може посилатися на змінні поза собою.
      storySort: (a, b) => {
        const sections = ['Introduction', 'Foundations', 'Atoms', 'Molecules', 'Organisms', 'Utilities'];
        const sa = sections.indexOf(a.title.split('/')[0]);
        const sb = sections.indexOf(b.title.split('/')[0]);
        if (sa !== sb) return sa - sb;
        return a.title === b.title ? 0 : a.title.localeCompare(b.title, 'en', { sensitivity: 'base' });
      },
    },
  },
};

export default preview;
