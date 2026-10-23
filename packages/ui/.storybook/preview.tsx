import '@gg/tokens/css';
import type { Preview } from '@storybook/react-vite';
import { GlobalStyles } from '../src/global-styles';
import { DSProvider } from '../src/provider';

const preview: Preview = {
  decorators: [
    (Story) => (
      <DSProvider>
        <GlobalStyles />
        <div style={{ background: 'var(--bg-surface-base)', padding: 24, minHeight: '100vh' }}>
          <Story />
        </div>
      </DSProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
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
