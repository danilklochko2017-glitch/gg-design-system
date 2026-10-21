'use client';

import {
  forwardRef,
  useCallback,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import styled, { css } from 'styled-components';
import { CheckMarkIcon, CloseIcon } from '../../icons';
import { Button } from '../Button/Button';

export type InputStatus = 'error' | 'warning' | 'success';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Figma: `👀 label`. */
  label?: ReactNode;
  /** Figma: `👀 help-text`. Подсказка под полем. Скрывается, пока показан message. */
  helpText?: ReactNode;
  /** Figma: state error / warning / success. Ошибка также ставит aria-invalid. */
  status?: InputStatus;
  /** Figma: `👀 feedback-message`. Текст к status; показывается вместо helpText. */
  message?: ReactNode;
  /** Кнопка очистки у заполненного поля (в Figma видна во всех filled-состояниях). */
  clearable?: boolean;
  /** Подпись кнопки очистки для скринридера. */
  clearLabel?: string;
  onClear?: () => void;
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
  width: 100%;
`;

const Label = styled.label<{ $disabled: boolean }>`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.accent)};
`;

// В Figma у success обычная обводка w-base (8%) — почти не видна. По решению дизайна обводка зелёная, как у error/warning.
const statusStroke = {
  error: css`${({ theme }) => theme.border.marker.feedback.error}`,
  warning: css`${({ theme }) => theme.border.marker.feedback.warning}`,
  success: css`${({ theme }) => theme.border.marker.feedback.success}`,
};

const Field = styled.div<{ $status?: InputStatus; $disabled: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['40']};
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['4']} ${theme.size['4']} ${theme.size['12']}`};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.action['w-base']};
  /* Обводка 1px внутрь, как в Figma, через inset box-shadow — без сдвига размеров. */
  --stroke: ${({ theme }) => theme.border.usual['w-base']};
  box-shadow: inset 0 0 0 1px var(--stroke);
  cursor: text;

  &:hover {
    --stroke: ${({ theme }) => theme.border.usual['w-raised-2']};
  }

  &:focus-within {
    background: ${({ theme }) => theme.bg.action['w-active']};
    --stroke: ${({ theme }) => theme.border.usual.accent};
  }

  ${({ $status }) =>
    $status &&
    css`
      &,
      &:hover,
      &:focus-within {
        --stroke: ${statusStroke[$status]};
      }
    `}

  ${({ $disabled }) =>
    $disabled &&
    css`
      &,
      &:hover {
        background: ${({ theme }) => theme.bg.action['w-disabled']};
        box-shadow: none;
        cursor: not-allowed;
      }
    `}
`;

const Control = styled.input`
  flex: 1;
  min-width: 0;
  padding: 0 ${({ theme }) => theme.size['4']} 0 0;
  border: none;
  background: transparent;
  outline: none;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.accent};
  caret-color: ${({ theme }) => theme.content.usual.accent};

  &::placeholder {
    color: ${({ theme }) => theme.content.usual.regular};
    opacity: 1;
  }

  &:disabled {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }
`;

const Trailing = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.size['4']};
  flex-shrink: 0;
`;

const SuccessIcon = styled(CheckMarkIcon)`
  width: ${({ theme }) => theme.size['20']};
  height: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.marker.feedback.success};
`;

const messageColor = {
  error: css`${({ theme }) => theme.content.marker.feedback.error}`,
  warning: css`${({ theme }) => theme.content.marker.feedback.warning}`,
  success: css`${({ theme }) => theme.content.marker.feedback.success}`,
};

const Caption = styled.p<{ $status?: InputStatus }>`
  margin: 0;
  font: ${({ theme }) => theme.typography.caption['10-base']};
  color: ${({ theme, $status }) => ($status ? messageColor[$status] : theme.content.usual.regular)};
`;

/**
 * Текстовое поле. Figma: «🧩 Components» → Inputs → inputs/text (10103:835).
 * Состояния default / hover / focus / filled / disabled / error / warning / success — из Figma.
 * Остальные поля (password, search, phone…) строятся на нём.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, helpText, status, message, clearable = true, clearLabel = 'Очистити', onClear, id, disabled = false, onChange, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const messageId = `${inputId}-message`;
  const helpId = `${inputId}-help`;
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

  // Знаем, заполнено ли поле, и в управляемом (value), и в неуправляемом режиме.
  const controlled = rest.value !== undefined;
  const [uncontrolledFilled, setUncontrolledFilled] = useState(() => String(rest.defaultValue ?? '') !== '');
  const filled = controlled ? String(rest.value) !== '' : uncontrolledFilled;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (!controlled) setUncontrolledFilled(e.target.value !== '');
    onChange?.(e);
  };

  const clear = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    // Нативный сеттер + событие input: React вызовет onChange, как при вводе с клавиатуры.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, '');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
    onClear?.();
  }, [onClear]);

  // Под полем одна строка: сообщение к статусу заменяет подсказку.
  const showHelp = !message && Boolean(helpText);
  const describedBy = message ? messageId : showHelp ? helpId : undefined;
  const showClear = clearable && filled && !disabled && !rest.readOnly;

  return (
    <Root>
      {label && (
        <Label htmlFor={inputId} $disabled={disabled}>
          {label}
        </Label>
      )}
      <Field $status={status} $disabled={disabled} onClick={() => inputRef.current?.focus()}>
        <Control
          ref={inputRef}
          id={inputId}
          disabled={disabled}
          aria-invalid={status === 'error' || undefined}
          aria-describedby={describedBy}
          onChange={handleChange}
          {...rest}
        />
        {(showClear || status === 'success') && (
          <Trailing>
            {status === 'success' && <SuccessIcon />}
            {showClear && <Button variant="tertiary" size="md" icon={<CloseIcon />} aria-label={clearLabel} onClick={clear} />}
          </Trailing>
        )}
      </Field>
      {message && (
        <Caption id={messageId} $status={status} role={status === 'error' ? 'alert' : undefined}>
          {message}
        </Caption>
      )}
      {showHelp && <Caption id={helpId}>{helpText}</Caption>}
    </Root>
  );
});
