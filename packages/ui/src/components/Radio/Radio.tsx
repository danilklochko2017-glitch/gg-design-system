'use client';

import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import styled, { css } from 'styled-components';

// Радіо — нативний input type=radio: стрілки між варіантами з однаковим name працюють «з коробки».

const hiddenInput = css`
  input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    opacity: 0;
  }
`;

/** Коло 16px. Figma: selection-controls/radio — обводка 2px усередину, у вибраного крапка 8px. */
const Dot = styled.span`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['16']};
  height: ${({ theme }) => theme.size['16']};
  border-radius: 50%;
  color: ${({ theme }) => theme.content.usual.accent};
  box-shadow: inset 0 0 0 2px currentColor;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    margin: auto;
    width: ${({ theme }) => theme.size['8']};
    height: ${({ theme }) => theme.size['8']};
    border-radius: 50%;
    background: currentColor;
    transform: scale(0);
  }
`;

const dotStates = css`
  input:checked ~ ${Dot} {
    color: ${({ theme }) => theme.content.usual.brand};
  }

  input:checked ~ ${Dot}::after {
    transform: scale(1);
  }

  &:hover input:not(:disabled) ~ ${Dot} {
    color: ${({ theme }) => theme.content.usual['brand-hover']};
  }

  input:disabled ~ ${Dot} {
    color: ${({ theme }) => theme.content.usual.disabled};
  }

  /* У Figma немає — видимий фокус для клавіатури. */
  input:focus-visible ~ ${Dot} {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

// ——— Radio ———

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Підпис праворуч. Без підпису обов'язковий aria-label. */
  label?: ReactNode;
  /** Другий рядок під підписом. */
  description?: ReactNode;
}

const Texts = styled.span`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  padding: calc(${({ theme }) => theme.size['2']} / 2) 0;
  min-width: 0;
`;

const Title = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Description = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

const Root = styled.label<{ $disabled: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['8']};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  ${hiddenInput}
  ${dotStates}

  ${({ $disabled, theme }) =>
    $disabled &&
    css`
      ${Title}, ${Description} {
        color: ${theme.content.usual.disabled};
      }
    `}
`;

/**
 * Радіокнопка. Figma: Selection Controls → selection-controls/radio (8480:5497).
 * Стани default / hover / disabled × selected on/off — з Figma. Підпис і опис — як у checkbox-widget.
 */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, description, disabled = false, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const baseId = id ?? autoId;
  // Назва — лише заголовок, опис — окремо: інакше скринрідер читає обидва рядки як назву.
  const titleId = label ? `${baseId}-title` : undefined;
  const descriptionId = description ? `${baseId}-description` : undefined;
  return (
    <Root $disabled={disabled} className={className}>
      <input ref={ref} id={id} type="radio" disabled={disabled} aria-labelledby={titleId}
        aria-describedby={descriptionId} {...rest} />
      <Dot aria-hidden />
      {(label || description) && (
        <Texts>
          {label && <Title id={titleId}>{label}</Title>}
          {description && <Description id={descriptionId}>{description}</Description>}
        </Texts>
      )}
    </Root>
  );
});

// ——— RadioCard ———

export interface RadioCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Figma: label. */
  label: ReactNode;
  /**
   * lg — 44, як radio-widget у Figma (відступи 12 / 24); md — 40, у ряд із полями (inputs/text 40), щоб висоти збігалися
   * (форма «Персональні дані»): відступи 10 / 12, як radio card у формі — радіо ближче до краю. Варіанта md у Figma поки немає — див. INVENTORY.
   */
  size?: 'lg' | 'md';
}

const Card = styled.label<{ $disabled: boolean; $size: 'lg' | 'md' }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['12']};
  min-height: ${({ theme, $size }) => ($size === 'md' ? theme.size['40'] : `calc(${theme.size['40']} + ${theme.size['4']})`)};
  padding: ${({ theme, $size }) => ($size === 'md' ? `${theme.size['10']} ${theme.size['12']}` : `${theme.size['12']} ${theme.size['24']}`)};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.action.base};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.accent)};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  ${hiddenInput}
  ${dotStates}

  /* Figma: hover=on — світліший фон. Колір радіо при наведенні не змінюється. */
  &:hover:not(:has(input:disabled)) {
    background: ${({ theme }) => theme.bg.action['raised-3']};
  }

  &:hover input:not(:disabled):not(:checked) ~ ${Dot} {
    color: ${({ theme }) => theme.content.usual.accent};
  }

  &:hover input:checked:not(:disabled) ~ ${Dot} {
    color: ${({ theme }) => theme.content.usual.brand};
  }
`;

/** Підпис картки займає вільне місце — радіо притиснуте до правого краю. */
const CardLabel = styled.span`
  flex: 1;
  min-width: 0;
`;

/**
 * Радіо-картка: текст ліворуч, радіо праворуч на плашці. Figma: Selection Controls → selection-controls/radio-widget (9865:1165),
 * як radio card у формі «Personal information».
 */
export const RadioCard = forwardRef<HTMLInputElement, RadioCardProps>(function RadioCard({ label, disabled = false, size = 'lg', className, ...rest }, ref) {
  return (
    <Card $disabled={disabled} $size={size} className={className}>
      <input ref={ref} type="radio" disabled={disabled} {...rest} />
      <CardLabel>{label}</CardLabel>
      <Dot aria-hidden />
    </Card>
  );
});
