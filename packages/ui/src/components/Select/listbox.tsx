'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode, type RefObject } from 'react';
import styled, { css } from 'styled-components';
import { EmptyState } from '../EmptyState/EmptyState';
import { FieldBox } from '../Field/field-styles';
import { SearchInput } from '../Input/SearchInput';

// Спільна основа випадних списків (Select, MultiSelect, CountrySelect):
// поведінка за шаблоном WAI-ARIA «select-only combobox» і вигляд з Figma (select-dropdown, _select-list-cell).

export interface ListOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface UseListboxParams {
  options: ListOption[];
  disabled: boolean;
  /** З якого рядка починати підсвічування під час відкриття. */
  initialIndex: () => number;
  /** Що робить Enter / Space / клік по рядку. */
  onPick: (index: number) => void;
  /** true — список не закривається після вибору (множинний вибір). */
  keepOpenOnPick?: boolean;
  onOpen?: () => void;
  /** Закриття без підтвердження: Escape, клік поза списком, втрата фокуса. */
  onDismiss?: () => void;
}

export function useListbox({ options, disabled, initialIndex, onPick, keepOpenOnPick = false, onOpen, onDismiss }: UseListboxParams) {
  const baseId = useId();
  const listId = `${baseId}-list`;
  const optionId = (i: number) => `${baseId}-option-${i}`;

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [flip, setFlip] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const typeahead = useRef({ text: '', timer: 0 });

  const enabled = options.flatMap((o, i) => (o.disabled ? [] : [i]));

  const openList = (startAt?: number) => {
    if (disabled) return;
    onOpen?.();
    setActive(startAt ?? initialIndex());
    setFlip(false);
    setOpen(true);
  };

  const close = () => {
    // Фокус був у пошуку всередині списку — повертаємо його на поле, щоб не загубився.
    if (popupRef.current?.contains(document.activeElement)) triggerRef.current?.focus();
    setOpen(false);
    setActive(-1);
  };

  const dismiss = () => {
    close();
    onDismiss?.();
  };

  const pick = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onPick(index);
    if (!keepOpenOnPick) close();
  };

  // Відкриваємо вгору, якщо знизу не вистачає місця на весь список, а згори його більше. До відмальовування — без мерехтіння.
  useLayoutEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current?.getBoundingClientRect();
    const height = popupRef.current?.offsetHeight ?? 0;
    if (!trigger) return;
    const below = window.innerHeight - trigger.bottom;
    setFlip(below < height && trigger.top > below);
  }, [open]);

  // Підсвічений рядок завжди в зоні видимості під час навігації з клавіатури.
  useEffect(() => {
    if (!open || active < 0) return;
    popupRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  // Клік поза компонентом закриває список без вибору.
  const dismissRef = useRef(dismiss);
  useEffect(() => {
    dismissRef.current = dismiss;
  });
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !popupRef.current?.contains(target)) dismissRef.current();
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const move = (from: number, step: 1 | -1) => {
    const pos = enabled.indexOf(from);
    if (pos === -1) return step === 1 ? enabled[0] : enabled.at(-1);
    return enabled[Math.min(Math.max(pos + step, 0), enabled.length - 1)];
  };

  const findByText = (char: string) => {
    const t = typeahead.current;
    window.clearTimeout(t.timer);
    t.text += char.toLowerCase();
    t.timer = window.setTimeout(() => (t.text = ''), 500);
    const start = Math.max(active, 0);
    const order = [...enabled.filter((i) => i > start), ...enabled.filter((i) => i <= start)];
    return order.find((i) => options[i]?.label.toLowerCase().startsWith(t.text));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (disabled) return;
    const { key } = e;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(key)) {
        e.preventDefault();
        openList();
      } else if (key === 'Home' || key === 'End') {
        e.preventDefault();
        openList(key === 'Home' ? enabled[0] : enabled.at(-1));
      } else if (key.length === 1) {
        const found = findByText(key);
        if (found !== undefined) openList(found);
      }
      return;
    }
    switch (key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((a) => move(a, 1) ?? a);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (e.altKey && !keepOpenOnPick) pick(active);
        else setActive((a) => move(a, -1) ?? a);
        break;
      case 'Home':
        e.preventDefault();
        setActive(enabled[0] ?? -1);
        break;
      case 'End':
        e.preventDefault();
        setActive(enabled.at(-1) ?? -1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        pick(active);
        break;
      case 'Escape':
        e.preventDefault();
        dismiss();
        break;
      case 'Tab':
        // Одиночний вибір: Tab підтверджує підсвічений рядок. Множинний: фокус переходить на кнопки списку.
        if (!keepOpenOnPick) pick(active);
        break;
      default:
        if (key.length === 1) {
          const found = findByText(key);
          if (found !== undefined) setActive(found);
        }
    }
  };

  // Пошук у списку: літери й пробіл ідуть у поле, стрілки й Enter керують списком.
  const onSearchKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActive((a) => move(a, 1) ?? a);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActive((a) => move(a, -1) ?? a);
        break;
      case 'Enter':
        e.preventDefault();
        pick(active);
        break;
      case 'Escape':
        e.preventDefault();
        dismiss();
        break;
    }
  };

  const onBlur = (e: FocusEvent<HTMLElement>) => {
    const next = e.relatedTarget as Node | null;
    if (!triggerRef.current?.contains(next) && !popupRef.current?.contains(next)) dismiss();
  };

  const comboboxProps = (labelledBy?: string) => ({
    role: 'combobox' as const,
    tabIndex: disabled ? -1 : 0,
    'aria-haspopup': 'listbox' as const,
    'aria-expanded': open,
    'aria-controls': listId,
    'aria-labelledby': labelledBy,
    'aria-activedescendant': open && active >= 0 ? optionId(active) : undefined,
    'aria-disabled': disabled || undefined,
    onClick: () => (open ? dismiss() : openList()),
    onKeyDown,
    onBlur,
  });

  const optionProps = (i: number) => ({
    id: optionId(i),
    role: 'option' as const,
    'data-index': i,
    'aria-disabled': options[i]?.disabled || undefined,
    // mousedown не забирає фокус у combobox — клавіатура продовжує працювати
    onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(),
    onMouseEnter: () => !options[i]?.disabled && setActive(i),
    onClick: () => pick(i),
  });

  /** Поле пошуку в списку — теж combobox: підсвічений рядок через aria-activedescendant, як у самого поля. */
  const searchProps = () => ({
    role: 'combobox' as const,
    'aria-expanded': true,
    'aria-controls': listId,
    'aria-autocomplete': 'list' as const,
    'aria-activedescendant': active >= 0 ? optionId(active) : undefined,
    onKeyDown: onSearchKeyDown,
    onBlur,
  });

  /** Після зміни запиту підсвічуємо перший доступний рядок нового списку. */
  const resetActive = (list: ListOption[]) => setActive(list.findIndex((o) => !o.disabled));

  return { open, active, flip, listId, triggerRef, popupRef, close, comboboxProps, optionProps, searchProps, resetActive, popupBlur: onBlur };
}

