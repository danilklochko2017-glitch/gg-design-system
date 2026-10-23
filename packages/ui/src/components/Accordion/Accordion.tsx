'use client';

import { useId, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { ArrowMiniBottomIcon } from '../../icons/icons.generated';
import { Counter } from '../Counter/Counter';
import { NotificationIndicator } from '../NotificationIndicator/NotificationIndicator';

// ——— Accordion (accordion-box) ———

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: label — заголовок. */
  title: ReactNode;
  /** Figma: icon — іконка 24px ліворуч. */
  icon?: ReactNode;
  /** Figma: badge — зазвичай <Badge size="xxs" />. */
  badge?: ReactNode;
  /** Figma: counter. */
  counter?: number | string;
  /** Figma: background=ghost — без фону й бічних відступів (усередині картки). */
  ghost?: boolean;
  /** Figma: content=on — розгорнуто (керований режим). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Figma: slot — вміст під заголовком. Рядок тексту отримує стиль tex-box (S-12, сірий). */
  children: ReactNode;
}

const Box = styled.div`
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

/** Figma: _accordion-title — 48px, між елементами 8px; default — фон w-base, відступи 12 / 4; ghost — без фону й відступів. */
const Header = styled.button<{ $ghost: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  width: 100%;
  min-height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  margin: 0;
  padding: ${({ theme, $ghost }) => ($ghost ? `${theme.size['8']} 0` : `${theme.size['8']} ${theme.size['4']} ${theme.size['8']} ${theme.size['12']}`)};
  border: 0;
  background: ${({ theme, $ghost }) => ($ghost ? 'transparent' : theme.bg.action['w-base'])};
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  text-align: left;
  cursor: pointer;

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
`;

const Title = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

/** Figma: button/default tertiary 32px зі стрілкою 20px; тут лише вигляд — кнопкою є весь заголовок. */
const Arrow = styled.span<{ $open: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};

  svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
    transform: rotate(${({ $open }) => ($open ? '180deg' : '0deg')});
  }
`;

/** Figma: slot / tex-box — лінія згори w-disabled; default — фон surface/w-base і відступи 12px, ghost — лише 12px згори. */
const Content = styled.div<{ $ghost: boolean }>`
  border-top: 1px solid ${({ theme }) => theme.bg.action['w-disabled']};
  padding: ${({ theme, $ghost }) => ($ghost ? `${theme.size['12']} 0 0` : theme.size['12'])};
  background: ${({ theme, $ghost }) => ($ghost ? 'transparent' : theme.bg.surface['w-base'])};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};

  &[hidden] {
    display: none;
  }
`;

/**
 * Розгортний блок (FAQ, правила, деталі ставки). Figma: «🧩 Components» → accordion-box (16328:94847).
 * Заголовок — кнопка з aria-expanded і aria-controls; вміст прихований атрибутом hidden, коли згорнуто.
 */
export function Accordion({ title, icon, badge, counter, ghost = false, open: openProp, defaultOpen = false, onOpenChange, children, ...rest }: AccordionProps) {
  const [openState, setOpenState] = useState(defaultOpen);
  const open = openProp ?? openState;
  const contentId = useId();
  const toggle = () => {
    if (openProp === undefined) setOpenState(!open);
    onOpenChange?.(!open);
  };

  return (
    <Box {...rest}>
      <Header type="button" aria-expanded={open} aria-controls={contentId} $ghost={ghost} onClick={toggle}>
        {icon && (
          <span data-icon aria-hidden>
            {icon}
          </span>
        )}
        <Title>{title}</Title>
        {badge}
        {counter !== undefined && <Counter value={counter} size="xxs" variant="light" />}
        <Arrow aria-hidden $open={open}>
          <ArrowMiniBottomIcon />
        </Arrow>
      </Header>
      <Content id={contentId} role="region" hidden={!open} $ghost={ghost}>
        {children}
      </Content>
    </Box>
  );
}

// ——— AccordionGroup (accordion-widget) ———

/** Figma: accordion-widget — блоки один під одним із просвітом 1px, спільне заокруглення 2px. */
export const AccordionGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.xs};
`;

