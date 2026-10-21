import '@gg/tokens/css';
import type { Preview } from '@storybook/react-vite';
import { DSProvider } from '../src/provider';

const preview: Preview = {
  decorators: [
    (Story) => (
      <DSProvider>
        <div style={{ background: 'var(--bg-surface-base)', padding: 24, minHeight: '100vh', boxSizing: 'border-box' }}>
          <Story />
        </div>
      </DSProvider>
    ),
  ],
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
  },
};

export default preview;
