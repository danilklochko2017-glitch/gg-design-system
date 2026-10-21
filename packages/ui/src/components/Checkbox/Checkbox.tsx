'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';

// Figma: selection-controls/checkbox selected=on — заливка кольору стану (r3) і біла галочка поверх.
const CHECK_PATH = 'M7.07812 9.00977L5.6084 7.64355L4 9.1377L7.07812 12L13 6.49512L11.3916 5L7.07812 9.00977Z';

function CheckedIcon() {
  return (
    <svg viewBox="0 0 16 16">
      <rect width="16" height="16" rx="3" data-fill />
      <path d={CHECK_PATH} data-tick />
    </svg>
  );
}

export type CheckboxBoxState = 'default' | 'hover' | 'disabled';

const mark = css<{ $size: 'sm' | 'md' }>`
  display: inline-flex;
  flex-shrink: 0;
  /* Figma: 16px; у рядках списку екземпляр зменшено до 14px. */
  width: ${({ $size, theme }) => ($size === 'sm' ? theme.size['14'] : theme.size['16'])};
  height: ${({ $size, theme }) => ($size === 'sm' ? theme.size['14'] : theme.size['16'])};
  border-radius: ${({ theme }) => theme.rounded.s};

  svg {
    width: 100%;
    height: 100%;
  }

  [data-fill] {
    fill: currentColor;
  }

  [data-tick] {
    fill: ${({ theme }) => theme.content.usual.accent};
  }
`;

// Figma: обводка 1.5px усередину.
const unchecked = css`
  box-shadow: inset 0 0 0 1.5px currentColor;
  svg {
    display: none;
  }
`;

const ListMark = styled.span<{ $size: 'sm' | 'md'; $checked: boolean; $state: CheckboxBoxState }>`
  ${mark}
  color: ${({ theme, $checked, $state }) =>
    $state === 'disabled'
      ? theme.content.usual.disabled
      : $state === 'hover'
        ? theme.content.usual['brand-hover']
        : $checked
          ? theme.content.usual.brand
          : theme.content.usual.accent};
  ${({ $checked }) => !$checked && unchecked}
`;

/** Лише вигляд чекбокса — для рядків списків, де вибір оголошує сам рядок (aria-selected). */
export function CheckboxBox({ checked, state = 'default', size = 'md' }: { checked: boolean; state?: CheckboxBoxState; size?: 'sm' | 'md' }) {
  return (
    <ListMark $checked={checked} $state={state} $size={size} aria-hidden>
      <CheckedIcon />
    </ListMark>
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'title'> {
  /** Figma (checkbox-widget): title. Без підпису обов'язковий aria-label. */
  label?: ReactNode;
  /** Figma (checkbox-widget): `👀 description` — другий рядок під підписом. */
  description?: ReactNode;
  /** Figma: state=error — червона обводка, опис червоний. */
  error?: boolean;
}

const Mark = styled.span<{ $size: 'sm' | 'md' }>`
  ${mark}
`;

const Texts = styled.span`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  /* Figma: box-text pad 1 — вирівнює перший рядок по центру квадрата 16px. */
  padding: calc(${({ theme }) => theme.size['2']} / 2) 0;
  min-width: 0;
`;

const Title = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Description = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

const Root = styled.label<{ $disabled: boolean; $error: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['8']};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};

  /* Справжній input лишається в DOM для клавіатури, скринрідера і форм — візуально прихований. */
  input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    opacity: 0;
  }

  ${Mark} {
    color: ${({ theme, $error }) => ($error ? theme.content.marker.feedback.error : theme.content.usual.accent)};
    ${unchecked}
  }

  input:checked + ${Mark} {
    color: ${({ theme, $error }) => ($error ? theme.content.marker.feedback.error : theme.content.usual.brand)};
    box-shadow: none;
    svg {
      display: block;
    }
  }

  &:hover input:not(:disabled) + ${Mark} {
    color: ${({ theme }) => theme.content.usual['brand-hover']};
  }

  input:disabled + ${Mark} {
    color: ${({ theme }) => theme.content.usual.disabled};
  }

  /* У Figma немає — видимий фокус для клавіатури. */
  input:focus-visible + ${Mark} {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  ${({ $error, theme }) =>
    $error &&
    css`
      ${Description} {
        color: ${theme.content.marker.feedback.error};
      }
    `}

  ${({ $disabled, theme }) =>
    $disabled &&
    css`
      ${Title}, ${Description} {
        color: ${theme.content.usual.disabled};
      }
    `}
`;

/**
 * Чекбокс. Figma: Selection Controls → selection-controls/checkbox (9023:555) і checkbox-widget (9934:2595) — з підписом і описом.
 * Стани default / hover / disable / error × selected on/off — з Figma; focus-visible додано в коді.
 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, error = false, disabled = false, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const baseId = id ?? autoId;
  // Назва — лише заголовок, опис — окремо: інакше скринрідер читає обидва рядки як назву.
  const titleId = label ? `${baseId}-title` : undefined;
  const descriptionId = description ? `${baseId}-description` : undefined;
  return (
    <Root $disabled={disabled} $error={error} className={className}>
      <input
        ref={ref}
        id={id}
        type="checkbox"
        disabled={disabled}
        aria-invalid={error || undefined}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        {...rest}
      />
      <Mark $size="md" aria-hidden>
        <CheckedIcon />
      </Mark>
      {(label || description) && (
        <Texts>
          {label && <Title id={titleId}>{label}</Title>}
          {description && <Description id={descriptionId}>{description}</Description>}
        </Texts>
      )}
    </Root>
  );
});
