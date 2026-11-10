'use client';

import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { Button } from '../Button/Button';

export interface ActionGroupAction {
  label: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit';
  /** Дія з грошима (поповнити, вивести) — зелена кнопка finance, як «Deposit» у шапці; місце й порядок у групі не змінюються. */
  finance?: boolean;
}

/** Figma: align. auto — розкладку обирає ширина самої групи (вузька → vertical, середня → horizontal-centred, широка → horizontal-trailed). */
export type ActionGroupAlign = 'auto' | 'vertical-centred' | 'horizontal-centred' | 'horizontal-trailed';

export interface ActionGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Головна дія (помаранчева). Figma: main-button=primary. */
  primary?: ActionGroupAction;
  /**
   * Друга дія. Без primary вона стає головною (Figma: main-button=secondary),
   * а tertiary — другою кнопкою поруч із нею.
   */
  secondary?: ActionGroupAction;
  /**
   * Найменш важлива дія (без фону). Поруч із primary — Figma: `👀 tertiary-button`, у horizontal-trailed стоїть окремо ліворуч.
   * Без primary — друга кнопка біля secondary.
   */
  tertiary?: ActionGroupAction;
  /** Figma: align — розкладка кнопок. */
  align?: ActionGroupAlign;
  /** Figma: `👀 divider` — лінія над кнопками. */
  divider?: boolean;
  /** Розмір кнопок: xl-48 (модалки, форми) або lg-40 (empty-state). */
  size?: 'lg' | 'xl';
}

/** Figma: horizontal-centred — кнопки рядком порівну, головна праворуч. */
const centred = css`
  flex-direction: row-reverse;

  [data-slot] > * {
    flex: 1;
  }
`;

/** Figma: horizontal-trailed — головна й друга праворуч за шириною тексту, окрема tertiary — ліворуч. */
const trailed = css`
  flex-direction: row;
  justify-content: space-between;

  & > [data-slot] {
    display: flex;
    gap: ${({ theme }) => theme.size['8']};
  }

  & > [data-slot='start'] {
    order: -1;
  }

  & > [data-slot='end'] {
    flex-direction: row-reverse;
  }

  [data-slot] > * {
    flex: none;
    width: auto;
  }
`;

// Рахуємо від ширини самої групи (container query), а не екрана: у модалці desk-S (430px) у Figma теж стовпчик.
const Root = styled.div<{ $divider: boolean }>`
  container-type: inline-size;
  border-top: ${({ $divider, theme }) => ($divider ? `1px solid ${theme.border.usual['w-base']}` : 'none')};
`;

/** Figma: vertical-centred — кнопки стовпчиком на всю ширину, головна згори; відступи 12/16, між кнопками 8. */
const Inner = styled.div<{ $align: ActionGroupAlign }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};

  /* Обгортки груп не впливають на розкладку, поки не знадобляться в horizontal-trailed. */
  & > [data-slot] {
    display: contents;
  }

  [data-slot] > * {
    width: 100%;
  }

  ${({ $align }) => {
    switch ($align) {
      case 'horizontal-centred':
        return centred;
      case 'horizontal-trailed':
        return trailed;
      case 'auto':
        return css`
          @container (min-width: 40em) {
            ${centred}
          }

          @container (min-width: 48em) {
            ${trailed}
          }
        `;
      default:
        return '';
    }
  }}
`;

const render = (action: ActionGroupAction | undefined, variant: 'primary' | 'secondary' | 'tertiary', size: 'lg' | 'xl') =>
  action && (
    <Button variant={action.finance ? 'finance' : variant} size={size} onClick={action.onClick} disabled={action.disabled} loading={action.loading} type={action.type ?? 'button'}>
      {action.label}
    </Button>
  );

/** Група кнопок дій унизу модалки, шторки чи форми. Figma: «🧩 Components» → action-group (26644:43020). */
export function ActionGroup({ primary, secondary, tertiary, align = 'auto', divider = true, size = 'xl', ...rest }: ActionGroupProps) {
  // Figma: main-button=primary — головна primary, друга secondary, tertiary окремо; main-button=secondary — головна secondary, друга tertiary.
  const mainIsPrimary = primary !== undefined;
  return (
    <Root $divider={divider} {...rest}>
      <Inner $align={align}>
        {/* Порядок у DOM — за важливістю: так його читає скринрідер і так іде Tab. */}
        <span data-slot="end">
          {mainIsPrimary ? render(primary, 'primary', size) : render(secondary, 'secondary', size)}
          {mainIsPrimary ? render(secondary, 'secondary', size) : render(tertiary, 'tertiary', size)}
        </span>
        <span data-slot="start">{mainIsPrimary && render(tertiary, 'tertiary', size)}</span>
      </Inner>
    </Root>
  );
}
