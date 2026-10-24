'use client';

import { useEffect, useRef, useState } from 'react';
import styled, { css } from 'styled-components';
import { Flag, type FlagCountry } from '../../flags/Flag';
import { CheckMarkIcon, ExpandBottomIcon } from '../../icons/icons.generated';
import { FieldRoot } from '../Field/field-styles';
import { Anchor, Chevron, ListBox, ListEmpty, ListSearch, OptionRow, Popup, Trigger, useListbox, VisuallyHidden, type ListOption } from './listbox';
import type { SelectStatus } from './Select';

export interface CountryOption extends ListOption {
  country: FlagCountry;
  /** Другорядний текст праворуч: код телефону (+38), код мови (UA) тощо. */
  hint?: string;
  /** Маска номера для PhoneInput: X — цифра, решта — роздільники. Наприклад «(XX) XXX-XXXX». */
  mask?: string;
}

export interface CountrySelectProps {
  options: CountryOption[];
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  /** Назва для скринрідера — на екрані видно лише прапор. Наприклад «Мова» або «Країна». */
  'aria-label': string;
  /** Figma: size (lg-40 / md-32). */
  size?: 'lg' | 'md';
  /** Figma: state error / warning. */
  status?: SelectStatus;
  disabled?: boolean;
  /** До якого краю кнопки притиснутий список: start — лівий, end — правий (для шапки праворуч). */
  align?: 'start' | 'end';
  /** Figma: пошук у шапці списку (select-dropdown `👀 search`) — за назвою й підказкою. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Назва поля пошуку для скринрідера. */
  searchLabel?: string;
  /** Порожній результат пошуку. */
  emptyTitle?: string;
  emptySubtitle?: string;
  name?: string;
  id?: string;
  className?: string;
}

// Figma: список завширшки 264px, 8 рядків по 40px (320px), над ними — пошук.
const VISIBLE_ROWS = 8;

const Root = styled(FieldRoot)`
  display: inline-flex;
  width: auto;
`;

const CompactTrigger = styled(Trigger)<{ $size: 'lg' | 'md' }>`
  display: inline-flex;
  ${({ $size, theme }) =>
    $size === 'md'
      ? css`
          /* md-32: відступи 8 / 4, прапор і стрілка через 4px (68px). Стрілка 32px займає всю висоту — без вертикальних відступів. */
          gap: ${theme.size['4']};
          min-height: ${theme.size['32']};
          padding: 0 ${theme.size['4']} 0 ${theme.size['8']};
        `
      : css`
          min-height: ${theme.size['40']};
        `}
`;

/**
 * Вибір країни / мови: прапор + стрілка. Figma: «🧩 Components» → Select → select/country (28487:28240),
 * рядки — _select-list-cell type=single з прапором (language-flag) і підказкою праворуч.
 */
export function CountrySelect({
  options,
  value,
  defaultValue = null,
  onChange,
  'aria-label': ariaLabel,
  size = 'lg',
  status,
  disabled = false,
  align = 'start',
  searchable = true,
  searchPlaceholder = 'Пошук',
  searchLabel = 'Пошук у списку',
  emptyTitle = 'Нічого не знайдено',
  emptySubtitle = 'Спробуйте інший запит.',
  name,
  id,
  className,
}: CountrySelectProps) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = controlled ? value : inner;
  // Пошук — за назвою й підказкою (UA, EN, +38); запит скидається під час кожного відкриття.
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const matches = (o: CountryOption, q: string) => [o.label, o.hint ?? ''].some((t) => t.toLowerCase().includes(q.trim().toLowerCase()));
  const visible = searchable && query ? options.filter((o) => matches(o, query)) : options;
  const selectedIndex = visible.findIndex((o) => o.value === selected);
  const selectedOption = options.find((o) => o.value === selected);

  const { open, active, flip, listId, triggerRef, popupRef, comboboxProps, optionProps, searchProps, resetActive } = useListbox({
    options: visible,
    disabled,
    onOpen: () => setQuery(''),
    initialIndex: () => {
      const current = options.findIndex((o) => o.value === selected);
      return current >= 0 ? current : options.findIndex((o) => !o.disabled);
    },
    onPick: (i) => {
      const option = visible[i];
      if (!option) return;
      if (!controlled) setInner(option.value);
      if (option.value !== selected) onChange?.(option.value);
    },
  });

  useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);

  return (
    <Root className={className}>
      <Anchor>
        <CompactTrigger
          ref={triggerRef}
          {...comboboxProps()}
          id={id}
          aria-label={ariaLabel}
          aria-invalid={status === 'error' || undefined}
          $status={status}
          $disabled={disabled}
          $active={open}
          $size={size}
        >
          {selectedOption && <Flag country={selectedOption.country} size="sm" />}
          {/* Значення для скринрідера: прапор декоративний. */}
          <VisuallyHidden>{selectedOption?.label}</VisuallyHidden>
          <Chevron $open={open} $disabled={disabled} aria-hidden>
            <ExpandBottomIcon />
          </Chevron>
        </CompactTrigger>
        {open && (
          <Popup ref={popupRef} $flip={flip} $width="calc(var(--size-40) * 6 + var(--size-24))" $align={align}>
            {searchable && (
              <ListSearch
                inputRef={searchRef}
                query={query}
                onQueryChange={(q) => {
                  setQuery(q);
                  resetActive(q ? options.filter((o) => matches(o, q)) : options);
                }}
                comboboxProps={searchProps()}
                placeholder={searchPlaceholder}
                label={searchLabel}
                divider={visible.length > 0}
              />
            )}
            {visible.length === 0 && <ListEmpty title={emptyTitle} subtitle={emptySubtitle} />}
            <ListBox id={listId} role="listbox" aria-label={ariaLabel} $rows={VISIBLE_ROWS}>
              {visible.map((option, i) => (
                <OptionRow
                  key={option.value}
                  {...optionProps(i)}
                  aria-selected={i === selectedIndex}
                  $active={i === active}
                  $selected={i === selectedIndex}
                  $disabled={Boolean(option.disabled)}
                >
                  <Flag country={option.country} />
                  <span data-label>{option.label}</span>
                  {i === selectedIndex && <CheckMarkIcon data-check />}
                  {option.hint && <span data-hint>{option.hint}</span>}
                </OptionRow>
              ))}
            </ListBox>
          </Popup>
        )}
      </Anchor>
      {name && <input type="hidden" name={name} value={selected ?? ''} />}
    </Root>
  );
}
