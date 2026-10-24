'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { CheckMarkIcon, ExpandBottomIcon } from '../../icons/icons.generated';
import { FieldCaption, FieldLabel, FieldRoot, FieldTrailing, FieldLeadingIcon } from '../Field/field-styles';
import { Anchor, Chevron, ListBox, ListEmpty, ListSearch, matchOption, OptionRow, Popup, Trigger, useListbox, Value, type ListOption } from './listbox';

export type SelectStatus = 'error' | 'warning';

// Іконка рядка — 24px, як прапор у CountrySelect.
const OptionIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['24']};
  height: ${({ theme }) => theme.size['24']};

  svg,
  img {
    width: 100%;
    height: 100%;
  }
`;
export interface SelectOption extends ListOption {
  /** Figma: _select-list-cell `👀 icon` — іконка чи прапор ліворуч у рядку (валюта, країна). Вибраний варіант показує її й у полі. */
  icon?: ReactNode;
}

export interface SelectProps {
  options: SelectOption[];
  /** Figma: dropdown/global-dropdown `👀 icon-left` — іконка 20px ліворуч, наприклад телефон. */
  leadingIcon?: ReactNode;
  /** Назва для скринрідера, коли видимого підпису (label) немає. */
  'aria-label'?: string;
  /** Вибране значення (керований режим). `null` — нічого не вибрано. */
  value?: string | null;
  /** Початкове значення (некерований режим). */
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  /** Figma: `👀 label`. */
  label?: ReactNode;
  placeholder?: string;
  /** Figma: `👀 text-help`. Підказка під полем у нейтральному стані (без status). */
  helpText?: ReactNode;
  /** Figma: state error / warning. */
  status?: SelectStatus;
  /** Figma: `👀 feedback-message`. Повідомлення до status у колір статусу — замість helpText. Без status не показується. */
  message?: ReactNode;
  disabled?: boolean;
  /** Ім'я для відправлення у формі — значення йде через прихований input. */
  /** Figma: select-dropdown `👀 search` — поле пошуку вгорі списку. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Назва поля пошуку для скринрідера. */
  searchLabel?: string;
  /** Figma: select-dropdown `👀 additional-text` — підпис під пошуком, наприклад «Виберіть до 3 провайдерів». */
  hint?: ReactNode;
  /** Figma: select-dropdown empty=on — заголовок і текст, коли за запитом нічого немає. */
  emptyTitle?: ReactNode;
  emptySubtitle?: ReactNode;
  /** Свій пошук; типово — за входженням у назву без урахування регістру. */
  filter?: (option: ListOption, query: string) => boolean;
  name?: string;
  id?: string;
  className?: string;
}

// Список: 12 рядків по 40px, як у Figma (select-dropdown 480px), далі — прокрутка.
const VISIBLE_ROWS = 12;

/**
 * Випадний список з одним вибором. Figma: «🧩 Components» → Select → select/global (28485:26529),
 * список — select-dropdown (29131:28815), рядки — _select-list-cell type=single.
 * Множинний вибір — MultiSelect.
 */
export function Select({
  options,
  value,
  defaultValue = null,
  onChange,
  leadingIcon,
  'aria-label': ariaLabel,
  label,
  placeholder = '',
  helpText,
  status,
  message,
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Пошук',
  searchLabel = 'Пошук у списку',
  hint,
  emptyTitle = 'Нічого не знайдено',
  emptySubtitle = 'Спробуйте інший запит.',
  filter = matchOption,
  name,
  id,
  className,
}: SelectProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const labelId = `${baseId}-label`;
  const captionId = `${baseId}-caption`;

  const controlled = value !== undefined;
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = controlled ? value : inner;
  // Пошук: список показує лише рядки, що відповідають запиту; запит скидається під час кожного відкриття.
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const visible = searchable && query ? options.filter((o) => filter(o, query)) : options;
  const selectedIndex = visible.findIndex((o) => o.value === selected);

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

  // Під полем один рядок: без статусу — підказка (сіра), зі статусом — повідомлення в колір статусу.
  // Якщо статус є, а повідомлення немає — показуємо підказку в колір статусу.
  const caption = status ? message || helpText : helpText;
  const selectedOption = options.find((o) => o.value === selected);

  useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);

  return (
    <FieldRoot className={className}>
      {label && (
        <FieldLabel as="span" id={labelId} $disabled={disabled}>
          {label}
        </FieldLabel>
      )}
      <Anchor>
        <Trigger
          ref={triggerRef}
          {...comboboxProps(label ? labelId : undefined)}
          id={baseId}
          aria-label={label ? undefined : ariaLabel}
          aria-describedby={caption ? captionId : undefined}
          aria-invalid={status === 'error' || undefined}
          $status={status}
          $disabled={disabled}
          $active={open}
        >
          {(leadingIcon ?? selectedOption?.icon) && (
            <FieldLeadingIcon $disabled={disabled} aria-hidden>
              {leadingIcon ?? selectedOption?.icon}
            </FieldLeadingIcon>
          )}
          <Value $placeholder={!selectedOption} $disabled={disabled}>
            {selectedOption ? selectedOption.label : placeholder}
          </Value>
          <FieldTrailing>
            <Chevron $open={open} $disabled={disabled} aria-hidden>
              <ExpandBottomIcon />
            </Chevron>
          </FieldTrailing>
        </Trigger>
        {open && (
          <Popup ref={popupRef} $flip={flip}>
            {searchable && (
              <ListSearch
                inputRef={searchRef}
                query={query}
                onQueryChange={(q) => {
                  setQuery(q);
                  resetActive(q ? options.filter((o) => filter(o, q)) : options);
                }}
                comboboxProps={searchProps()}
                placeholder={searchPlaceholder}
                label={searchLabel}
                hint={hint}
                divider={visible.length > 0}
              />
            )}
            {visible.length === 0 && <ListEmpty title={emptyTitle} subtitle={emptySubtitle} />}
            <ListBox id={listId} role="listbox" aria-labelledby={label ? labelId : undefined} $rows={VISIBLE_ROWS}>
              {visible.map((option, i) => (
                <OptionRow
                  key={option.value}
                  {...optionProps(i)}
                  aria-selected={i === selectedIndex}
                  $active={i === active}
                  $selected={i === selectedIndex}
                  $disabled={Boolean(option.disabled)}
                >
                  {option.icon && <OptionIcon aria-hidden>{option.icon}</OptionIcon>}
                  <span data-label>{option.label}</span>
                  {i === selectedIndex && <CheckMarkIcon data-check />}
                </OptionRow>
              ))}
            </ListBox>
          </Popup>
        )}
      </Anchor>
      {caption && (
        <FieldCaption id={captionId} $status={status} role={status === 'error' && message ? 'alert' : undefined}>
          {caption}
        </FieldCaption>
      )}
      {name && <input type="hidden" name={name} value={selected ?? ''} />}
    </FieldRoot>
  );
}
