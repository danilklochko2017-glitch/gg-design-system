'use client';

import type { ChangeEvent, HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { ExpandedIcon, SearchIcon } from '../../icons/icons.generated';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import { SearchInput } from '../Input/SearchInput';
import { ListCellVertical } from '../ListCell/ListCellVertical';
import { Tabs, type TabItem } from '../Tabs/Tabs';

export interface SideMenuItem {
  id: string;
  label: string;
  /** Іконка 24px. */
  icon: ReactNode;
  href: string;
  /** Figma: `👀 counter` — кількість (ігор, подій) праворуч. Лише в розгорнутому меню. */
  counter?: number | string;
  /** Червоний бейдж «Live». */
  live?: boolean;
}

export interface SideMenuSection {
  /** Figma: layout/title-field — назва групи: «Фільтри», «Категорії». */
  title: string;
  items: SideMenuItem[];
}

export interface SideMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  /** Figma: state casino-collapsed / betting-hug — вузьке меню 80px: лише іконки й короткі підписи. */
  collapsed?: boolean;
  /** Кнопка згортання. Без обробника кнопки немає. */
  onCollapsedChange?: (collapsed: boolean) => void;
  collapseLabel?: string;
  expandLabel?: string;

  /** Пошук: у розгорнутому меню — поле, у згорнутому — кнопка-лупа. */
  showSearch?: boolean;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (value: string, e: ChangeEvent<HTMLInputElement>) => void;
  /** Клік по лупі в згорнутому меню; типово — розгорнути меню. */
  onSearchClick?: () => void;

  /** Figma: gamification-widget — банер під пошуком (розгорнуте меню). */
  widget?: ReactNode;
  /** Figma: gamification-widget-casino size=short — його вузька версія (згорнуте меню). */
  widgetCollapsed?: ReactNode;

  /** Figma: segment-control/horizontal (розгорнуте) і tabs-vertical (згорнуте): «Казино / Live», «Спорт / Кіберспорт». */
  tabs?: TabItem[];
  tab?: string;
  onTabChange?: (value: string) => void;
  tabsLabel?: string;

  /** Figma: slot-betting — над списками (наприклад, ContentBox з купонами). Лише в розгорнутому меню. */
  slotTop?: ReactNode;
  /** Figma: slot-betting-sports — під списками (наприклад, Accordion зі спортами). Лише в розгорнутому меню. */
  slotBottom?: ReactNode;

  /** Figma: list/menu-* — групи посилань. */
  sections?: SideMenuSection[];
  /** Поточний пункт (aria-current="page"). */
  value?: string;
  /** Вибір пункту — для навігації без перезавантаження (router.push); href лишається для нової вкладки. */
  onSelect?: (id: string, e: MouseEvent<HTMLAnchorElement>) => void;
  /** Назва навігації для скринрідера. */
  'aria-label'?: string;
}

/** Figma: sidemenu-main — колонка 280px (згорнуте — 80px); блоки через 16px. Верх (пошук і кнопка) стоїть, решта прокручується. */
const Root = styled.nav<{ $collapsed: boolean }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  width: ${({ theme, $collapsed }) => ($collapsed ? `calc(${theme.size['40']} * 2)` : `calc(${theme.size['40']} * 7)`)};
  max-height: 100%;
  min-height: 0;
`;

/** Figma: fix — у розгорнутому поле й кнопка в рядок через 8px, у згорнутому — дві кнопки 80px одна під одною через 12px. */
const Fix = styled.div<{ $collapsed: boolean }>`
  display: flex;
  flex-direction: ${({ $collapsed }) => ($collapsed ? 'column' : 'row')};
  flex-shrink: 0;
  gap: ${({ theme, $collapsed }) => ($collapsed ? theme.size['12'] : theme.size['8'])};

  & > :first-child:not(button) {
    flex: 1 1 auto;
    min-width: 0;
  }

  ${({ $collapsed }) =>
    $collapsed &&
    css`
      & > button {
        width: 100%;
      }
    `}
`;

/** Figma: scroll — смуга 4px bg/action/w-active; системна тонка смуга того ж кольору. */
const Scroll = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: ${({ theme }) => theme.bg.action['w-active']} transparent;
`;

/** Figma: content — таби, слоти й групи через 12px. */
const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
`;

/** Figma: list/menu — назва групи й список через 4px. */
const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
`;

/** Figma: layout/title-field — S-12, content/usual/regular. */
const SectionTitle = styled.h2`
  margin: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  white-space: nowrap;
  text-overflow: ellipsis;
`;

/** Figma: sidemenu/list-sidemenu, list/vertical — рядки через 1px, спільне заокруглення 8px. */
const Items = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  list-style: none;

  & > li {
    display: flex;
  }
