'use client';

import { autoUpdate, flip, offset, shift, useFloating, type Placement } from '@floating-ui/react-dom';
import { cloneElement, useEffect, useId, useState, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { ListCell } from '../ListCell/ListCell';

export interface ContextMenuItem {
  /** Figma: title. */
  label: string;
  /** Figma: `👀 icon-left` — іконка 24px. */
  icon?: ReactNode;
  /** Figma: `👀 icon-right` — іконка 16px праворуч. */
  trailingIcon?: ReactNode;
  /** Figma: `👀 label` — сірий підпис праворуч (гаряча клавіша, кількість). */
  hint?: ReactNode;
  /** Figma: `👀 arrow` — стрілка ›, що пункт веде далі. */
  chevron?: boolean;
  /** Поточний вибір — заголовок брендового кольору. */
  selected?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface ContextMenuProps {
  /** Кнопка, що відкриває меню. Отримує aria-haspopup, aria-expanded і обробник кліку. */
  children: ReactElement<{ onClick?: (e: unknown) => void; 'aria-haspopup'?: string; 'aria-expanded'?: boolean; 'aria-controls'?: string }>;
  /** Figma: slot — пункти меню. */
  items: ContextMenuItem[];
  /** Figma: ширина 220px (state=-) або ширша (state2, 301px) — будь-яке CSS-значення. */
  width?: CSSProperties['width'];
  /** Де відкривати відносно кнопки. */
  placement?: Placement;
  /** Назва меню для скринрідера. */
  'aria-label'?: string;
}

/** Figma: context-menu — тінь shadow-floating, заокруглення 4px, пункти list-cell/context з лінією між ними. */
const Panel = styled.div`
  position: fixed;
  z-index: 1000;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.s};
  box-shadow: ${({ theme }) => theme.shadow.floating};

  & > * {
    width: 100%;
  }
`;

/**
 * Контекстне меню. Figma: «🧩 Components» → context-menu (21593:212), пункти — list-cell/context-menu.
 * Поведінка WAI-ARIA menu button: стрілки й Home / End ходять пунктами, Enter вибирає, Escape і клік поза меню закривають,
 * фокус повертається на кнопку.
 */
export function ContextMenu({ children, items, width = 'calc(var(--size-40) * 5 + var(--size-20))', placement = 'bottom-start', 'aria-label': ariaLabel }: ContextMenuProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const [reference, setReference] = useState<HTMLSpanElement | null>(null);
  const [floating, setFloating] = useState<HTMLDivElement | null>(null);
  const { floatingStyles } = useFloating({
    open,
    elements: { reference, floating },
    placement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [offset(4), flip(), shift({ padding: 8 })],
  });

  const enabled = () => [...(floating?.querySelectorAll<HTMLElement>('[role="menuitem"]:not(:disabled)') ?? [])];

  const close = (returnFocus = true) => {
    setOpen(false);
    if (returnFocus) reference?.querySelector<HTMLElement>('button, a, [tabindex]')?.focus();
  };

  // Відкрили — фокус на перший доступний пункт.
  useEffect(() => {
    if (open && floating) enabled()[0]?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, floating]);

  // Клік поза меню й кнопкою закриває без повернення фокусу.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!floating?.contains(target) && !reference?.contains(target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open, floating, reference]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = enabled();
    const index = list.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => {
      e.preventDefault();
      list[(i + list.length) % list.length]?.focus();
    };
    switch (e.key) {
      case 'ArrowDown':
        return go(index + 1);
      case 'ArrowUp':
        return go(index - 1);
      case 'Home':
        return go(0);
      case 'End':
        return go(list.length - 1);
      case 'Escape':
        e.preventDefault();
        return close();
      case 'Tab':
        return close(false);
    }
  };

  const trigger = cloneElement(children, {
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: (e: unknown) => {
      children.props.onClick?.(e);
      setOpen(!open);
    },
  });

  return (
    <>
      <span ref={setReference} style={{ display: 'inline-flex' }}>
        {trigger}
      </span>
      {open &&
        createPortal(
          <Panel ref={setFloating} id={menuId} role="menu" aria-label={ariaLabel} style={{ ...floatingStyles, width }} onKeyDown={onKeyDown}>
            {items.map((item, i) => (
              <ListCell
                key={item.label}
                role="menuitem"
                tabIndex={-1}
                title={item.label}
                icon={item.icon}
                trailingIcon={item.trailingIcon}
                label={item.hint}
                chevron={item.chevron}
                selected={item.selected}
                disabled={item.disabled}
                divider={i < items.length - 1}
                onClick={() => {
                  item.onSelect?.();
                  close();
                }}
              />
            ))}
          </Panel>,
          // У модалці (<dialog> у верхньому шарі) — всередину неї, інакше меню опиниться під вікном.
          reference?.closest('dialog') ?? document.body,
        )}
    </>
  );
}