// ——— AccordionCell (list-cell/accordion) ———

export interface AccordionCellProps {
  /** Figma: label. */
  label: ReactNode;
  /** Figma: has-leading-icon — іконка 24px. */
  icon?: ReactNode;
  /** Figma: has-indicator — червона крапка на іконці. */
  indicator?: boolean;
  /** Figma: has-badge. */
  badge?: ReactNode;
  /** Figma: has-counter — сірий лічильник (ghost). */
  counter?: number | string;
  /** Figma: step / double — рівень вкладеності: 0 — без відступу, 1 — 24px, 2 — 52px. */
  level?: 0 | 1 | 2;
  /** Figma: state=selected — ліва брендова лінія, заголовок і іконка брендові (aria-current). */
  selected?: boolean;
  /** Figma: state=disabled. */
  disabled?: boolean;
  /** Figma: arrow-right — є вкладені рядки; значення — чи розгорнуті вони (aria-expanded). */
  expanded?: boolean;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
}

/**
 * Figma: list-cell/accordion — 40px; фон w-disabled, hover і selected — w-active; selected — ліва лінія border/usual/brand.
 * Ліворуч відступ за рівнем (step 24px, double ще 28px) з лінією праворуч.
 */
const Cell = styled.button<{ $selected: boolean }>`
  display: flex;
  align-items: center;
  width: 100%;
  min-height: ${({ theme }) => theme.size['40']};
  margin: 0;
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['4']} ${theme.size['4']} 0`};
  border: 0;
  background: ${({ theme, $selected }) => ($selected ? theme.bg.action['w-active'] : theme.bg.action['w-disabled'])};
  ${({ $selected, theme }) => $selected && css`box-shadow: inset 1px 0 0 ${theme.border.usual.brand};`}
  color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  text-align: left;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.bg.action['w-active']};
  }

  &:disabled {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }
`;

const Step = styled.span<{ $level: 1 | 2 }>`
  flex-shrink: 0;
  height: ${({ theme }) => theme.size['32']};
  width: ${({ theme, $level }) => ($level === 2 ? `calc(${theme.size['24']} * 2 + ${theme.size['4']})` : theme.size['24'])};
  box-shadow: inset -1px 0 0 ${({ theme }) => theme.border.usual['w-base']};
`;

const CellContent = styled.span`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  padding: ${({ theme }) => `0 ${theme.size['8']} 0 ${theme.size['12']}`};
`;

/** Figma: icon 24px; крапка-сповіщення 8px притиснута до правого верхнього кута. */
const CellIcon = styled.span<{ $muted: boolean }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['24']};
  height: ${({ theme }) => theme.size['24']};
  ${({ $muted, theme }) => $muted && css`color: ${theme.content.usual.disabled};`}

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

/**
 * Рядок дерева в акордеоні: вид спорту → країна → ліга. Figma: «🧩 Components» → list-cell/accordion (16358:259).
 */
export function AccordionCell({
  label,
  icon,
  indicator = false,
  badge,
  counter,
  level = 0,
  selected = false,
  disabled = false,
  expanded,
  onClick,
  className,
}: AccordionCellProps) {
  return (
    <Cell
      type="button"
      className={className}
      disabled={disabled}
      aria-current={selected || undefined}
      aria-expanded={expanded}
      $selected={selected && !disabled}
      onClick={onClick}
    >
      {level > 0 && <Step aria-hidden $level={level as 1 | 2} />}
      <CellContent>
        {icon && (
          <CellIcon aria-hidden $muted={disabled}>
            {icon}
            {indicator && <NotificationIndicator data-dot />}
          </CellIcon>
        )}
        <Title>{label}</Title>
        {badge}
        {counter !== undefined && <Counter value={counter} size="xxs" variant="ghost" />}
      </CellContent>
      {expanded !== undefined && (
        <Arrow aria-hidden $open={expanded}>
          <ArrowMiniBottomIcon />
        </Arrow>
      )}
    </Cell>
  );
}
