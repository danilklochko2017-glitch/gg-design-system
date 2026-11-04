'use client';

import type { ButtonHTMLAttributes, KeyboardEvent, ReactNode } from 'react';
import styled, { css, type DefaultTheme } from 'styled-components';
import type { TaskStatus } from '@/core/flows';

// Спільне оформлення оточення прототипів — індексу /core і студії: темний режим shadcn/ui з DESIGN.md дизайнера,
// шрифт Geist, «пігулки» 18 для кнопок, полів і бейджів, 24 — для карток, акцент — помаранчевий GGBET (токен бренду).
// Це не дизайн-система продукту: нейтральні відтінки нижче — палітра оточення, зібрана тут, а екрани прототипів — на @gg/ui.

/** Нейтральна палітра оточення — темний режим shadcn/ui. Акцент — лише theme.bg.action.brand / content.usual.brand. */
export const ui = {
  background: '#0a0a0a',
  card: '#171717',
  muted: '#262626',
  border: 'rgba(255, 255, 255, 0.1)',
  borderStrong: 'rgba(255, 255, 255, 0.16)',
  foreground: '#fafafa',
  mutedForeground: '#a1a1a1',
} as const;

export const geist = `'Geist', 'Inter', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif`;
export const geistMono = `'Geist Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;

/** Ледь помітна висота картки: контур 1px + легка тінь (як у DESIGN.md, для темного тла). */
export const cardShadow = '0 0 0 1px rgba(0, 0, 0, 0.2), 0 1px 3px rgba(0, 0, 0, 0.4), 0 1px 2px -1px rgba(0, 0, 0, 0.4)';

export const focus = css`
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.content.usual.brand};
    outline-offset: 2px;
  }
`;

/** Лого GGBET — копія ассета бібліотеки (packages/ui/src/assets/logo/gg.svg, 82 × 32), бо @gg/ui ассети не експортує. */
export const LOGO_SRC = '/logo-ggbet.svg';

/** Колір стану задачі: маркер теми (у роботі — info, на рев'ю — warning, готово — success). */
export const dotColor: Record<TaskStatus, 'info' | 'warning' | 'neutral' | 'success'> = { 'in-progress': 'info', review: 'warning', paused: 'neutral', done: 'success' };

/** Колір стану: у роботі — синій, на рев'ю — жовтий, на паузі — сірий (маркер neutral у темі майже білий), готово — зелений. */
export const statusColor = (theme: DefaultTheme, status: TaskStatus) => (status === 'paused' ? ui.mutedForeground : theme.bg.marker.feedback[dotColor[status]]);

/** Крапка стану задачі. */
export const Dot = styled.span<{ $status: TaskStatus }>`
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ theme, $status }) => statusColor(theme, $status)};
`;

/** Вкладки — сіра доріжка-пігулка, активна вкладка — картка поверх неї. */
export const TabsList = styled.div`
  display: inline-flex;
  gap: 4px;
  padding: 4px;
  border-radius: 18px;
  background: ${ui.muted};
`;

export const Tab = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 14px;
  border: 0;
  border-radius: 14px;
  background: ${({ $active }) => ($active ? ui.background : 'transparent')};
  box-shadow: ${({ $active }) => ($active ? `inset 0 0 0 1px ${ui.border}` : 'none')};
  color: ${({ $active }) => ($active ? ui.foreground : ui.mutedForeground)};
  font: 500 14px / 1 ${geist};
  white-space: nowrap;
  cursor: pointer;
  transition: color 0.15s, background 0.15s;

  &:hover {
    color: ${ui.foreground};
  }

  ${focus};
`;

/** Лічильник: на активному — помаранчевий текст на прозорій помаранчевій підкладці, на неактивному — сірий. */
export const Count = styled.span<{ $active: boolean }>`
  display: inline-grid;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 10px;
  background: ${({ theme, $active }) => ($active ? theme.bg.action['o-active'] : ui.background)};
  color: ${({ theme, $active }) => ($active ? theme.content.usual.brand : ui.mutedForeground)};
  font: 500 12px / 1 ${geist};
  font-variant-numeric: tabular-nums;
  transition: background 0.15s, color 0.15s;
`;

/**
 * Перемикач режимів — вкладки-пігулки (WAI-ARIA tabs): стрілки ліво / право перемикають і переводять фокус.
 * Для двох-трьох режимів: Кроки / Дошка, Desktop / Mobile.
 */
export function Segmented<T extends string>({ items, value, onChange, label }: { items: { value: T; label: ReactNode }[]; value: T; onChange: (value: T) => void; label: string }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const i = items.findIndex((it) => it.value === value);
    const next = items[(i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length]!;
    onChange(next.value);
    e.currentTarget.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus();
  };
  return (
    <TabsList role="tablist" aria-label={label} onKeyDown={onKey}>
      {items.map((it) => (
        <Tab key={it.value} type="button" role="tab" data-value={it.value} aria-selected={it.value === value} tabIndex={it.value === value ? 0 : -1} $active={it.value === value} onClick={() => onChange(it.value)}>
          {it.label}
        </Tab>
      ))}
    </TabsList>
  );
}

