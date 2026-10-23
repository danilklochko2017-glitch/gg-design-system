'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { MoreHorizontalIcon } from '../../icons/icons.generated';
import { Badge } from '../Badge/Badge';
import { ScrollArea } from '../ScrollArea/ScrollArea';

export interface CategorizerItem {
  id: string;
  /** Figma: label. */
  label: string;
  /** Figma: icon — 24px. */
  icon: ReactNode;
  /** Посилання на розділ; без нього пункт — кнопка. */
  href?: string;
  /** Figma: `👀 notification` — бейдж LIVE у правому верхньому куті. */
  live?: boolean;
}

export interface CategorizerProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  items: CategorizerItem[];
  /** Вибрана категорія (aria-current / aria-pressed). */
  value?: string;
  onChange?: (id: string) => void;
  /** Figma: all-button — «Усі» праворуч за роздільником. З'являється, коли передано обробник. */
  onShowAll?: () => void;
  showAllLabel?: string;
  liveLabel?: string;
  /** Назва навігації для скринрідера: «Категорії ігор». */
  'aria-label': string;
}

/**
 * Figma: categorizer/item — ширина й висота з токенів categorizer (mobile 56×56, з md 78×64), відступ згори categorizer/padding-top,
 * іконка над підписом через 4px; hover — підпис brand-hover; selected — підпис і іконка brand, лінія 1px brand знизу.
 */
const itemStyles = css<{ $selected: boolean }>`
  position: relative;
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  width: ${({ theme }) => theme.categorizer.width};
  height: ${({ theme }) => theme.categorizer.height};
  padding: ${({ theme }) => `${theme.categorizer['padding-top']} ${theme.size['4']} ${theme.size['4']}`};
  border: 0;
  background: none;
  color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.categorizer};
  text-decoration: none;
  cursor: pointer;
  ${({ $selected, theme }) => $selected && css`box-shadow: inset 0 -1px 0 ${theme.border.usual.brand};`}

  &:hover {
    color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : theme.content.usual['brand-hover'])};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  [data-icon] {
    display: inline-flex;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }

  [data-label] {
    max-width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  /* Figma: live-badge — праворуч зверху, 4px від краю. */
  [data-live] {
    position: absolute;
    top: ${({ theme }) => theme.size['4']};
    right: ${({ theme }) => theme.size['4']};
  }
`;

const ItemLink = styled.a<{ $selected: boolean }>`
  ${itemStyles}
`;

const ItemButton = styled.button<{ $selected: boolean }>`
  ${itemStyles}
`;

const Root = styled.nav`
  display: flex;
  align-items: stretch;
  min-width: 0;

  & > :first-child {
    flex: 1;
  }
`;

const Row = styled.div`
  display: flex;
`;

/** Figma: all-button — відступи 8px з боків, роздільник 1px × 40px border/usual/base ліворуч. */
const AllButton = styled(ItemButton)`
  width: auto;
  padding-inline: ${({ theme }) => theme.size['8']};

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    height: ${({ theme }) => theme.size['40']};
    border-left: 1px solid ${({ theme }) => theme.border.usual.base};
    transform: translateY(-50%);
  }
`;

/**
 * Рядок категорій (види спорту, розділи казино). Figma: «🧩 Components» → categorizer (29394:1265),
 * categorizer/item (8416:1400), all-button (24588:1229). Ряд гортається; стрілки й затухання — з того боку, де ще є категорії.
 */
export function Categorizer({ items, value, onChange, onShowAll, showAllLabel = 'Усі', liveLabel = 'LIVE', ...rest }: CategorizerProps) {
  return (
    <Root {...rest}>
      <ScrollArea direction="horizontal" fade="s" arrows>
        <Row>
          {items.map((item) => {
            const selected = item.id === value;
            const content = (
              <>
                <span data-icon aria-hidden>
                  {item.icon}
                </span>
                <span data-label>{item.label}</span>
                {item.live && (
                  <span data-live>
                    <Badge variant="error" size="xxs">
                      {liveLabel}
                    </Badge>
                  </span>
                )}
              </>
            );
            return item.href ? (
              <ItemLink key={item.id} href={item.href} aria-current={selected ? 'page' : undefined} $selected={selected} onClick={() => onChange?.(item.id)}>
                {content}
              </ItemLink>
            ) : (
              <ItemButton key={item.id} type="button" aria-pressed={selected} $selected={selected} onClick={() => onChange?.(item.id)}>
                {content}
              </ItemButton>
            );
          })}
        </Row>
      </ScrollArea>
      {onShowAll && (
        <AllButton type="button" $selected={false} onClick={onShowAll}>
          <span data-icon aria-hidden>
            <MoreHorizontalIcon />
          </span>
          <span data-label>{showAllLabel}</span>
        </AllButton>
      )}
    </Root>
  );
}
