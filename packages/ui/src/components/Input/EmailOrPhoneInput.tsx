'use client';

import { forwardRef, useEffect, useRef, useState, type ChangeEvent, type FocusEvent } from 'react';
import type { CountryOption } from '../Select/CountrySelect';
import { Input, type InputProps } from './Input';
import { PhoneInput } from './PhoneInput';

export type EmailOrPhoneMode = 'email' | 'phone';

export interface EmailOrPhoneInputProps extends Omit<InputProps, 'type' | 'addon' | 'inputMode' | 'autoComplete' | 'value' | 'defaultValue'> {
  /** Керований стан. */
  value?: string;
  defaultValue?: string;
  /** Нове значення й режим: email — текст, phone — номер за маскою країни (з першої цифри). */
  onValueChange?: (value: string, mode: EmailOrPhoneMode) => void;
  /** Країни для коду телефону (як у PhoneInput) — з’являються, коли поле стає телефоном. */
  countries?: CountryOption[];
  country?: string | null;
  defaultCountry?: string | null;
  onCountryChange?: (country: string) => void;
  countryLabel?: string;
  /** Підказки в полі для кожного режиму; для телефону за замовчуванням — маска країни. */
  emailPlaceholder?: string;
  phonePlaceholder?: string;
}

/**
 * Телефон — коли значення схоже на номер (цифри, «+», дужки, пробіли, дефіси) і має хоч одну цифру; інакше пошта.
 * «+» без цифр — ще пошта; номер за маскою «(06) 7» — телефон.
 */
export const emailOrPhoneMode = (value: string): EmailOrPhoneMode => {
  const v = value.trim();
  return /\d/.test(v) && /^[+\d(][\d\s()+-]*$/.test(v) ? 'phone' : 'email';
};

/**
 * Поле «Пошта / Телефон» для входу й реєстрації: спочатку текстове поле під пошту; з першою цифрою стає полем телефону
 * (PhoneInput з кодом країни), коли цифри стерто — знову текстове. Фокус і курсор при зміні не губляться.
 * Зібрано з Input і PhoneInput; у «🧩 Components» окремого компонента немає.
 */
export const EmailOrPhoneInput = forwardRef<HTMLInputElement, EmailOrPhoneInputProps>(function EmailOrPhoneInput(
  {
    value: valueProp,
    defaultValue = '',
    onValueChange,
    onChange,
    onFocus,
    onBlur,
    countries,
    country,
    defaultCountry,
    onCountryChange,
    countryLabel,
    emailPlaceholder = 'Email or phone',
    phonePlaceholder,
    ...rest
  },
  ref,
) {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const mode = emailOrPhoneMode(value);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const focused = useRef(false);

  // Поле телефону обгорнуте рядком з вибором країни, тож input монтується заново — повертаємо фокус і курсор у кінець.
  useEffect(() => {
    const input = inputRef.current;
    if (!focused.current || !input) return;
    input.focus();
    const end = input.value.length;
    input.setSelectionRange(end, end);
  }, [mode]);

  const setRef = (el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (typeof ref === 'function') ref(el);
    else if (ref) ref.current = el;
  };

  const change = (e: ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next, emailOrPhoneMode(next));
    onChange?.(e);
  };

  const common = {
    ...rest,
    ref: setRef,
    value,
    onChange: change,
    onFocus: (e: FocusEvent<HTMLInputElement>) => {
      focused.current = true;
      onFocus?.(e);
    },
    onBlur: (e: FocusEvent<HTMLInputElement>) => {
      focused.current = false;
      onBlur?.(e);
    },
  };

  return mode === 'phone' ? (
    <PhoneInput
      {...common}
      placeholder={phonePlaceholder}
      countries={countries}
      country={country}
      defaultCountry={defaultCountry}
      onCountryChange={onCountryChange}
      countryLabel={countryLabel}
    />
  ) : (
    <Input {...common} type="text" inputMode="email" autoComplete="username" placeholder={emailPlaceholder} />
  );
});
