'use client';

import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';

export type SwitchSize = 'lg' | 'md';

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Figma: tumbler/size-L (44×24) або size-M (28×16). */
  size?: SwitchSize;
  /** Підпис праворуч. Без підпису обов'язковий aria-label. */
  label?: ReactNode;
}

const sizes = {
  lg: css`width: calc(${({ theme }) => theme.size['22']} * 2); height: ${({ theme }) => theme.size['24']};`,
  md: css`width: calc(${({ theme }) => theme.size['14']} * 2); height: ${({ theme }) => theme.size['16']};`,
};

// Figma: доріжка 44×24 / 28×16, повзунок 20 / 12, відступ від краю 2px. Значення — у пікселях макета (viewBox).
const geometry = {
  lg: { width: 44, height: 24, r: 10 },
  md: { width: 28, height: 16, r: 6 },
};

const Track = styled.span<{ $size: SwitchSize }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  ${({ $size }) => sizes[$size]}
  border-radius: ${({ theme }) => theme.size['12']};
  /* Figma: «➕ request/elev/500» — у код не вивантажували, це та сама палітра grey/500. */
  background: ${({ theme }) => theme.color.palette.grey['500']};
  transition: background 0.15s;

  /* Повзунок — коло в SVG на всю доріжку. Браузер округлює до пікселів лише рамку SVG, яка збігається з доріжкою,
     а саме коло малюється з субпіксельною точністю — тож за дробового масштабу (Windows 125%, 150%) воно не з'їжджає. */
  svg {
    width: 100%;
    height: 100%;
    overflow: visible;
  }

  circle {
    fill: ${({ theme }) => theme.bg.action['raised-10']};
    transition: cx 0.15s;
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    circle {
      transition: none;
    }
  }
`;

const Root = styled.label<{ $size: SwitchSize; $disabled: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.accent)};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};

  input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    opacity: 0;
  }

  input:checked + ${Track} {
    background: ${({ theme }) => theme.bg.marker.feedback.success};
  }

  /* Увімкнено — коло біля правого краю з тим самим відступом 2px. Рухаємо центр (cx), а не transform:
     transform виносить коло в окремий шар, який браузер за дробового масштабу (90%, 125%) округлює інакше, ніж доріжку, — коло з'їжджає вниз. */
  input:checked + ${Track} circle {
    cx: ${({ $size }) => geometry[$size].width - geometry[$size].r - 2}px;
  }

  /* Figma: tumbler size-L selected=disable — темна доріжка, сірий повзунок. */
  input:disabled + ${Track} {
    background: ${({ theme }) => theme.bg.action['raised-3']};
  }

  input:disabled + ${Track} circle {
    fill: ${({ theme }) => theme.color.palette.grey['500']};
  }

  /* У Figma немає — видимий фокус для клавіатури. */
  input:focus-visible + ${Track} {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/**
 * Перемикач (тумблер). Figma: Selection Controls → selection-controls/tumbler size-L (9125:216) і size-M (9125:217).
 * Нативний checkbox з role="switch": клавіатура (Space) і скринрідер працюють як слід.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ size = 'lg', label, disabled = false, className, ...rest }, ref) {
  const { width, height, r } = geometry[size];
  return (
    <Root $size={size} $disabled={disabled} className={className}>
      <input ref={ref} type="checkbox" role="switch" disabled={disabled} {...rest} />
      <Track $size={size} aria-hidden>
        <svg viewBox={`0 0 ${width} ${height}`}>
          <circle cx={r + 2} cy={height / 2} r={r} />
        </svg>
      </Track>
      {label}
    </Root>
  );
});
