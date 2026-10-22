'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { ChevronBottomIcon } from '../../icons/icons.generated';
import { Counter } from '../Counter/Counter';

export type ChipSize = 'md' | 'sm';
export type ChipEffect = 'live' | 'brand';

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma: label. Без нього чип — лише іконка (icon-only), тоді потрібен aria-label. */
  label?: ReactNode;
  /** Figma: `👀 leading-icon` / icon — 20px у md, 16px у sm. */
  icon?: ReactNode;
  /** Figma: size — md-32 або sm-24. */
  size?: ChipSize;
  /** Figma: state=selected — світлий чип; для скрінрідера aria-pressed. */
  selected?: boolean;
  /** Figma: state=effect — світлова дуга біжить по контуру: live (трансляції) або brand. */
  effect?: ChipEffect;
  /** Figma: `👀 counter`. Лише з label. */
  counter?: number | string;
  /** Figma: `👀 notification` — червона крапка у правому верхньому куті. */
  notification?: boolean;
}

const sizes = {
  md: css`
    height: ${({ theme }) => theme.size['32']};
    min-width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
    padding: ${({ theme }) => `${theme.size['4']} ${theme.size['12']}`};
    --chip-icon: ${({ theme }) => theme.size['20']};
  `,
  sm: css`
    height: ${({ theme }) => theme.size['24']};
    min-width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
    padding: ${({ theme }) => `0 ${theme.size['8']}`};
    --chip-icon: ${({ theme }) => theme.size['16']};
  `,
};

/** Figma: icon-only — md 40×32 (мін.), sm 32×24. */
const iconOnlySizes = {
  md: css`
    min-width: ${({ theme }) => theme.size['40']};
    padding: ${({ theme }) => theme.size['4']};
  `,
  sm: css`
    min-width: 0;
    width: ${({ theme }) => theme.size['32']};
    padding: 0 ${({ theme }) => theme.size['4']};
  `,
};

/** Figma split chip: між текстом і шевроном 8px, мінімальної ширини немає. */
const splitStyles = css`
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
`;

const Root = styled.button<{ $size: ChipSize; $iconOnly: boolean; $selected: boolean; $split?: boolean }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  margin: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.xl};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  white-space: nowrap;
  cursor: pointer;
  ${({ $size }) => sizes[$size]}
  ${({ $size, $iconOnly }) => $iconOnly && iconOnlySizes[$size]}
  ${({ $split }) => $split && splitStyles}

  /* Figma: default — w-base, hover — w-active; selected — світлий, текст on-light. */
  ${({ $selected, theme }) =>
    $selected
      ? css`
          background: ${theme.bg.action.selected};
          color: ${theme.content.usual['on-light']};
          &:hover:not(:disabled) {
            background: ${theme.bg.action['selected-hover']};
          }
        `
      : css`
          background: ${theme.bg.action['w-base']};
          color: ${theme.content.usual.accent};
          &:hover:not(:disabled) {
            background: ${theme.bg.action['w-active']};
          }
        `}

  /* Figma: state=disabled — фон w-disabled, текст і іконка приглушені (hover не змінює вигляд). */
  &:disabled {
    background: ${({ theme }) => theme.bg.action['w-disabled']};
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  /* У Figma немає — видимий фокус для клавіатури (WCAG 2.4.7). */
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
    width: var(--chip-icon);
    height: var(--chip-icon);
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }

  /* Figma split chip: шеврон 20px в обох розмірах. */
  [data-chevron] {
    display: inline-flex;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }

  [data-chevron] > svg {
    width: 100%;
    height: 100%;
  }
`;

/** Figma: indicator/notification-indicator — 8px у правому верхньому куті чипа. */
const Notification = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  width: ${({ theme }) => theme.size['8']};
  height: ${({ theme }) => theme.size['8']};
  border-radius: 50%;
  background: ${({ theme }) => theme.content.marker.feedback.notification};
`;

const orbit = keyframes`
  to { transform: rotate(360deg); }
`;

/**
 * Figma: chip-effect--animation, кадри 1–4 — дуга обходить контур за годинниковою стрілкою.
 * Обертаємо конічний градієнт; рамку вирізає маска (контур 1px), заливка live — під нею.
 * Кольори live — з токена bg/marker/global/live (56% і 12%, як у Figma).
 * Кольору brand (#ffd9be, 24%) у токенах немає — літерал з Figma, див. INVENTORY.
 */
