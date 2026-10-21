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
  lg: { track: css`width: calc(${({ theme }) => theme.size['22']} * 2); height: ${({ theme }) => theme.size['24']};`, knob: css`${({ theme }) => theme.size['20']}` },
  md: { track: css`width: calc(${({ theme }) => theme.size['14']} * 2); height: ${({ theme }) => theme.size['16']};`, knob: css`${({ theme }) => theme.size['12']}` },
};

const Track = styled.span<{ $size: SwitchSize }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  ${({ $size }) => sizes[$size].track}
  border-radius: ${({ theme }) => theme.size['12']};
  /* Figma: «➕ request/elev/500» — у код не вивантажували, це та сама палітра grey/500. */
  background: ${({ theme }) => theme.color.palette.grey['500']};
  transition: background 0.15s;

  &::after {
    content: '';
    position: absolute;
    /* Figma: відступ повзунка від краю — 2px. По вертикалі — центрування, а не top: так зазори рівні за будь-якого масштабу екрана. */
    top: 0;
    bottom: 0;
    margin: auto 0;
    left: ${({ theme }) => theme.size['2']};
    width: ${({ $size }) => sizes[$size].knob};
    height: ${({ $size }) => sizes[$size].knob};
    border-radius: 50%;
    background: ${({ theme }) => theme.bg.action['raised-10']};
    transition: left 0.15s;
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    &::after {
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

  /* Увімкнено — притискаємо до правого краю тим самим відступом 2px, що й ліворуч.
     Через 100% доріжки, а не фіксований зсув: інакше за дробового масштабу (Windows 125%, 150%) повзунок з'їжджає на 1px. */
  input:checked + ${Track}::after {
    left: calc(100% - ${({ $size }) => sizes[$size].knob} - ${({ theme }) => theme.size['2']});
  }

  /* Figma: tumbler size-L selected=disable — темна доріжка, сірий повзунок. */
  input:disabled + ${Track} {
    background: ${({ theme }) => theme.bg.action['raised-3']};
  }

  input:disabled + ${Track}::after {
    background: ${({ theme }) => theme.color.palette.grey['500']};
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
  return (
    <Root $size={size} $disabled={disabled} className={className}>
      <input ref={ref} type="checkbox" role="switch" disabled={disabled} {...rest} />
      <Track $size={size} aria-hidden />
      {label}
    </Root>
  );
});
