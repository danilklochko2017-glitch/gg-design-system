import '@gg/tokens/css';
import { DSProvider, GlobalStyles } from '@gg/ui';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { MockProvider } from '@/mocks/MockProvider';
import { StyledComponentsRegistry } from './registry';

export const metadata: Metadata = {
  title: 'Прототипи',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uk">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap&subset=cyrillic"
          rel="stylesheet"
        />
        {/* Шрифти оточення прототипів (індекс /core): Geist — інтерфейс, Geist Mono — ключі задач; Inter — запасний для кирилиці. */}
        <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&family=Inter:wght@400;500;600&display=swap&subset=cyrillic" rel="stylesheet" />
      </head>
      <body>
        <StyledComponentsRegistry>
          <DSProvider>
            <GlobalStyles />
            <MockProvider>{children}</MockProvider>
          </DSProvider>
        </StyledComponentsRegistry>
      </body>
    </html>
  );
}
