'use client';

import { createGlobalStyle } from 'styled-components';

/** Базові стилі сторінки. Підключається один раз поруч із DSProvider. */
export const GlobalStyles = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  /*
   * Смуги прокрутки — як у ScrollArea (Figma scroll/vertical): тонкий повзунок w-active на прозорій доріжці,
   * для сторінки й усіх областей, що гортаються. Firefox і Chromium читають scrollbar-width / -color;
   * ::-webkit-scrollbar — для Safari (12 з рамкою 4 = повзунок 4, як у макеті). Компоненти, що ховають смугу, перекривають це.
   */
  * {
    scrollbar-width: thin;
    scrollbar-color: ${({ theme }) => theme.bg.action['w-active']} transparent;
  }

  ::-webkit-scrollbar {
    width: 12px;
    height: 12px;
  }

  ::-webkit-scrollbar-thumb {
    border: 4px solid transparent;
    border-radius: 6px;
    background: ${({ theme }) => theme.bg.action['w-active']} padding-box;
  }

  ::-webkit-scrollbar-track,
  ::-webkit-scrollbar-corner {
    background: transparent;
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.layout.canvas};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['m-14-base']};
    -webkit-font-smoothing: antialiased;
  }
`;
