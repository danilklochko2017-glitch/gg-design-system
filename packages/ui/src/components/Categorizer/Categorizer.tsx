'use client';

import { useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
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
  /**
   * Вибрана категорія, якої немає в ряду (обрана, наприклад, у «Усі»). Показується закріпленою біля «Усі».
   * Категорію з ряду передавати не треба — вона закріплюється сама, коли виходить за край прокрутки.
   */
  selectedItem?: CategorizerItem;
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

  /* Ряд не розтягується: «Усі» стоїть одразу за категоріями; коли їх багато — ряд стискається й гортається. */
  & > :first-child {
    flex: 0 1 auto;
    min-width: 0;
  }
`;

const Row = styled.div`
  display: flex;
`;

/** Figma: all-button — закріплена категорія (selected-category=on) і «Усі» поруч, праворуч від ряду. */
const End = styled.div`
  display: flex;
  flex-shrink: 0;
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
export function Categorizer({ items, value, selectedItem, onChange, onShowAll, showAllLabel = 'Усі', liveLabel = 'LIVE', ...rest }: CategorizerProps) {
  const inRow = items.find((item) => item.id === value);
  const [selectedEl, setSelectedEl] = useState<HTMLElement | null>(null);
  const [outOfView, setOutOfView] = useState(false);

  // Figma: all-button selected-category=on — вибрана категорія закріплюється біля «Усі», коли в ряду її не видно.
  useEffect(() => {
    if (!selectedEl || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setOutOfView((entry?.intersectionRatio ?? 1) < 0.5), { threshold: [0, 0.5, 1] });
    observer.observe(selectedEl);
    return () => observer.disconnect();
  }, [selectedEl]);

  const pinned = inRow ? (outOfView ? inRow : undefined) : value !== undefined && selectedItem?.id === value ? selectedItem : undefined;

  const renderContent = (item: CategorizerItem) => (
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

  return (
    <Root {...rest}>
      <ScrollArea direction="horizontal" fade="s" arrows>
        <Row>
          {items.map((item) => {
            const selected = item.id === value;
            const ref = selected ? setSelectedEl : undefined;
            return item.href ? (
              <ItemLink key={item.id} ref={ref} href={item.href} aria-current={selected ? 'page' : undefined} $selected={selected} onClick={() => onChange?.(item.id)}>
                {renderContent(item)}
              </ItemLink>
            ) : (
              <ItemButton key={item.id} ref={ref} type="button" aria-pressed={selected} $selected={selected} onClick={() => onChange?.(item.id)}>
                {renderContent(item)}
              </ItemButton>
            );
          })}
        </Row>
      </ScrollArea>
      {(pinned || onShowAll) && (
        <End>
          {pinned &&
            // Закріплена копія вибраної категорії: з ряду — клік повертає ряд до неї; поза рядом — веде, як звичайний пункт.
            (inRow ? (
              <ItemButton type="button" $selected aria-label={`${pinned.label}: показати в ряду`} onClick={() => selectedEl?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })}>
                {renderContent(pinned)}
              </ItemButton>
            ) : pinned.href ? (
              <ItemLink href={pinned.href} aria-current="page" $selected>
                {renderContent(pinned)}
              </ItemLink>
            ) : (
              <ItemButton type="button" aria-pressed $selected>
                {renderContent(pinned)}
              </ItemButton>
            ))}
          {onShowAll && (
            <AllButton type="button" $selected={false} onClick={onShowAll}>
              <span data-icon aria-hidden>
                <MoreHorizontalIcon />
              </span>
              <span data-label>{showAllLabel}</span>
            </AllButton>
          )}
        </End>
      )}
    </Root>
  );
}
