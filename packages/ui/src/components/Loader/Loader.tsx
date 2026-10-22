'use client';

import styled, { keyframes } from 'styled-components';

export type LoaderSize = '16' | '20' | '24' | '32' | '40';

export interface LoaderProps {
  /** Розмір з токенів size. У Figma лише 24px; менші — для кнопок і полів. */
  size?: LoaderSize;
  /**
   * Текст для скрінрідера. Без нього лоадер декоративний (aria-hidden),
   * наприклад коли стан завантаження вже оголошує батьківський елемент (aria-busy).
   */
  label?: string;
  className?: string;
}

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const Root = styled.span<{ $size: LoaderSize }>`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme, $size }) => theme.size[$size]};
  height: ${({ theme, $size }) => theme.size[$size]};
  color: inherit;

  svg {
    width: 100%;
    height: 100%;
    /* Figma: frame=1…4 — та сама дуга з кроком 90°, тобто рівне обертання. */
    animation: ${spin} 0.8s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    svg {
      animation-duration: 2s;
    }
  }
`;

/**
 * Індикатор завантаження. Figma: «🧩 Components» → loader-universal (122:68) / loader-animation (13334:16644).
 * Колір — currentColor, тож лоадер бере колір тексту батька.
 */
export function Loader({ size = '24', label, className }: LoaderProps) {
  return (
    <Root
      $size={size}
      className={className}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <svg viewBox="0 0 24 24" fill="none" focusable="false">
        <path
          d="M12 2C14.245 2 16.4248 2.75546 18.1883 4.14476C19.9518 5.53406 21.1966 7.47638 21.7221 9.65904C22.2477 11.8417 22.0235 14.1377 21.0856 16.1775C20.1478 18.2172 18.5508 19.8821 16.5518 20.904C14.5528 21.9259 12.2681 22.2454 10.0655 21.8111C7.86285 21.3768 5.87044 20.2139 4.40898 18.5097C2.94752 16.8055 2.10205 14.6591 2.00866 12.416C1.91527 10.1729 2.57941 7.96359 3.89415 6.14379L5.11076 7.02275C3.99335 8.56941 3.42889 10.4471 3.50826 12.3535C3.58763 14.26 4.30621 16.0842 5.54832 17.5327C6.79042 18.9811 8.4838 19.9694 10.3558 20.3385C12.2279 20.7077 14.1697 20.4361 15.8686 19.5676C17.5676 18.6991 18.9249 17.2841 19.722 15.5505C20.5191 13.8169 20.7096 11.8655 20.2629 10.0104C19.8163 8.15533 18.7583 6.50454 17.2595 5.32376C15.7607 4.14297 13.9081 3.5009 12 3.5009V2Z"
          fill="currentColor"
        />
      </svg>
    </Root>
  );
}