// ——— Вигляд ———

export const Anchor = styled.div`
  position: relative;
`;

export const Trigger = styled(FieldBox)`
  cursor: pointer;
  outline: none;
`;

export const Value = styled.span<{ $placeholder: boolean; $disabled: boolean }>`
  flex: 1;
  min-width: 0;
  padding-right: ${({ theme }) => theme.size['4']};
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme, $placeholder, $disabled }) =>
    $disabled ? theme.content.usual.disabled : $placeholder ? theme.content.usual.regular : theme.content.usual.accent};
`;

// У Figma — Button tertiary md з іконкою. Тут лише візуал: інтерактивний елемент усередині combobox неприпустимий.
export const Chevron = styled.span<{ $open: boolean; $disabled: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.accent)};

  svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
    transform: rotate(${({ $open }) => ($open ? '180deg' : '0deg')});
  }
`;

export const Popup = styled.div<{ $flip: boolean; $width?: string; $align?: 'start' | 'end' }>`
  position: absolute;
  z-index: 10;
  display: flex;
  flex-direction: column;
  ${({ $width, $align }) =>
    $width
      ? css`
          width: ${$width};
          ${$align === 'end' ? 'right: 0;' : 'left: 0;'}
        `
      : css`
          left: 0;
          right: 0;
        `}
  ${({ $flip, theme }) => ($flip ? css`bottom: calc(100% + ${theme.size['4']});` : css`top: calc(100% + ${theme.size['4']});`)}
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['raised-2']};
  box-shadow: ${({ theme }) => theme.shadow.floating};
