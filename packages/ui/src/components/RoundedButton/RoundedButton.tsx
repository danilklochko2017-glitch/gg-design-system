'use client';

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';

/** Figma: state=default / state=success — колір тексту й іконок. */
export type RoundedButtonVariant = 'default' | 'success';

interface BaseProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  variant?: RoundedButtonVariant;
  /** Figma: state=selected. Кнопка-перемикач: виставляє aria-pressed. */
  selected?: boolean;
}

interface LabelProps extends BaseProps {
  children: ReactNode;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  icon?: never;
}

interface IconOnlyProps extends BaseProps {
  /** Figma: icon-only=on. */
  icon: ReactNode;
  'aria-label': string;
  children?: never;
  leadingIcon?: never;
  trailingIcon?: never;
}

export type RoundedButtonProps = LabelProps | IconOnlyProps;

const focusRing = css`
  /* У Figma немає — видимий фокус для клавіатури. */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

const iconSlot = css`
  [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }
`;

const Root = styled.button<{ $variant: RoundedButtonVariant; $selected: boolean; $iconOnly: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  gap: ${({ theme }) => theme.size['4']};
  height: ${({ theme }) => theme.size['24']};
  padding: 0 ${({ theme }) => theme.size['8']};
  ${({ $iconOnly, theme }) => $iconOnly && css`width: ${theme.size['24']}; padding: 0;`}
  border: none;
  border-radius: ${({ theme }) => theme.rounded.l};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  white-space: nowrap;
  cursor: pointer;
  background: ${({ theme, $selected }) => ($selected ? theme.bg.action['sunken-3'] : theme.bg.action['w-base'])};
  color: ${({ theme, $selected, $variant }) =>
    $selected ? theme.content.usual.brand : $variant === 'success' ? theme.content.marker.feedback.success : theme.content.usual.accent};

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    background: ${({ theme }) => theme.bg.action['w-active']};
  }

  &:disabled {
    background: ${({ theme }) => theme.bg.action['w-disabled']};
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  ${focusRing}
  ${iconSlot}

  [data-icon] {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/**
 * Маленька заокруглена кнопка 24px: фільтри, теги, перемикачі. Figma: Buttons → button/rounded (9577:13584).
 * API як у Button: variant, disabled, іконки ліворуч/праворуч або лише іконка.
 */
export const RoundedButton = forwardRef<HTMLButtonElement, RoundedButtonProps>(function RoundedButton(
  { variant = 'default', selected, type = 'button', icon, leadingIcon, trailingIcon, children, ...rest },
  ref,
) {
  const iconOnly = icon !== undefined;
  return (
    <Root ref={ref} type={type} aria-pressed={selected} $variant={variant} $selected={Boolean(selected)} $iconOnly={iconOnly} {...rest}>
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
    </Root>
  );
});

// ——— Кругла кнопка-іконка ———

export interface RoundedIconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  icon: ReactNode;
  'aria-label': string;
  /** Figma: state=selected. Виставляє aria-pressed. */
  selected?: boolean;
}

const IconRoot = styled.button<{ $selected: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['24']};
  height: ${({ theme }) => theme.size['24']};
  padding: 0;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  background: ${({ theme }) => theme.bg.action['sunken-1']};
  color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : theme.content.usual.accent)};

  &:hover:not(:disabled),
  &:active:not(:disabled) {
    background: ${({ theme }) => theme.bg.action['sunken-2']};
  }

  &:disabled {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  ${focusRing}
  ${iconSlot}

  [data-icon] {
    width: ${({ theme }) => theme.size['12']};
    height: ${({ theme }) => theme.size['12']};
  }
`;

/** Кругла кнопка 24px з іконкою 12px: стрілки слайдерів, «ще» тощо. Figma: Buttons → button/rounded-secondary (15312:21070). */
export const RoundedIconButton = forwardRef<HTMLButtonElement, RoundedIconButtonProps>(function RoundedIconButton(
  { icon, selected, type = 'button', ...rest },
  ref,
) {
  return (
    <IconRoot ref={ref} type={type} aria-pressed={selected} $selected={Boolean(selected)} {...rest}>
      <span data-icon aria-hidden>
        {icon}
      </span>
    </IconRoot>
  );
});
