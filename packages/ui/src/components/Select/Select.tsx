'use client';

import { useId, useState, type ReactNode } from 'react';
import { CheckMarkIcon, ExpandBottomIcon } from '../../icons/icons.generated';
import { FieldCaption, FieldLabel, FieldRoot, FieldTrailing } from '../Field/field-styles';
import { Anchor, Chevron, ListBox, OptionRow, Popup, Trigger, useListbox, Value, type ListOption } from './listbox';

export type SelectStatus = 'error' | 'warning';
export type SelectOption = ListOption;

export interface SelectProps {
  options: SelectOption[];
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
  label,
  placeholder = '',
  helpText,
  status,
  message,
  disabled = false,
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
  const selectedIndex = options.findIndex((o) => o.value === selected);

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

  // Під полем один рядок: без статусу — підказка (сіра), зі статусом — повідомлення в колір статусу.
  // Якщо статус є, а повідомлення немає — показуємо підказку в колір статусу.
  const caption = status ? message || helpText : helpText;
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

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
          aria-describedby={caption ? captionId : undefined}
          aria-invalid={status === 'error' || undefined}
          $status={status}
          $disabled={disabled}
          $active={open}
        >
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
            <ListBox id={listId} role="listbox" aria-labelledby={label ? labelId : undefined} $rows={VISIBLE_ROWS}>
              {options.map((option, i) => (
                <OptionRow
                  key={option.value}
                  {...optionProps(i)}
                  aria-selected={i === selectedIndex}
                  $active={i === active}
                  $selected={i === selectedIndex}
                  $disabled={Boolean(option.disabled)}
                >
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