`;

export const ListBox = styled.ul<{ $rows: number }>`
  max-height: calc(${({ theme }) => theme.size['40']} * ${({ $rows }) => $rows});
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => theme.bg.action['w-active']} transparent;
`;

export const OptionRow = styled.li<{ $active: boolean; $selected: boolean; $disabled: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['40']};
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['12']}`};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.accent};
  cursor: pointer;

  /* Роздільник між рядками (Figma: divider усередині комірки, в останньої немає). */
  &:not(:last-child) {
    box-shadow: inset 0 -1px 0 ${({ theme }) => theme.border.usual['w-base']};
  }

  ${({ $active, theme }) =>
    $active &&
    css`
      background: ${theme.bg.surface['b-base']};
      color: ${theme.content.usual['brand-hover']};
    `}

  ${({ $selected, theme }) =>
    $selected &&
    css`
      background: ${theme.bg.surface['b-base']};
      color: ${theme.content.usual.brand};
    `}

  ${({ $disabled, theme }) =>
    $disabled &&
    css`
      background: none;
      color: ${theme.content.usual.disabled};
      cursor: not-allowed;
    `}

  [data-label] {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  [data-check] {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
    flex-shrink: 0;
  }

  /* Другорядний текст праворуч (Figma: Label у trailing-box) — не фарбується вибором. */
  [data-hint] {
    flex-shrink: 0;
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.regular)};
  }
`;

/** Типовий пошук: без урахування регістру, за входженням у назву. */
export const matchOption = (option: ListOption, query: string) => option.label.toLowerCase().includes(query.trim().toLowerCase());

/**
 * Figma: select-dropdown header — пошук (px 12, згори 12), під ним additional-text, між ними 12px.
 * Під шапкою лінія, якщо далі список; над порожнім станом — без лінії, відступ 12px.
 */
const Header = styled.div<{ $divider: boolean }>`
  display: grid;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['12']}`};
  ${({ $divider, theme }) => $divider && css`box-shadow: inset 0 -1px 0 ${theme.border.usual['w-base']};`}
`;

/** Figma: additional-text — text/S-12 base, accent. */
const Hint = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

interface ListSearchProps {
  inputRef: RefObject<HTMLInputElement | null>;
  query: string;
  onQueryChange: (query: string) => void;
  /** Пропси з useListbox().searchProps(). */
  comboboxProps: ReturnType<ReturnType<typeof useListbox>['searchProps']>;
  placeholder: string;
  label: string;
  hint?: ReactNode;
  /** Є рядки під шапкою — тоді лінія. */
  divider: boolean;
}

/** Шапка списку: пошук і підпис. Figma: select-dropdown `👀 search`, `👀 additional-text`. */
export function ListSearch({ inputRef, query, onQueryChange, comboboxProps, placeholder, label, hint, divider }: ListSearchProps) {
  // Клік по порожньому місцю шапки не забирає фокус з пошуку — інакше список закрився б.
  const keepFocus = (e: ReactMouseEvent<HTMLElement>) => {
    if (!(e.target as HTMLElement).closest('input, button')) e.preventDefault();
  };
  return (
    <Header $divider={divider} onMouseDown={keepFocus}>
      <SearchInput
        ref={inputRef}
        {...comboboxProps}
        aria-label={label}
        placeholder={placeholder}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
      />
      {hint && <Hint>{hint}</Hint>}
    </Header>
  );
}

/** Figma: select-dropdown empty=on — empty-state size=small замість списку. role="status" — скринрідер почує, що нічого не знайдено. */
export function ListEmpty({ title, subtitle }: { title: ReactNode; subtitle?: ReactNode }) {
  return <EmptyState size="small" role="status" title={title} subtitle={subtitle} onMouseDown={(e) => e.preventDefault()} />;
}

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;
