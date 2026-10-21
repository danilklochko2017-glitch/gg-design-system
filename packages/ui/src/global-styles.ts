'use client';

import { createGlobalStyle } from 'styled-components';

/** Базовые стили страницы. Подключается один раз рядом с DSProvider. */
export const GlobalStyles = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.layout.canvas};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['m-14-base']};
    -webkit-font-smoothing: antialiased;
  }
`;
