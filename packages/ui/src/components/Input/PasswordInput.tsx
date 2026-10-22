'use client';

import { forwardRef, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { CheckMarkIcon, VisibilityActionVisibilityOffIcon, VisibilityActionVisibilityOnIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { VisuallyHidden } from '../Select/listbox';
import { Input, type InputProps } from './Input';

export interface PasswordRule {
  /** Текст правила: «Щонайменше 6 символів». */
  label: ReactNode;
  /** Чи виконано правило для поточного значення. */
  met: boolean;
}

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'trailing' | 'leadingIcon' | 'addon' | 'details' | 'clearable' | 'copyable'> {
  /**
   * Figma: _password-validation-list — правила під полем, видно під час введення (state=focus / focus-filled).
   * Виконані — зелені. Зі статусом (наприклад error) замість них показується повідомлення.
   */
  rules?: PasswordRule[];
  /** Назва кнопки показу пароля для скринрідера. */
  revealLabel?: string;
  /** Текст для скринрідера біля виконаного / невиконаного правила. */
  metLabel?: string;
  unmetLabel?: string;
}

const Rules = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.size['4']};
  margin: 0;
  padding: 0;
  list-style: none;
`;

/** Figma: _password-validation-item — галочка 16px і caption 10; виконане правило — success, інакше regular. */
const Rule = styled.li<{ $met: boolean }>`
  display: flex;
  gap: ${({ theme }) => theme.size['4']};
  font: ${({ theme }) => theme.typography.caption['10-base']};
  color: ${({ theme, $met }) => ($met ? theme.content.marker.feedback.success : theme.content.usual.regular)};

  svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/**
 * Поле пароля. Figma: «🧩 Components» → Inputs → inputs/password (28724:40596).
 * Кнопка-«око» показує / ховає пароль (aria-pressed). Без кнопки очищення — як у Figma.
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { rules, revealLabel = 'Показати пароль', metLabel = 'виконано', unmetLabel = 'не виконано', disabled, status, onFocus, onBlur, ...rest },
  ref,
) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  const showRules = rules && rules.length > 0 && focused && !status;

  return (
    <Input
      ref={ref}
      type={visible ? 'text' : 'password'}
      autoComplete="current-password"
      clearable={false}
      disabled={disabled}
      status={status}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      trailing={
        <Button
          variant="tertiary"
          size="md"
          icon={visible ? <VisibilityActionVisibilityOffIcon /> : <VisibilityActionVisibilityOnIcon />}
          aria-label={revealLabel}
          aria-pressed={visible}
          disabled={disabled}
          // Не забираємо фокус з поля: інакше правила під ним зникнуть на час кліку.
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setVisible(!visible)}
        />
      }
      details={
        showRules && (
          <Rules>
            {rules.map((rule, i) => (
              <Rule key={i} $met={rule.met}>
                <CheckMarkIcon aria-hidden />
                <span>
                  {rule.label}{' '}
                  <VisuallyHidden>— {rule.met ? metLabel : unmetLabel}</VisuallyHidden>
                </span>
              </Rule>
            ))}
          </Rules>
        )
      }
      {...rest}
    />
  );
});
