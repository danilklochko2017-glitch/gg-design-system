import '@gg/tokens/css';
import { DSProvider } from '@gg/ui';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { MockProvider } from '@/mocks/MockProvider';
import { StyledComponentsRegistry } from './registry';

export const metadata: Metadata = {
  title: 'Прототипы',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk">
      <body style={{ margin: 0, background: 'var(--bg-surface-base)' }}>
        <StyledComponentsRegistry>
          <DSProvider>
            <MockProvider>{children}</MockProvider>
          </DSProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
