'use client';

import { useId, type MouseEvent, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { ChevronRightIcon } from '../../icons/icons.generated';
import { CheckboxBox } from '../Checkbox/Checkbox';
import { Counter } from '../Counter/Counter';
import { Switch } from '../Switch/Switch';

export interface ListCellProps {
  /** Figma: title. */
  title: ReactNode;
  /** Figma: `👀 icon-left` — іконка 24px ліворуч. */
  icon?: ReactNode;
  /** Figma: `👀 indicator` — помаранчева крапка-сповіщення на іконці. */
  indicator?: boolean;
  /** Figma: `👀 badge` — бейдж праворуч, зазвичай <Badge size="xxs" />. */
  badge?: ReactNode;
  /** Figma: `👀 counter`. */
  counter?: number | string;
  /** Figma: `👀 icon-right` — іконка 16px праворуч. */
  trailingIcon?: ReactNode;
  /** Figma: `👀 label` — сірий підпис праворуч. */
  label?: ReactNode;
  /** Figma: `👀 description-m` — значення праворуч (білий, жирніший), наприклад сума. */
  value?: ReactNode;
  /** Figma: `👀 action` — стрілка ›, що рядок веде далі. */
  chevron?: boolean;
  /** Figma: state=selected — заголовок брендового кольору. */
  selected?: boolean;
  /** Figma: state=disabled. */
  disabled?: boolean;
  /** Figma: list-cell/common-without-bg — без фону й бічних відступів (рядок у картці чи модалці); hover фарбує заголовок. */
  ghost?: boolean;
  /** Figma: `👀 divider` — лінія під рядком (list-cell/common-without-bg, list-cell/context-menu). */
  divider?: boolean;

  /** Figma: `👀 check` — чекбокс ліворуч; рядок стає чекбоксом. */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Figma: `👀 tumbler` — перемикач праворуч; клік по рядку перемикає. */
  switchChecked?: boolean;
  onSwitchChange?: (checked: boolean) => void;

  /** Рядок-кнопка. */
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  /** Рядок-посилання. */
  href?: string;
  className?: string;
  /** Роль рядка-кнопки, наприклад menuitem у ContextMenu (тоді без aria-pressed). */
  role?: string;
  tabIndex?: number;
}

const rowStyles = css<{ $interactive: boolean; $disabled: boolean; $ghost: boolean; $divider: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  width: 100%;
  min-height: ${({ theme }) => theme.size['40']};
  margin: 0;
  padding: ${({ theme, $ghost }) => ($ghost ? `${theme.size['8']} 0` : `${theme.size['8']} ${theme.size['12']}`)};
  border: 0;
  background: ${({ theme, $ghost }) => ($ghost ? 'transparent' : theme.bg.action.base)};
  ${({ $divider, theme }) => $divider && css`box-shadow: inset 0 -1px 0 ${theme.border.usual['w-base']};`}
  color: inherit;
  font: inherit;
  text-align: left;
  text-decoration: none;
  cursor: ${({ $interactive, $disabled }) => ($disabled ? 'not-allowed' : $interactive ? 'pointer' : 'default')};

  ${({ $interactive, $disabled, $ghost, theme }) =>
    $interactive &&
    !$disabled &&
    ($ghost
      ? css`
          /* Figma: without-bg state=hover — фон не змінюється, заголовок і іконка брендові. */
          &:hover [data-title],
          &:hover [data-icon] {
            color: ${theme.content.usual.brand};
          }
        `
      : css`
          &:hover {
            background: ${theme.bg.action['raised-3']};
          }
        `)}

  &:focus-visible,
  &:has(input:focus-visible) {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }
`;

const RowDiv = styled.div<{ $interactive: boolean; $disabled: boolean; $ghost: boolean; $divider: boolean }>`
  ${rowStyles}
`;

const RowButton = styled.button<{ $interactive: boolean; $disabled: boolean; $ghost: boolean; $divider: boolean }>`
  ${rowStyles}
`;

const RowLink = styled.a<{ $interactive: boolean; $disabled: boolean; $ghost: boolean; $divider: boolean }>`
  ${rowStyles}
`;

const RowLabel = styled.label<{ $interactive: boolean; $disabled: boolean; $ghost: boolean; $divider: boolean }>`
  ${rowStyles}
  position: relative;

  input {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: 0;
    opacity: 0;
  }

  /* Figma: state=hover — рамка чекбокса брендового кольору. */
  &:hover:not(:has(input:disabled)) [data-check] > span {
    color: ${({ theme }) => theme.content.usual['brand-hover']};
  }
`;

const Left = styled.span`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;

  [data-check] {
    display: inline-flex;
  }
`;

/** Figma: іконка біла; у selected — брендова, у disabled — приглушена. */
const Icon = styled.span<{ $selected: boolean; $disabled: boolean }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  color: ${({ theme, $selected, $disabled }) => ($disabled ? theme.content.usual.disabled : $selected ? theme.content.usual.brand : theme.content.usual.accent)};
  width: ${({ theme }) => theme.size['24']};
  height: ${({ theme }) => theme.size['24']};

  svg {
    width: 100%;
    height: 100%;
  }
`;

/** Figma: notification — крапка 6px з обводкою кольору фону рядка, щоб відділити її від іконки. */
const Indicator = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  width: calc(${({ theme }) => theme.size['4']} + ${({ theme }) => theme.size['2']});
  height: calc(${({ theme }) => theme.size['4']} + ${({ theme }) => theme.size['2']});
  border-radius: 50%;
  background: ${({ theme }) => theme.content.usual.brand};
  box-shadow: 0 0 0 1.5px ${({ theme }) => theme.border.usual.base};
`;

const Title = styled.span<{ $selected: boolean; $disabled: boolean }>`
  overflow: hidden;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme, $selected, $disabled }) => ($disabled ? theme.content.usual.disabled : $selected ? theme.content.usual.brand : theme.content.usual.accent)};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Right = styled.span`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.size['8']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

const SmallIcon = styled.span`
  display: inline-flex;
  color: ${({ theme }) => theme.content.usual.accent};
  width: ${({ theme }) => theme.size['16']};
  height: ${({ theme }) => theme.size['16']};

  svg {
    width: 100%;
    height: 100%;
  }
