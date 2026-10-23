'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { NotificationIndicator } from '../NotificationIndicator/NotificationIndicator';
import { VisuallyHidden } from '../Select/listbox';

export interface TabBarItem {
  id: string;
  /** Figma: title. */
  label: string;
  /** Figma: icon-template — 24px. */
  icon: ReactNode;
  href: string;
  /** Figma: `👀 indicator` — червона крапка на іконці. */
  indicator?: boolean;
  /** Текст для скринрідера, коли є крапка: «Є нові бонуси». */
  indicatorLabel?: string;
}

export interface TabBarProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  items: TabBarItem[];
  /** Поточний розділ (aria-current="page"). */
  value?: string;
  /** Клік по вкладці — для навігації без перезавантаження (router.push); href лишається для відкриття в новій вкладці. */
  onSelect?: (id: string, e: MouseEvent<HTMLAnchorElement>) => void;
  /** Назва навігації для скринрідера. */
  'aria-label'?: string;
}

/**
 * Figma: _global-navigation/branching-platform — фон surface/sunken-2, лінія згори border/usual/base;
 * вкладки ділять ширину порівну. Знизу — відступ безпечної зони iPhone (у Figma — time-bar для android / iOS).
 */
const Root = styled.nav`
  display: flex;
  padding-bottom: env(safe-area-inset-bottom);
  border-top: 1px solid ${({ theme }) => theme.border.usual.base};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
`;

/** Figma: _global-navigation/top-bar--tab — відступ 4px згори й знизу, іконка 24px над підписом caption 10; selected — brand, інакше regular. */
const Tab = styled.a<{ $selected: boolean }>`
  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 0;
  padding: ${({ theme }) => theme.size['4']} 0;
  color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : theme.content.usual.regular)};
  font: ${({ theme }) => theme.typography.caption['10-base']};
  text-decoration: none;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  [data-label] {
    max-width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
`;

/** Figma: icon-indicator — 24px, крапка 8px у правому верхньому куті. */
const Icon = styled.span`
  position: relative;
  display: inline-flex;
  width: ${({ theme }) => theme.size['24']};
  height: ${({ theme }) => theme.size['24']};

  & > svg {
    width: 100%;
    height: 100%;
  }

  & > [data-dot] {
    position: absolute;
    top: 0;
    right: 0;
  }
`;

/** Нижня панель навігації мобільного вебу. Figma: «🧩 Components» → global-navigation/tab-bar (9032:2511). */
export function TabBar({ items, value, onSelect, 'aria-label': ariaLabel = 'Головна навігація', ...rest }: TabBarProps) {
  return (
    <Root aria-label={ariaLabel} {...rest}>
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <Tab key={item.id} href={item.href} aria-current={selected ? 'page' : undefined} $selected={selected} onClick={(e) => onSelect?.(item.id, e)}>
            <Icon>
              <span aria-hidden style={{ display: 'contents' }}>
                {item.icon}
              </span>
              {item.indicator && <NotificationIndicator data-dot />}
            </Icon>
            <span data-label>{item.label}</span>
            {/* Скринрідер чує спершу назву вкладки, потім — що є нове: «Акції, є нові акції». */}
            {item.indicator && item.indicatorLabel && <VisuallyHidden>, {item.indicatorLabel}</VisuallyHidden>}
          </Tab>
        );
      })}
    </Root>
  );
}