/** Кнопка-пігулка оточення: ghost (лише іконка / текст), outline (тонкий контур) чи primary (помаранчева заливка). */
export const PillButton = styled.button<{ $variant?: 'ghost' | 'outline' | 'primary'; $icon?: boolean }>`
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 32px;
  height: 32px;
  padding: 0 ${({ $icon }) => ($icon ? 0 : '12px')};
  border: 0;
  border-radius: 16px;
  background: transparent;
  color: ${ui.mutedForeground};
  font: 500 14px / 1 ${geist};
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, box-shadow 0.15s;

  svg {
    width: 18px;
    height: 18px;
  }

  &:hover:not(:disabled) {
    background: ${ui.muted};
    color: ${ui.foreground};
  }

  &:disabled {
    opacity: 0.35;
    cursor: default;
  }

  /* Увімкнений перемикач (нотатки) — світлий на сірому. */
  &[aria-pressed='true'] {
    background: ${ui.muted};
    color: ${ui.foreground};
  }

  ${({ $variant }) =>
    $variant === 'outline' &&
    css`
      box-shadow: inset 0 0 0 1px ${ui.border};
      color: ${ui.foreground};
    `}

  ${({ $variant, theme }) =>
    $variant === 'primary' &&
    css`
      &,
      &[aria-pressed='true'],
      &:hover:not(:disabled) {
        background: ${theme.bg.action.brand};
        color: ${ui.foreground};
      }
    `}

  ${focus};
`;

/** Кнопка-іконка з підказкою в title (без спливаючих карток). */
export function IconButton({ icon, label, ...rest }: { icon: ReactNode; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <PillButton type="button" $icon aria-label={label} title={label} {...rest}>
      {icon}
    </PillButton>
  );
}

/*
 * Панель інструментів як у Figma — плаває над прототипом, тож має виділятися: світліший блок з контуром і глибокою тінню,
 * кнопки-квадрати 40 із радіусом 10, іконки 22 світлі; увімкнений інструмент — заливка бренду; групи розділені рискою,
 * права група — у власній темнішій «кишені».
 */
export const Toolbox = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
  border-radius: 16px;
  background: ${ui.muted};
  box-shadow:
    inset 0 0 0 1px ${ui.borderStrong},
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 12px 32px rgba(0, 0, 0, 0.6),
    0 2px 6px rgba(0, 0, 0, 0.4);
`;

export const ToolDivider = styled.span`
  width: 1px;
  height: 24px;
  margin: 0 6px;
  background: ${ui.borderStrong};
`;

/** Права «кишеня» панелі — темніша підкладка для посилань. */
export const ToolPocket = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-left: 6px;
  padding: 3px;
  border-radius: 12px;
  background: ${ui.card};
`;

export const ToolButton = styled.button<{ $on?: boolean }>`
  position: relative;
  display: inline-grid;
  flex: none;
  place-items: center;
  min-width: 40px;
  height: 40px;
  padding: 0 8px;
  border: 0;
  border-radius: 10px;
  background: ${({ theme, $on }) => ($on ? theme.bg.action.brand : 'transparent')};
  color: ${ui.foreground};
  cursor: pointer;
  transition: background 0.15s, color 0.15s;

  svg {
    width: 22px;
    height: 22px;
  }

  &:hover:not(:disabled) {
    background: ${({ theme, $on }) => ($on ? theme.bg.action.brand : 'rgba(255, 255, 255, 0.08)')};
  }

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }

  ${focus};
`;

/** Посилання в «кишені» — тієї ж висоти, що й кнопки панелі, з текстом. */
export const ToolLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  color: ${ui.foreground};
  font: 500 14px / 1 ${geist};
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.15s;

  &:hover {
    background: ${ui.muted};
  }

  ${focus};

  svg {
    width: 16px;
    height: 16px;
  }
`;

/** Лічильник на кнопці панелі (коментарі) — маленька пігулка в куті; є нові — помаранчева. */
export const ToolBadge = styled.span<{ $fresh?: boolean }>`
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: ${({ theme, $fresh }) => ($fresh ? theme.bg.action.brand : ui.foreground)};
  box-shadow: 0 0 0 2px ${ui.muted};
  color: ${({ $fresh }) => ($fresh ? ui.foreground : ui.background)};
  font: 600 11px / 18px ${geist};
  text-align: center;
`;

/** Позначка нових коментарів — помаранчева крапка з темним обідком. */
export const NewDot = styled.span`
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.action.brand};
  box-shadow: 0 0 0 2px ${ui.background};
`;

/** Посилання Jira / Figma — контурна кнопка-пігулка. */
export const OutLink = styled.a`
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 10px;
  border-radius: 18px;
  box-shadow: inset 0 0 0 1px ${ui.border};
  color: ${ui.foreground};
  font: 500 13px / 1 ${geist};
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.15s;

  &:hover {
    background: ${ui.muted};
  }

  ${focus};

  svg {
    width: 14px;
    height: 14px;
  }
`;

/** Поле оточення: сіра пігулка, у фокусі — тонке помаранчеве кільце. */
export const fieldCss = css`
  width: 100%;
  padding: 10px 14px;
  border: 0;
  border-radius: 18px;
  outline: 0;
  background: ${ui.muted};
  box-shadow: inset 0 0 0 1px transparent;
  color: ${ui.foreground};
  font: 400 14px / 1.43 ${geist};
  transition: box-shadow 0.15s;

  &::placeholder {
    color: ${ui.mutedForeground};
  }

  &:focus-visible {
    box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual.brand};
  }
`;