`;

/** Figma: стрілка сіра, у disabled — приглушена. */
const Chevron = styled(SmallIcon)<{ $disabled: boolean }>`
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.regular)};
`;

const Label = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

const Value = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/**
 * Рядок списку. Figma: «🧩 Components» → list-cell/common (14064:6565).
 * Може бути кнопкою (onClick), посиланням (href), чекбоксом (checked) або рядком з перемикачем (switchChecked).
 */
export function ListCell({
  title,
  icon,
  indicator = false,
  badge,
  counter,
  trailingIcon,
  label,
  value,
  chevron = false,
  selected = false,
  disabled = false,
  ghost = false,
  divider = false,
  checked,
  onCheckedChange,
  switchChecked,
  onSwitchChange,
  onClick,
  href,
  className,
  role,
  tabIndex,
}: ListCellProps) {
  const titleId = useId();
  const withCheckbox = checked !== undefined;
  const withSwitch = switchChecked !== undefined;

  const left = (
    <Left>
      {withCheckbox && (
        <>
          <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onCheckedChange?.(e.target.checked)} />
          <span data-check>
            <CheckboxBox checked={checked} size="sm" state={disabled ? 'disabled' : 'default'} />
          </span>
        </>
      )}
      {icon && (
        <Icon data-icon aria-hidden $selected={selected} $disabled={disabled}>
          {icon}
          {indicator && <Indicator />}
        </Icon>
      )}
      <Title data-title id={titleId} $selected={selected} $disabled={disabled}>
        {title}
      </Title>
    </Left>
  );

  const right = (
    <Right>
      {badge}
      {counter !== undefined && <Counter value={counter} size="xxs" variant="light" />}
      {trailingIcon && <SmallIcon aria-hidden>{trailingIcon}</SmallIcon>}
      {label && <Label>{label}</Label>}
      {value && <Value>{value}</Value>}
      {withSwitch && (
        <Switch size="md" checked={switchChecked} disabled={disabled} aria-labelledby={titleId} onChange={(e) => onSwitchChange?.(e.target.checked)} />
      )}
      {chevron && (
        <Chevron aria-hidden $disabled={disabled}>
          <ChevronRightIcon />
        </Chevron>
      )}
    </Right>
  );

  const common = { className, $interactive: true, $disabled: disabled, $ghost: ghost, $divider: divider };

  if (withCheckbox) {
    return (
      <RowLabel {...common} aria-current={selected || undefined}>
        {left}
        {right}
      </RowLabel>
    );
  }

  if (withSwitch) {
    // Клік по будь-якому місцю рядка перемикає; фокус і клавіатура — на самому перемикачі.
    return (
      <RowDiv
        {...common}
        onClick={(e) => {
          if (disabled || (e.target as HTMLElement).closest('label')) return;
          onSwitchChange?.(!switchChecked);
        }}
      >
        {left}
        {right}
      </RowDiv>
    );
  }

  if (href) {
    return (
      <RowLink {...common} href={disabled ? undefined : href} aria-disabled={disabled || undefined} aria-current={selected ? 'page' : undefined} onClick={onClick}>
        {left}
        {right}
      </RowLink>
    );
  }

  if (onClick) {
    return (
      <RowButton
        {...common}
        type="button"
        role={role}
        tabIndex={tabIndex}
        disabled={disabled}
        aria-pressed={role ? undefined : selected || undefined}
        aria-current={role && selected ? true : undefined}
        onClick={onClick}
      >
        {left}
        {right}
      </RowButton>
    );
  }

  return (
    <RowDiv {...common} $interactive={false}>
      {left}
      {right}
    </RowDiv>
  );
}
