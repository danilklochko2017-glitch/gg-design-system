'use client';

import { Children, type HTMLAttributes, type ReactNode } from 'react';
import styled from 'styled-components';

export interface ListProps extends HTMLAttributes<HTMLUListElement> {
  /** Figma: slot — рядки: <ListCell />, <ListCellSupport />, <ListCellVertical />. */
  children: ReactNode;
}

/**
 * Figma: list — рядки один під одним із просвітом 1px; у просвіті видно фон списку bg/action/w-base,
 * тож він і є роздільником. Спільне заокруглення 4px обрізає крайні рядки.
 */
const Root = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.action['w-base']};
  list-style: none;

  & > li > * {
    width: 100%;
  }
`;

/**
 * Список рядків. Figma: «🧩 Components» → list/common (15465:1147), list/vertical (16245:579), list/support (16428:5361).
 * Кожен рядок — пункт списку (li), тож скринрідер чує «список, N пунктів».
 */
export function List({ children, ...rest }: ListProps) {
  return (
    <Root {...rest}>
      {Children.toArray(children).map((child, i) => (
        <li key={i}>{child}</li>
      ))}
    </Root>
  );
}
