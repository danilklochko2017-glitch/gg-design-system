'use client';

import { forwardRef, useState, type ChangeEvent } from 'react';
import { CountrySelect, type CountryOption } from '../Select/CountrySelect';
import { Input, type InputProps } from './Input';

export interface PhoneInputProps extends Omit<InputProps, 'type' | 'leadingIcon' | 'leadingText' | 'addon' | 'copyable' | 'value' | 'defaultValue'> {
  /** Figma: `👀 select-country` — країни для вибору коду; без них поле без вибору країни. */
  countries?: CountryOption[];
  country?: string | null;
  defaultCountry?: string | null;
  onCountryChange?: (country: string) => void;
  /** Назва вибору країни для скринрідера. */
  countryLabel?: string;
  /** Номер без коду країни — цифрами або вже за маскою. */
  value?: string;
  defaultValue?: string;
  /** Номер за маскою («(67) 123-4567») і самі цифри без коду країни. */
  onValueChange?: (formatted: string, digits: string) => void;
}

/** Маски за замовчуванням: X — цифра. Країна може задати свою через CountryOption.mask. */
const MASKS: Record<string, string> = {
  ua: '(XX) XXX-XXXX',
  pl: 'XXX XXX XXX',
  gb: 'XXXX XXXXXX',
  de: 'XXX XXXXXXXX',
  us: '(XXX) XXX-XXXX',
  in: '(XX) XXX XXXXX',
};
const FALLBACK_MASK = 'XXX XXX XXXX';

/** Цифри за маскою; роздільник ставиться лише перед наступною цифрою: «06» → «(06», «067» → «(06) 7». */
export function applyPhoneMask(digits: string, mask: string): string {
  let out = '';
  let i = 0;
  for (const c of mask) {
    if (i >= digits.length) break;
    out += c === 'X' ? digits[i++] : c;
  }
  return out;
}

/**
 * Поле телефону. Figma: «🧩 Components» → Inputs → inputs/phone (10749:16050).
 * Ліворуч — <CountrySelect /> (прапор і стрілка); у полі — код країни білим («+380») і номер за маскою країни,
 * у порожньому полі маска сірою підказкою «(XX) XXX-XXXX». Статус (error / warning / success) фарбує лише поле номера.
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  {
    countries,
    country: countryProp,
    defaultCountry,
    onCountryChange,
    countryLabel = 'Країна',
    disabled,
    value: valueProp,
    defaultValue = '',
    onValueChange,
    onChange,
    placeholder,
    ...rest
  },
  ref,
) {
  const [innerCountry, setInnerCountry] = useState(defaultCountry ?? countries?.[0]?.value ?? null);
  const selected = countries?.find((c) => c.value === (countryProp ?? innerCountry));
  const mask = selected?.mask ?? (selected ? MASKS[selected.value] : undefined) ?? FALLBACK_MASK;
  const capacity = mask.split('X').length - 1;
  const dial = selected?.hint?.startsWith('+') ? selected.hint : undefined;
  const dialDigits = dial?.replace(/\D/g, '') ?? '';

  // Цифри без коду країни: повний номер («+380 67…») — без коду; національний з нулем («067…», не вміщається) — без нуля.
  const digitsOf = (raw: string) => {
    let digits = raw.replace(/\D/g, '');
    const withDial = raw.trim().startsWith(`+${dialDigits}`) || digits.length > capacity;
    if (dialDigits && withDial && digits.startsWith(dialDigits)) digits = digits.slice(dialDigits.length);
    if (dial && digits.length > capacity && digits.startsWith('0')) digits = digits.slice(1);
    return digits.slice(0, capacity);
  };

  // Зберігаємо цифри, а не рядок за маскою: зі зміною країни номер перемальовується під її маску.
  const [innerDigits, setInnerDigits] = useState(() => digitsOf(defaultValue));
  const value = applyPhoneMask(valueProp !== undefined ? digitsOf(valueProp) : innerDigits, mask);

  const change = (e: ChangeEvent<HTMLInputElement>) => {
    const digits = digitsOf(e.target.value);
    const formatted = applyPhoneMask(digits, mask);
    // Обробник бачить уже значення за маскою.
    e.target.value = formatted;
    if (valueProp === undefined) setInnerDigits(digits);
    onChange?.(e);
    onValueChange?.(formatted, digits);
  };

  const pickCountry = (next: string) => {
    if (countryProp === undefined) setInnerCountry(next);
    onCountryChange?.(next);
  };

  return (
    <Input
      ref={ref}
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      disabled={disabled}
      leadingText={dial}
      value={value}
      onChange={change}
      placeholder={placeholder ?? mask}
      addon={
        countries?.length ? (
          <CountrySelect
            options={countries}
            value={countryProp ?? innerCountry}
            onChange={pickCountry}
            aria-label={countryLabel}
            disabled={disabled}
          />
        ) : undefined
      }
      {...rest}
    />
  );
});
