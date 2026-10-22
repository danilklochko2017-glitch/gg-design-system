'use client';

import { useState } from 'react';
import styled, { css } from 'styled-components';
import { Flag, type FlagCountry } from '../../flags/Flag';
import { CheckMarkIcon, ExpandBottomIcon } from '../../icons/icons.generated';
import { FieldRoot } from '../Field/field-styles';
import { Anchor, Chevron, ListBox, OptionRow, Popup, Trigger, useListbox, VisuallyHidden, type ListOption } from './listbox';
import type { SelectStatus } from './Select';

export interface CountryOption extends ListOption {
  country: FlagCountry;
  /** Другорядний текст праворуч: код телефону (+38), код мови (UA) тощо. */
  hint?: string;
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
  name?: string;
  id?: string;
  className?: string;
}

// Figma: список завширшки 220px, 8 рядків по 40px (320px).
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
          /* md-32: стрілка 32px займає всю висоту, тому без вертикальних відступів. */
          min-height: ${theme.size['32']};
          padding: 0 0 0 ${theme.size['12']};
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
  name,
  id,
  className,
}: CountrySelectProps) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = controlled ? value : inner;
  const selectedIndex = options.findIndex((o) => o.value === selected);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const { open, active, flip, listId, triggerRef, popupRef, comboboxProps, optionProps } = useListbox({
    options,
    disabled,
    initialIndex: () => (selectedIndex >= 0 ? selectedIndex : options.findIndex((o) => !o.disabled)),
    onPick: (i) => {
      const option = options[i];
      if (!option) return;
      if (!controlled) setInner(option.value);
      if (option.value !== selected) onChange?.(option.value);
    },
  });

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
          <Popup ref={popupRef} $flip={flip} $width="calc(var(--size-20) * 11)" $align={align}>
            <ListBox id={listId} role="listbox" aria-label={ariaLabel} $rows={VISIBLE_ROWS}>
              {options.map((option, i) => (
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
