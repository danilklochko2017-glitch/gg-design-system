'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { Badge } from '../Badge/Badge';

export interface ListCellVerticalProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Figma: icon — 24px над текстом. */
  icon: ReactNode;
  /** Figma: text. */
  label: ReactNode;
  /** Figma: state=selected — поточний розділ (aria-current="page"). */
  selected?: boolean;
  /** Figma: `👀 live` — червоний бейдж «Live» у правому верхньому куті. */
  live?: boolean;
  /** Текст бейджа live. */
  liveLabel?: string;
}

/**
 * Figma: плитка 80px, відступи 8/12, іконка над текстом через 4px.
 * Фон: default — sunken-1, hover — raised-3, selected — base; у selected іконка й текст брендові.
 */
const Root = styled.a<{ $selected: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  width: calc(${({ theme }) => theme.size['40']} * 2);
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['12']}`};
  background: ${({ theme, $selected }) => ($selected ? theme.bg.action.base : theme.bg.action['sunken-1'])};
  color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : theme.content.usual.accent)};
  text-decoration: none;

  &:hover {
    background: ${({ theme, $selected }) => ($selected ? theme.bg.action.base : theme.bg.action['raised-3'])};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  [data-icon] {
    display: inline-flex;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }
`;

const Label = styled.span`
  max-width: 100%;
  overflow: hidden;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  text-align: center;
  white-space: nowrap;
  text-overflow: ellipsis;
`;

/** Figma: badge/default error «Live» — зверху 4px, ліворуч 49px (тобто над правим краєм іконки). */
const Live = styled.span`
  position: absolute;
  top: ${({ theme }) => theme.size['4']};
  left: calc(50% + ${({ theme }) => theme.size['8']} + 1px);
`;

/**
 * Вертикальна плитка навігації: іконка над підписом (види спорту, розділи казино).
 * Figma: «🧩 Components» → list-cell/vertical (16245:563).
 */
export function ListCellVertical({ icon, label, selected = false, live = false, liveLabel = 'Live', ...rest }: ListCellVerticalProps) {
  return (
    <Root aria-current={selected ? 'page' : undefined} $selected={selected} {...rest}>
      <span data-icon aria-hidden>
        {icon}
      </span>
      <Label>{label}</Label>
      {live && (
        <Live>
          <Badge variant="error" size="xxs">
            {liveLabel}
          </Badge>
        </Live>
      )}
    </Root>
  );
}
