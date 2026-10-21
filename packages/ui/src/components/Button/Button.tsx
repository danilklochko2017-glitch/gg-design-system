'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import styled, { css, keyframes, type DefaultTheme } from 'styled-components';

export type ButtonSize = 'md' | 'lg' | 'xl';
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'outline' | 'outline-orange';

interface BaseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma: `size` (md-32 / lg-40 / xl-48). */
  size?: ButtonSize;
  /** Figma: `type`. В коде `variant`, потому что `type` — атрибут кнопки (button/submit). */
  variant?: ButtonVariant;
  /** Показывает спиннер и блокирует нажатие. В Figma нет — добавлено по требованиям к состояниям. */
  loading?: boolean;
}

interface LabelProps extends BaseProps {
  children: ReactNode;
  /** Figma: `👀 leading-icon` + `↳ icon`. */
  leadingIcon?: ReactNode;
  /** Figma: `👀 trailing-icon`. */
  trailingIcon?: ReactNode;
  icon?: never;
}

interface IconOnlyProps extends BaseProps {
  /** Figma: `icon-only: on`. Кнопка без текста обязана иметь aria-label. */
  icon: ReactNode;
  'aria-label': string;
  children?: never;
  leadingIcon?: never;
  trailingIcon?: never;
}

export type ButtonProps = LabelProps | IconOnlyProps;

type T = { theme: DefaultTheme };

const sizes = {
  md: {
    height: ({ theme }: T) => theme.size['32'],
    paddingInline: ({ theme }: T) => theme.size['8'],
    gap: ({ theme }: T) => theme.size['8'],
    icon: ({ theme }: T) => theme.size['20'],
    font: ({ theme }: T) => theme.typography.text['s-12-strong'],
  },
  lg: {
    height: ({ theme }: T) => theme.size['40'],
    paddingInline: ({ theme }: T) => theme.size['12'],
    gap: ({ theme }: T) => theme.size['8'],
    icon: ({ theme }: T) => theme.size['24'],
    font: ({ theme }: T) => theme.typography.text['s-12-strong'],
  },
  // 48px нет в шкале size, поэтому высота считается от токена.
  xl: {
    height: ({ theme }: T) => `calc(${theme.size['24']} * 2)`,
    paddingInline: ({ theme }: T) => theme.size['16'],
    gap: ({ theme }: T) => theme.size['12'],
    icon: ({ theme }: T) => theme.size['24'],
    font: ({ theme }: T) => theme.typography.text['m-14-strong'],
  },
} satisfies Record<ButtonSize, Record<string, (p: T) => string>>;

// Обводка через inset box-shadow: не меняет размер кнопки (в Figma stroke внутри).
const stroke = (color: (p: T) => string) => css`
  box-shadow: inset 0 0 0 1px ${color};
`;

const variants = {
  primary: css`
    background: ${({ theme }) => theme.bg.action.brand};
    color: ${({ theme }) => theme.content.usual.accent};
    &:hover:not(:disabled),
    &:active:not(:disabled) {
      background: ${({ theme }) => theme.bg.action['brand-hover']};
    }
    &:disabled {
      background: ${({ theme }) => theme.bg.action['w-disabled']};
    }
  `,
  secondary: css`
    background: ${({ theme }) => theme.bg.action['w-base']};
    color: ${({ theme }) => theme.content.usual.accent};
    &:hover:not(:disabled),
    &:active:not(:disabled) {
      background: ${({ theme }) => theme.bg.action['w-active']};
    }
    &:disabled {
      background: ${({ theme }) => theme.bg.action['w-disabled']};
    }
  `,
  tertiary: css`
    background: transparent;
    color: ${({ theme }) => theme.content.usual.accent};
    &:hover:not(:disabled),
    &:active:not(:disabled) {
      color: ${({ theme }) => theme.content.usual.brand};
    }
  `,
  outline: css`
    background: transparent;
    color: ${({ theme }) => theme.content.usual.accent};
    ${stroke(({ theme }) => theme.border.usual.accent)}
    &:hover:not(:disabled),
    &:active:not(:disabled) {
      background: ${({ theme }) => theme.bg.action['w-active']};
    }
    &:disabled {
      ${stroke(({ theme }) => theme.border.usual['w-raised-2'])}
    }
  `,
  'outline-orange': css`
    background: transparent;
    color: ${({ theme }) => theme.content.usual.brand};
    ${stroke(({ theme }) => theme.border.usual.brand)}
    &:hover:not(:disabled),
    &:active:not(:disabled) {
      background: ${({ theme }) => theme.bg.action['o-active']};
    }
    &:disabled {
      ${stroke(({ theme }) => theme.border.usual['w-raised-2'])}
    }
  `,
} satisfies Record<ButtonVariant, ReturnType<typeof css>>;

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

const Root = styled.button<{ $size: ButtonSize; $variant: ButtonVariant; $iconOnly: boolean; $loading: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  gap: ${({ $size }) => sizes[$size].gap};
  height: ${({ $size }) => sizes[$size].height};
  padding: 0 ${({ $size, $iconOnly }) => ($iconOnly ? '0' : sizes[$size].paddingInline)};
  ${({ $iconOnly, $size }) => $iconOnly && css`width: ${sizes[$size].height};`}
  border: none;
  border-radius: ${({ theme }) => theme.rounded.s};
  font: ${({ $size }) => sizes[$size].font};
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  ${({ $variant }) => variants[$variant]}

  &:disabled {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  /* В Figma нет — видимый фокус для клавиатуры (WCAG 2.4.7). */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  ${({ $loading }) =>
    $loading &&
    css`
      cursor: progress;
      & > :not([data-spinner]) {
        visibility: hidden;
      }
    `}

  [data-icon] {
    display: inline-flex;
    width: ${({ $size }) => sizes[$size].icon};
    height: ${({ $size }) => sizes[$size].icon};
    flex-shrink: 0;
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }
`;

const Spinner = styled.span`
  position: absolute;
  inset: 0;
  margin: auto;
  width: ${({ theme }) => theme.size['16']};
  height: ${({ theme }) => theme.size['16']};
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: ${spin} 0.8s linear infinite;

  @media (prefers-reduced-motion: reduce) {
    animation-duration: 2s;
  }
`;

/**
 * Кнопка. Figma: «🧩 Components» → Buttons → button/default (9575:14009).
 * Состояния default / hover / disabled — из Figma; active = hover, focus-visible и loading — добавлены в коде.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { size = 'md', variant = 'primary', loading = false, type = 'button', disabled, icon, leadingIcon, trailingIcon, children, onClick, ...rest },
  ref,
) {
  const iconOnly = icon !== undefined;
  return (
    <Root
      ref={ref}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      $size={size}
      $variant={variant}
      $iconOnly={iconOnly}
      $loading={loading}
      {...rest}
    >
      {iconOnly ? (
        <span data-icon aria-hidden>
          {icon}
        </span>
      ) : (
        <>
          {leadingIcon && (
            <span data-icon aria-hidden>
              {leadingIcon}
            </span>
          )}
          <span>{children}</span>
          {trailingIcon && (
            <span data-icon aria-hidden>
              {trailingIcon}
            </span>
          )}
        </>
      )}
      {loading && <Spinner data-spinner aria-hidden />}
    </Root>
  );
});
