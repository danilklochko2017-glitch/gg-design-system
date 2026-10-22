'use client';

import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import styled from 'styled-components';
import { Button } from '../Button/Button';

export interface ActionGroupAction {
  label: ReactNode;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  loading?: boolean;
  type?: 'button' | 'submit';
}

export interface ActionGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Figma: `👀 btn-primary` — головна дія (помаранчева). */
  primary?: ActionGroupAction;
  /** Figma: `👀 btn-secondary`. */
  secondary?: ActionGroupAction;
  /** Figma: `👀 btn-tertiary` — найменш важлива дія (без фону). */
  tertiary?: ActionGroupAction;
  /** Figma: `👀 divider` — лінія над кнопками. */
  divider?: boolean;
  /** Розмір кнопок: xl-48 (модалки, форми) або lg-40 (empty-state). */
  size?: 'lg' | 'xl';
}

// Figma type залежить від ширини: 0-639 — кнопки стовпчиком (головна зверху), 640-767 — рядком порівну
// (головна праворуч), 768+ — tertiary ліворуч, решта праворуч за шириною тексту.
// Рахуємо від ширини самої групи (container query), а не екрана: у модалці desk-S (430px) у Figma теж стовпчик.
const Root = styled.div<{ $divider: boolean }>`
  container-type: inline-size;
  border-top: ${({ $divider, theme }) => ($divider ? `1px solid ${theme.border.usual['w-base']}` : 'none')};
`;

const Inner = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};

  /* Обгортки груп не впливають на розкладку, поки не знадобляться на 768+. */
  & > [data-slot] {
    display: contents;
  }

  [data-slot] > * {
    width: 100%;
  }

  @container (min-width: 40em) {
    flex-direction: row-reverse;

    [data-slot] > * {
      flex: 1;
    }
  }

  @container (min-width: 48em) {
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
  }
`;

const render = (action: ActionGroupAction | undefined, variant: 'primary' | 'secondary' | 'tertiary', size: 'lg' | 'xl') =>
  action && (
    <Button variant={variant} size={size} onClick={action.onClick} disabled={action.disabled} loading={action.loading} type={action.type ?? 'button'}>
      {action.label}
    </Button>
  );

/** Група кнопок дій унизу модалки, шторки чи форми. Figma: «🧩 Components» → action-group (26644:43020). */
export function ActionGroup({ primary, secondary, tertiary, divider = true, size = 'xl', ...rest }: ActionGroupProps) {
  return (
    <Root $divider={divider} {...rest}>
      <Inner>
        {/* Порядок у DOM — за важливістю: так його читає скринрідер і так іде Tab. */}
        <span data-slot="end">
          {render(primary, 'primary', size)}
          {render(secondary, 'secondary', size)}
        </span>
        <span data-slot="start">{render(tertiary, 'tertiary', size)}</span>
      </Inner>
    </Root>
  );
}