`;

/**
 * Figma: sidemenu/list-cell/sidemenu-M — 40px, відступи 8/12, іконка 24 і назва M-14 через 8px, лічильник 10px праворуч.
 * Фон: default — bg/action/w-disabled (білий 4%), hover — w-active; selected — w-active, лінія 1px border/usual/brand
 * ліворуч усередину й брендова назва (іконка лишається білою).
 */
const Row = styled.a<{ $selected: boolean }>`
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  min-height: ${({ theme }) => theme.size['40']};
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['12']}`};
  background: ${({ theme, $selected }) => ($selected ? theme.bg.action['w-active'] : theme.bg.action['w-disabled'])};
  ${({ theme, $selected }) => $selected && css`box-shadow: inset 1px 0 0 ${theme.border.usual.brand};`}
  color: ${({ theme }) => theme.content.usual.accent};

  [data-label] {
    color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : 'inherit')};
  }
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.bg.action['w-active']};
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

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }

  [data-label] {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  [data-counter] {
    flex-shrink: 0;
    padding: ${({ theme }) => `${theme.size['2']} ${theme.size['4']}`};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
  }
`;

/** Вертикальні таби тягнуться на всю ширину вузького меню. */
const VerticalTabs = styled(Tabs)`
  width: 100%;
`;

/**
 * Бічне меню казино й ставок. Figma: «🧩 Components» → sidemenu-main (16248:7611), приклад — sidemenu/casino (18252:16422).
 * Розгорнуте (280px): пошук і кнопка згортання, банер, таби, слоти й групи посилань із лічильниками.
 * Згорнуте (80px): кнопки згортання й пошуку, вузький банер, вертикальні таби, плитки «іконка над текстом».
 */
export function SideMenu({
  collapsed = false,
  onCollapsedChange,
  collapseLabel = 'Згорнути меню',
  expandLabel = 'Розгорнути меню',
  showSearch = true,
  searchPlaceholder = 'Пошук',
  searchValue,
  onSearchChange,
  onSearchClick,
  widget,
  widgetCollapsed,
  tabs,
  tab,
  onTabChange,
  tabsLabel = 'Розділ',
  slotTop,
  slotBottom,
  sections = [],
  value,
  onSelect,
  'aria-label': ariaLabel = 'Бічне меню',
  ...rest
}: SideMenuProps) {
  const toggle = onCollapsedChange && (
    <Button
      variant="secondary"
      size="lg"
      icon={<ExpandedIcon />}
      aria-label={collapsed ? expandLabel : collapseLabel}
      aria-expanded={!collapsed}
      onClick={() => onCollapsedChange(!collapsed)}
    />
  );
  const search = showSearch &&
    (collapsed ? (
      <Button variant="secondary" size="lg" icon={<SearchIcon />} aria-label={searchPlaceholder} onClick={onSearchClick ?? (() => onCollapsedChange?.(false))} />
    ) : (
      <SearchInput placeholder={searchPlaceholder} aria-label={searchPlaceholder} value={searchValue} onChange={onSearchChange ? (e) => onSearchChange(e.target.value, e) : undefined} />
    ));

  return (
    <Root aria-label={ariaLabel} $collapsed={collapsed} {...rest}>
      {(toggle || search) && (
        <Fix $collapsed={collapsed}>
          {/* Figma: у розгорнутому спершу пошук, кнопка праворуч; у згорнутому кнопка згори. */}
          {collapsed ? (
            <>
              {toggle}
              {search}
            </>
          ) : (
            <>
              {search}
              {toggle}
            </>
          )}
        </Fix>
      )}
      <Scroll>
        {collapsed ? widgetCollapsed : widget}
        <Content>
          {tabs && tabs.length > 0 &&
            (collapsed ? (
              <VerticalTabs variant="segment-vertical" items={tabs} value={tab} onChange={onTabChange} aria-label={tabsLabel} />
            ) : (
              <Tabs variant="segment" items={tabs} value={tab} onChange={onTabChange} aria-label={tabsLabel} />
            ))}
          {!collapsed && slotTop}
          {sections.map((section) => (
            <Section key={section.title} aria-label={section.title}>
              <SectionTitle>{section.title}</SectionTitle>
              <Items>
                {section.items.map((item) => {
                  const selected = item.id === value;
                  const onClick = (e: MouseEvent<HTMLAnchorElement>) => onSelect?.(item.id, e);
                  return (
                    <li key={item.id}>
                      {collapsed ? (
                        // Повна назва — для скринрідера й підказки: у плитці вона обрізається трикрапкою.
                        <ListCellVertical icon={item.icon} label={item.label} title={item.label} href={item.href} selected={selected} live={item.live} onClick={onClick} />
                      ) : (
                        <Row href={item.href} aria-current={selected ? 'page' : undefined} $selected={selected} onClick={onClick}>
                          <span data-icon aria-hidden>
                            {item.icon}
                          </span>
                          <span data-label>{item.label}</span>
                          {item.live && (
                            <Badge variant="error" size="xxs">
                              Live
                            </Badge>
                          )}
                          {item.counter !== undefined && <span data-counter>{item.counter}</span>}
                        </Row>
                      )}
                    </li>
                  );
                })}
              </Items>
            </Section>
          ))}
          {!collapsed && slotBottom}
        </Content>
      </Scroll>
    </Root>
  );
}
