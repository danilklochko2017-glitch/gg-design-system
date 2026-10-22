'use client';

import { forwardRef } from 'react';
import { SearchIcon } from '../../icons/icons.generated';
import { Input, type InputProps } from './Input';

export type SearchInputProps = Omit<InputProps, 'type' | 'leadingIcon' | 'addon' | 'copyable'>;

/**
 * Поле пошуку. Figma: «🧩 Components» → Inputs → inputs/search (28470:15173).
 * Іконка пошуку ліворуч, хрестик очищення в заповненому полі; роль searchbox для скринрідера.
 */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(props, ref) {
  return <Input ref={ref} type="search" enterKeyHint="search" autoComplete="off" leadingIcon={<SearchIcon />} {...props} />;
});
