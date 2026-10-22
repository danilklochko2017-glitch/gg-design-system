'use client';

import { forwardRef } from 'react';
import { CountrySelect, type CountryOption } from '../Select/CountrySelect';
import { Input, type InputProps } from './Input';

export interface PhoneInputProps extends Omit<InputProps, 'type' | 'leadingIcon' | 'addon' | 'copyable'> {
  /** Figma: `👀 select-country` — країни для вибору коду; без них поле без вибору країни. */
  countries?: CountryOption[];
  country?: string | null;
  defaultCountry?: string | null;
  onCountryChange?: (country: string) => void;
  /** Назва вибору країни для скринрідера. */
  countryLabel?: string;
}

/**
 * Поле телефону. Figma: «🧩 Components» → Inputs → inputs/phone (10749:16050).
 * Ліворуч — <CountrySelect /> (прапор і стрілка), праворуч — поле з хрестиком очищення; між ними 8px.
 * Статус (error / warning / success) фарбує лише поле номера — як у Figma.
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { countries, country, defaultCountry, onCountryChange, countryLabel = 'Країна', disabled, ...rest },
  ref,
) {
  return (
    <Input
      ref={ref}
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      disabled={disabled}
      addon={
        countries?.length ? (
          <CountrySelect
            options={countries}
            value={country}
            defaultValue={defaultCountry}
            onChange={onCountryChange}
            aria-label={countryLabel}
            disabled={disabled}
          />
        ) : undefined
      }
      {...rest}
    />
  );
});
