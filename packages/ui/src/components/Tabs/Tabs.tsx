'use client';

import { useId, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { Counter } from '../Counter/Counter';
import { VisuallyHidden } from '../Select/listbox';

export type TabsVariant = 'default' | 'underline' | 'segment' | 'segment-stacked' | 'segment-vertical';
export type TabsSize = 'md' | 'sm';

export interface TabItem {
  /** Унікальне значення вкладки. */
  value: string;
  /** Figma: text. */
  label: ReactNode;
  /** Figma: `👀 counter` — число в «таблетці» праворуч. У segment-stacked лічильника немає. */
  counter?: number | string;
  /** Figma: `👀 icon-left` (лише segment, segment-stacked і segment-vertical) — іконка 24px. */
  icon?: ReactNode;
  disabled?: boolean;
  /** Вміст панелі під вкладками. Якщо не передано — компонент лише перемикач, панелі рендерить застосунок. */
  content?: ReactNode;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  items: TabItem[];
  /**
   * Figma: default — tab-group/default + tab/secondary; underline — tab-group/underline; segment — segment-control/horizontal;
   * segment-stacked — segment-control/horizontal-stacked; segment-vertical — tabs-vertical (лише іконки стовпчиком, назва — для скринрідера).
   */
  variant?: TabsVariant;
  /** Figma tab/secondary size: medium (36) / small (28). Лише для variant=default. */
  size?: TabsSize;
  /** Керований стан. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Назва групи для скринрідера, наприклад «Тип ставок». */
  'aria-label'?: string;
}

// ——— Контейнери (Figma: tab-group/*, segment-control/*) ———

const List = styled.div<{ $variant: TabsVariant }>`
  display: flex;
  flex-direction: ${({ $variant }) => ($variant === 'segment-vertical' ? 'column' : 'row')};
  gap: ${({ theme }) => theme.size['2']};

  ${({ $variant, theme }) => {
    switch ($variant) {
      case 'default':
        return css`
          padding: ${theme.size['2']};
          border-radius: ${theme.rounded.s};
          background: ${theme.bg.action.base};
        `;
      case 'underline':
        return css`
          padding: 0 ${theme.size['16']};
          /* Figma: лінія 1px знизу всередину (висота 32) — тінню, щоб не додавати висоти; лінія вибраної вкладки лягає поверх. */
          box-shadow: inset 0 -1px 0 ${theme.border.usual['w-sunken']};
        `;
      default:
        return css`
          padding: ${theme.size['2']};
          border-radius: ${theme.rounded.s};
          background: ${theme.bg.action['sunken-2']};
        `;
    }
  }}
`;

// ——— Вкладки (Figma: tab/secondary, tab/underline, tab/horizontal, tab/horizontal-stacked) ———

const Tab = styled.button<{ $variant: TabsVariant; $size: TabsSize }>`
  display: inline-flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: center;
  min-width: 0;
  margin: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  white-space: nowrap;
  cursor: pointer;

  &:disabled {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  [data-icon] svg {
    width: 100%;
    height: 100%;
  }

  ${({ $variant, $size, theme }) => {
    switch ($variant) {
      case 'default':
        return css`
          gap: ${$size === 'sm' ? theme.size['4'] : theme.size['8']};
          height: ${$size === 'sm' ? theme.size['28'] : `calc(${theme.size['32']} + ${theme.size['4']})`};
          padding: 0 ${$size === 'sm' ? theme.size['8'] : theme.size['10']};
          border-radius: ${theme.rounded.s};

          &:hover:not(:disabled),
          &[aria-selected='true'] {
            background: ${theme.bg.action['raised-3']};
          }
        `;
      case 'underline':
        return css`
          gap: ${theme.size['8']};
          height: ${theme.size['32']};
          padding: 0 ${theme.size['10']};
          /* Figma: selected — лінія 2px знизу брендового кольору, усередину. */
          box-shadow: inset 0 -2px 0 transparent;

          &[aria-selected='true'] {
            box-shadow: inset 0 -2px 0 ${theme.border.usual.brand};
          }
        `;
      default: {
        const stacked = $variant === 'segment-stacked';
        const vertical = $variant === 'segment-vertical';
        return css`
          flex-direction: ${stacked ? 'column' : 'row'};
          gap: ${stacked ? theme.size['2'] : theme.size['4']};
          /* Figma: segment-control-vertical — 40px, відступ 8px, лише іконка. */
          height: ${stacked ? `calc(${theme.size['40']} + ${theme.size['10']})` : vertical ? theme.size['40'] : `calc(${theme.size['32']} + ${theme.size['4']})`};
          padding: ${vertical ? theme.size['8'] : `${theme.size['4']} ${theme.size['8']}`};
          border-radius: ${theme.rounded.s};
          background: ${theme.bg.action['sunken-2']};
          color: ${theme.content.usual.regular};
          font: ${stacked ? theme.typography.caption['10-base'] : theme.typography.text['m-14-base']};

          &:hover:not(:disabled) {
            background: ${theme.bg.action['raised-1']};
            color: ${theme.content.usual.accent};
          }

          &[aria-selected='true'] {
            background: ${theme.bg.action.selected};
            color: ${theme.content.usual['on-light']};
          }

          &:disabled {
            background: transparent;
          }
        `;
      }
    }
  }}
`;

const Label = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`;

// Figma: у tab/secondary лічильник темний (sunken-3), в underline — світлий.
// У segment (tab/horizontal) він xs-20 і залежить від стану: вибрана — dark, вимкнена — ghost, решта — light.
const counterOf = (variant: TabsVariant, selected: boolean, disabled: boolean) => {
  if (variant === 'default') return { size: 'xxs', variant: 'dark' } as const;
  if (variant === 'underline') return { size: 'xxs', variant: 'light' } as const;
  return { size: 'xs', variant: selected ? 'dark' : disabled ? 'ghost' : 'light' } as const;
};

/**
 * Вкладки. Figma: «🧩 Components» → tab/* і tab-group/*, segment-control/*.
 * Шаблон WAI-ARIA tabs: стрілки ←/→, Home/End переходять між вкладками й одразу вибирають їх; Tab веде до панелі.
 */
export function Tabs({ items, variant = 'default', size = 'md', value: valueProp, defaultValue, onChange, ...rest }: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? items.find((i) => !i.disabled)?.value);
  const value = valueProp ?? inner;
  const baseId = useId();
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const hasPanels = items.some((i) => i.content !== undefined);

  const select = (next: string) => {
    if (valueProp === undefined) setInner(next);
    onChange?.(next);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const enabled = items.map((item, i) => ({ item, i })).filter(({ item }) => !item.disabled);
    const current = enabled.findIndex(({ item }) => item.value === value);
    const [prev, next] = variant === 'segment-vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    const target = { [next]: current + 1, [prev]: current - 1, Home: 0, End: enabled.length - 1 }[e.key];
    const found = target === undefined ? undefined : enabled[(target + enabled.length) % enabled.length];
    if (!found) return;
    e.preventDefault();
    select(found.item.value);
    tabsRef.current[found.i]?.focus();
  };

  return (
    <div>
      <List $variant={variant} role="tablist" aria-orientation={variant === 'segment-vertical' ? 'vertical' : undefined} onKeyDown={onKeyDown} {...rest}>
        {items.map((item, i) => {
          const selected = item.value === value;
          const counter = counterOf(variant, selected, Boolean(item.disabled));
          return (
            <Tab
              key={item.value}
              ref={(el) => {
                tabsRef.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.value}`}
              aria-selected={selected}
              aria-controls={hasPanels ? `${baseId}-panel-${item.value}` : undefined}
              tabIndex={selected ? 0 : -1}
              disabled={item.disabled}
              $variant={variant}
              $size={size}
              onClick={() => select(item.value)}
            >
              {item.icon && variant.startsWith('segment') && (
                <span data-icon aria-hidden>
                  {item.icon}
                </span>
              )}
              {variant === 'segment-vertical' ? <VisuallyHidden>{item.label}</VisuallyHidden> : <Label>{item.label}</Label>}
              {item.counter !== undefined && variant !== 'segment-stacked' && variant !== 'segment-vertical' && (
                <Counter value={item.counter} size={counter.size} variant={counter.variant} />
              )}
            </Tab>
          );
        })}
      </List>
      {hasPanels &&
        items.map((item) => (
          <div
            key={item.value}
            role="tabpanel"
            id={`${baseId}-panel-${item.value}`}
            aria-labelledby={`${baseId}-tab-${item.value}`}
            hidden={item.value !== value}
            tabIndex={0}
          >
            {item.content}
          </div>
        ))}
    </div>
  );
}
