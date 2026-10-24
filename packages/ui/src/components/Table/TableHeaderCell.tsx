'use client';

import type { ReactNode, ThHTMLAttributes } from 'react';
import styled from 'styled-components';
import { VisuallyHidden } from './table-shared';

export interface TableHeaderCellProps extends Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> {
  /** Назва колонки. Без неї — srLabel для скринрідера (колонка іконок чи кнопок). */
  children?: ReactNode;
  srLabel?: string;
  align?: 'start' | 'end';
}

// Figma header: відступ 12 / 16, M-14 сірий, лінія w-sunken знизу.
const Th = styled.th<{ $align: 'start' | 'end' }>`
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  box-shadow: inset 0 -1px 0 ${({ theme }) => theme.border.usual['w-sunken']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  text-align: ${({ $align }) => ($align === 'end' ? 'right' : 'left')};
  white-space: nowrap;
`;

/** Заголовок колонки таблиці. Figma: «Депозит / Каса / S2P» → header (9102:25929). */
export function TableHeaderCell({ children, srLabel, align = 'start', ...rest }: TableHeaderCellProps) {
  return (
    <Th scope="col" $align={align} {...rest}>
      {children ?? (srLabel && <VisuallyHidden>{srLabel}</VisuallyHidden>)}
    </Th>
  );
}
