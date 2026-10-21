'use client';

import { theme } from '@gg/tokens';
import type { ReactNode } from 'react';
import { ThemeProvider } from 'styled-components';

/** Підключає тему з packages/tokens. Потрібен один раз у корені застосунку або Storybook. */
export function DSProvider({ children }: { children: ReactNode }) {
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
