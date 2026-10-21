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
    options: { storySort: { order: ['Foundations', 'Components'] } },
  },
};

export default preview;
