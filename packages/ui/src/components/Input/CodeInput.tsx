'use client';

import { useId, useRef, useState, type ClipboardEvent, type KeyboardEvent, type ReactNode } from 'react';
import styled from 'styled-components';
import { FieldBox, FieldCaption, FieldLabel, FieldRoot, type FieldStatus } from '../Field/field-styles';

export interface CodeInputProps {
  /** Кількість цифр: 4 (SMS під час реєстрації) чи 6 (2FA). */
  length?: number;
  /** Керований стан — рядок цифр. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Усі цифри введено — наприклад, одразу перевірити код. */
  onComplete?: (value: string) => void;
  /** Підпис над полем. Без нього обов'язковий aria-label. */
  label?: ReactNode;
  'aria-label'?: string;
  /** Підказка під полем у нейтральному стані. */
  helpText?: ReactNode;
  /** Стан поля, як у Input: error — невірний код. */
  status?: FieldStatus;
  /** Повідомлення до status. */
  message?: ReactNode;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Ім'я для відправлення у формі — значення йде через прихований input. */
  name?: string;
  className?: string;
}

// Клітинки — ті самі поля, що Input (FieldBox 40px), рівними колонками з відступом 8.
const Cells = styled.div<{ $length: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $length }) => $length}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};
`;

const Cell = styled(FieldBox)`
  justify-content: center;
  padding: 0;
`;

const Digit = styled.input`
  width: 100%;
  min-width: 0;
  height: ${({ theme }) => theme.size['40']};
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  text-align: center;
  caret-color: ${({ theme }) => theme.content.usual.brand};

  &:disabled {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }
`;

const onlyDigits = (text: string) => text.replace(/\D/g, '');

/**
 * Поле коду підтвердження (OTP): окрема клітинка на кожну цифру, автоперехід, вставка всього коду, автозаповнення з SMS.
 * Зібрано на полях бібліотеки (FieldBox Input) замість старого поля з макетів «Реєстрація — Логін».
 */
export function CodeInput({
  length = 6,
  value: valueProp,
  defaultValue = '',
  onChange,
  onComplete,
  label,
  'aria-label': ariaLabel,
  helpText,
  status,
  message,
  disabled = false,
  autoFocus,
  name,
  className,
}: CodeInputProps) {
  const id = useId();
  const [inner, setInner] = useState(onlyDigits(defaultValue).slice(0, length));
  const value = valueProp ?? inner;
  const cells = useRef<(HTMLInputElement | null)[]>([]);
  const caption = status && message ? message : helpText;

  const commit = (next: string) => {
    const clean = onlyDigits(next).slice(0, length);
    if (valueProp === undefined) setInner(clean);
    onChange?.(clean);
    if (clean.length === length && value.length !== length) onComplete?.(clean);
  };

  const focus = (i: number) => cells.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  // Цифра в клітинці i: замінює символ на цій позиції (або дописує), фокус — на наступну.
  const type = (i: number, text: string) => {
    const digits = onlyDigits(text);
    if (!digits) return;
    const chars = value.split('');
    digits.split('').forEach((d, k) => {
      chars[i + k] = d;
    });
    commit(chars.join(''));
    focus(i + digits.length);
  };

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      const chars = value.split('');
      if (chars[i]) {
        chars.splice(i, 1);
        commit(chars.join(''));
      } else if (i > 0) {
        chars.splice(i - 1, 1);
        commit(chars.join(''));
        focus(i - 1);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    }
  };

  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    type(i, e.clipboardData.getData('text'));
  };

  return (
    <FieldRoot className={className}>
      {label && (
        <FieldLabel as="span" id={`${id}-label`} $disabled={disabled}>
          {label}
        </FieldLabel>
      )}
      <Cells
        $length={length}
        role="group"
        aria-labelledby={label ? `${id}-label` : undefined}
        aria-label={label ? undefined : ariaLabel}
        aria-describedby={caption ? `${id}-caption` : undefined}
      >
        {Array.from({ length }, (_, i) => (
          <Cell key={i} $status={status} $disabled={disabled}>
            <Digit
              ref={(el) => {
                cells.current[i] = el;
              }}
              value={value[i] ?? ''}
              inputMode="numeric"
              autoComplete={i === 0 ? 'one-time-code' : 'off'}
              maxLength={length}
              disabled={disabled}
              autoFocus={autoFocus && i === 0}
              aria-label={`Цифра ${i + 1} з ${length}`}
              aria-invalid={status === 'error' || undefined}
              onChange={(e) => type(i, e.target.value.slice(-length))}
              onKeyDown={(e) => onKeyDown(i, e)}
              onPaste={(e) => onPaste(i, e)}
              onFocus={(e) => e.target.select()}
            />
          </Cell>
        ))}
      </Cells>
      {name && <input type="hidden" name={name} value={value} />}
      {caption && (
        <FieldCaption id={`${id}-caption`} $status={status && message ? status : undefined}>
          {caption}
        </FieldCaption>
      )}
    </FieldRoot>
  );
}
