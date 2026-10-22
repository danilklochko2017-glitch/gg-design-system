'use client';

import { useId, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { ExpandBottomIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { CheckboxBox } from '../Checkbox/Checkbox';
import { Counter } from '../Counter/Counter';
import { FieldCaption, FieldLabel, FieldRoot, FieldTrailing } from '../Field/field-styles';
import { Anchor, Chevron, ListBox, OptionRow, Popup, Trigger, useListbox, Value, type ListOption } from './listbox';
import type { SelectStatus } from './Select';

export interface MultiSelectProps {
  options: ListOption[];
  /** Вибрані значення (керований режим). */
  value?: string[];
  /** Початкові значення (некерований режим). */
  defaultValue?: string[];
  /** Викликається кнопкою «Застосувати». */
  onChange?: (values: string[]) => void;
  label?: ReactNode;
  placeholder?: string;
  /** Підказка під полем у нейтральному стані (без status). */
  helpText?: ReactNode;
  status?: SelectStatus;
  /** Повідомлення до status у колір статусу — замість helpText. Без status не показується. */
  message?: ReactNode;
  disabled?: boolean;
  /** Текст основної кнопки (Figma: action-group, primary). */
  applyLabel?: string;
  /** Текст другої кнопки — знімає всі позначки (Figma: action-group, secondary). */
  resetLabel?: string;
  /** Ім'я для форми: кожне значення йде окремим прихованим input. */
  name?: string;
  id?: string;
  className?: string;
}

const VISIBLE_ROWS = 12;

// Figma: action-group type=0-639 усередині select-dropdown — кнопки одна під одною, згори роздільник.
const Actions = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  box-shadow: inset 0 1px 0 ${({ theme }) => theme.border.usual['w-base']};

  & > button {
    width: 100%;
  }
`;

/**
 * Випадний список з кількома варіантами. Figma: select/global state=focus-multi / focus-multi-filled (28487:27408),
 * рядки — _select-list-cell type=multi (чекбокси), унизу action-group.
 * Позначки накопичуються в чернетці; «Застосувати» зберігає їх, Escape і клік поза списком — скасовують.
 */
export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onChange,
  label,
  placeholder = '',
  helpText,
  status,
  message,
  disabled = false,
  applyLabel = 'Застосувати',
  resetLabel = 'Скинути',
  name,
  id,
  className,
}: MultiSelectProps) {
  const autoId = useId();
  const baseId = id ?? autoId;
  const labelId = `${baseId}-label`;
  const captionId = `${baseId}-caption`;

  const controlled = value !== undefined;
  const [inner, setInner] = useState<string[]>(defaultValue);
  const committed = controlled ? value : inner;
  const [draft, setDraft] = useState<string[]>(committed);

  const { open, active, flip, listId, triggerRef, popupRef, close, comboboxProps, optionProps, popupBlur } = useListbox({
    options,
    disabled,
    keepOpenOnPick: true,
    onOpen: () => setDraft(committed),
    initialIndex: () => {
      const first = options.findIndex((o) => committed.includes(o.value));
      return first >= 0 ? first : options.findIndex((o) => !o.disabled);
    },
    onPick: (i) => {
      const v = options[i]?.value;
      if (v === undefined) return;
      setDraft((d) => (d.includes(v) ? d.filter((x) => x !== v) : [...d, v]));
    },
  });

  const apply = () => {
    // Порядок як у списку, а не в порядку кліків.
    const next = options.filter((o) => draft.includes(o.value)).map((o) => o.value);
    if (!controlled) setInner(next);
    onChange?.(next);
    close();
  };

  const selectedLabels = options.filter((o) => committed.includes(o.value)).map((o) => o.label);
  // Під полем один рядок: без статусу — підказка (сіра), зі статусом — повідомлення в колір статусу.
  // Якщо статус є, а повідомлення немає — показуємо підказку в колір статусу.
  const caption = status ? message || helpText : helpText;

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
          {/* Figma: counter size=xs-20 state=dark перед значенням. */}
          {selectedLabels.length > 0 && <Counter value={selectedLabels.length} size="xs" variant="dark" aria-hidden />}
          <Value $placeholder={selectedLabels.length === 0} $disabled={disabled}>
            {selectedLabels.length > 0 ? selectedLabels.join(', ') : placeholder}
          </Value>
          <FieldTrailing>
            <Chevron $open={open} $disabled={disabled} aria-hidden>
              <ExpandBottomIcon />
            </Chevron>
          </FieldTrailing>
        </Trigger>
        {open && (
          <Popup ref={popupRef} $flip={flip} onBlur={popupBlur}>
            <ListBox id={listId} role="listbox" aria-multiselectable aria-labelledby={label ? labelId : undefined} $rows={VISIBLE_ROWS}>
              {options.map((option, i) => {
                const checked = draft.includes(option.value);
                return (
                  <OptionRow
                    key={option.value}
                    {...optionProps(i)}
                    aria-selected={checked}
                    $active={i === active}
                    $selected={checked}
                    $disabled={Boolean(option.disabled)}
                  >
                    <CheckboxBox
                      checked={checked}
                      size="sm"
                      state={option.disabled ? 'disabled' : i === active && !checked ? 'hover' : 'default'}
                    />
                    <span data-label>{option.label}</span>
                  </OptionRow>
                );
              })}
            </ListBox>
            <Actions>
              <Button size="lg" variant="primary" onClick={apply}>
                {applyLabel}
              </Button>
              <Button size="lg" variant="secondary" onClick={() => setDraft([])} disabled={draft.length === 0}>
                {resetLabel}
              </Button>
            </Actions>
          </Popup>
        )}
      </Anchor>
      {caption && (
        <FieldCaption id={captionId} $status={status} role={status === 'error' && message ? 'alert' : undefined}>
          {caption}
        </FieldCaption>
      )}
      {name && committed.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
    </FieldRoot>
  );
}