const effectColors = {
  live: css`
    --chip-effect-stroke: color-mix(in srgb, ${({ theme }) => theme.bg.marker.global.live} 56%, transparent);
    --chip-effect-fill: color-mix(in srgb, ${({ theme }) => theme.bg.marker.global.live} 12%, transparent);
  `,
  brand: css`
    --chip-effect-stroke: rgb(255 217 190 / 24%);
    --chip-effect-fill: transparent;
  `,
};

const Effect = styled.span<{ $effect: ChipEffect }>`
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
  ${({ $effect }) => effectColors[$effect]}

  &::before {
    content: '';
    position: absolute;
    /* Квадрат більший за чип, щоб при обертанні градієнт покривав усі кути. */
    top: 50%;
    left: 50%;
    width: 200%;
    aspect-ratio: 1;
    translate: -50% -50%;
    background: conic-gradient(from 270deg, transparent 0 60%, var(--chip-effect-fill) 80%, transparent 100%);
    animation: ${orbit} 2s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

const EffectStroke = styled.span`
  position: absolute;
  inset: 0;
  overflow: hidden;
  padding: 1px;
  border-radius: inherit;
  pointer-events: none;
  mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  mask-composite: exclude;

  &::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 200%;
    aspect-ratio: 1;
    translate: -50% -50%;
    background: conic-gradient(from 270deg, transparent 0 60%, var(--chip-effect-stroke) 80%, transparent 100%);
    animation: ${orbit} 2s linear infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

/**
 * Чип-фільтр або перемикач. Figma: «🧩 Components» → chips (8409:2388), ефект — chip-effect (26635:46469).
 * Вибраний стан передається скрінрідеру через aria-pressed.
 */
export function Chip({
  label,
  icon,
  size = 'md',
  selected = false,
  effect,
  counter,
  notification = false,
  type = 'button',
  ...rest
}: ChipProps) {
  const iconOnly = !label;
  return (
    <Root type={type} aria-pressed={selected} $size={size} $iconOnly={iconOnly} $selected={selected} {...rest}>
      <EffectLayer effect={effect} selected={selected} disabled={rest.disabled} />
      {icon && (
        <span data-icon aria-hidden>
          {icon}
        </span>
      )}
      {label}
      {!iconOnly && counter !== undefined && <Counter value={counter} size="xxs" variant={selected && !rest.disabled ? 'dark' : 'light'} />}
      {notification && <Notification aria-hidden />}
    </Root>
  );
}

/** Ефект малюється лише у звичайному стані: у Figma його немає на selected і disabled. */
function EffectLayer({ effect, selected, disabled }: { effect?: ChipEffect; selected: boolean; disabled?: boolean }) {
  if (!effect || selected || disabled) return null;
  return (
    <Effect $effect={effect} aria-hidden>
      <EffectStroke />
    </Effect>
  );
}

export interface SplitChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma: label — зазвичай вибране значення фільтра. */
  label: ReactNode;
  /** Figma: size — md-32 або sm-24. */
  size?: ChipSize;
  /** Figma: state=selected — значення вибрано, чип світлий. */
  selected?: boolean;
  /** Figma: state=state4 — ефект live (та сама дуга, що в Chip). */
  effect?: ChipEffect;
  /** Чи відкрите меню, яке відкриває чип (aria-expanded). */
  open?: boolean;
}

/**
 * Чип з шевроном, що відкриває список значень. Figma: «🧩 Components» → split chip (29006:10046).
 * Меню підключає застосунок; чип лише повідомляє стан через aria-expanded.
 */
export function SplitChip({ label, size = 'md', selected = false, effect, open = false, type = 'button', ...rest }: SplitChipProps) {
  return (
    <Root type={type} aria-haspopup="true" aria-expanded={open} $size={size} $iconOnly={false} $selected={selected} $split {...rest}>
      <EffectLayer effect={effect} selected={selected} disabled={rest.disabled} />
      {label}
      <span data-chevron aria-hidden>
        <ChevronBottomIcon />
      </span>
    </Root>
  );
}
