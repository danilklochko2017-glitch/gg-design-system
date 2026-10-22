'use client';

import { forwardRef, type ReactNode } from 'react';
import styled from 'styled-components';
import { Input, type InputProps } from './Input';

export interface AmountInputProps extends Omit<InputProps, 'trailing' | 'leadingIcon' | 'addon' | 'clearable' | 'copyable'> {
  /** Figma: currency — код валюти праворуч у полі (UAH, USD…). */
  currency: ReactNode;
}

/** Figma: currency — text/M-14 base, сірий, відступ 8px праворуч; у disabled — приглушений. */
const Currency = styled.span<{ $disabled: boolean }>`
  flex-shrink: 0;
  padding-right: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.regular)};
`;

/**
 * Поле суми. Figma: «🧩 Components» → Inputs → inputs/amount (28851:12915).
 * Валюта праворуч, цифрова клавіатура на мобільному. Без кнопки очищення — як у Figma.
 */
export const AmountInput = forwardRef<HTMLInputElement, AmountInputProps>(function AmountInput({ currency, disabled = false, ...rest }, ref) {
  return (
    <Input
      ref={ref}
      inputMode="decimal"
      autoComplete="off"
      clearable={false}
      disabled={disabled}
      trailing={<Currency $disabled={disabled}>{currency}</Currency>}
      {...rest}
    />
  );
});
