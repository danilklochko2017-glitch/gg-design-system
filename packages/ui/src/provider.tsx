'use client';

import { theme } from '@gg/tokens';
import type { ReactNode } from 'react';
import { ThemeProvider } from 'styled-components';

/** Подключает тему из packages/tokens. Нужен один раз в корне приложения или Storybook. */
export function DSProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
