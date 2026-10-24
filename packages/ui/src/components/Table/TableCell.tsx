'use client';

import type { ReactNode } from 'react';
import styled, { css } from 'styled-components';
import type { TableCellTone } from './table-shared';

export interface TableCellProps {
  /** Основне значення (білий): дата, тип, сума. */
  primary: ReactNode;
  /** Пояснення під ним (сірий) або стан у колір tone: час, метод, «Successful». */
  secondary?: ReactNode;
  /** Колір пояснення-стану. */
  tone?: TableCellTone;
}

const toneColor = {
  success: css`color: ${({ theme }) => theme.content.marker.feedback.success};`,
  warning: css`color: ${({ theme }) => theme.content.marker.feedback.warning};`,
  error: css`color: ${({ theme }) => theme.content.marker.feedback.error};`,
};

// Figma content: M-14, два рядки 20px.
const Lines = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Primary = styled.span`
  color: ${({ theme }) => theme.content.usual.accent};
  overflow-wrap: anywhere;
`;

const Secondary = styled.span<{ $tone?: TableCellTone }>`
  color: ${({ theme }) => theme.content.usual.regular};
  ${({ $tone }) => $tone && toneColor[$tone]}
`;

/** Вміст комірки у два рядки. Figma: «Депозит / Каса / S2P» → content (9121:29196). */
export function TableCell({ primary, secondary, tone }: TableCellProps) {
  return (
    <Lines>
      <Primary>{primary}</Primary>
      {secondary && <Secondary $tone={tone}>{secondary}</Secondary>}
    </Lines>
  );
}
