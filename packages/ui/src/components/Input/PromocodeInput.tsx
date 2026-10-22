'use client';

import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Button } from '../Button/Button';
import { Input, type InputProps } from './Input';

export interface PromocodeInputProps extends Omit<InputProps, 'trailing' | 'leadingIcon' | 'addon' | 'copyable'> {
  /** Натискання «Застосувати» або Enter у полі. */
  onApply?: (code: string) => void;
  /** Figma: кнопка Apply. */
  applyLabel?: string;
  /** Перевірка коду триває: кнопка показує спінер. */
  applying?: boolean;
}

/**
 * Поле промокоду. Figma: «🧩 Components» → Inputs → inputs/promocode (28471:15543).
 * Підпис типово з позначкою optional; кнопка «Застосувати» (outline-orange) праворуч, у success її немає — код уже застосовано.
 */
export const PromocodeInput = forwardRef<HTMLInputElement, PromocodeInputProps>(function PromocodeInput(
  { onApply, applyLabel = 'Застосувати', applying = false, optional = true, status, disabled, onKeyDown, ...rest },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
  const apply = () => onApply?.(inputRef.current?.value.trim() ?? '');

  return (
    <Input
      ref={inputRef}
      autoComplete="off"
      autoCapitalize="characters"
      spellCheck={false}
      optional={optional}
      status={status}
      disabled={disabled}
      onKeyDown={(e) => {
        if (e.key === 'Enter') apply();
        onKeyDown?.(e);
      }}
      trailing={
        status !== 'success' && (
          <Button variant="outline-orange" size="md" disabled={disabled} loading={applying} onClick={apply}>
            {applyLabel}
          </Button>
        )
      }
      {...rest}
    />
  );
});
