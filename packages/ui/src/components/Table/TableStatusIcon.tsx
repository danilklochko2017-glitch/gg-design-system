'use client';

import type { ReactNode } from 'react';
import styled from 'styled-components';
import type { TableCellTone } from './table-shared';

export type TableStatusTone = TableCellTone | 'neutral';

export interface TableStatusIconProps {
  /** Іконка 24 з «❖ System icons»: SuccessIcon, ErrorIcon, CashboxHoldIcon… */
  icon: ReactNode;
  /** Figma: status — success / warning / rejected (error) / neutral. */
  tone?: TableStatusTone;
  /** Стан для скринрідера: «Successful», «Pending credit». */
  label: string;
}

const tones = {
  success: { bg: 'success-subtle', fg: 'success' },
  warning: { bg: 'warning-subtle', fg: 'warning' },
  error: { bg: 'error-subtle', fg: 'error' },
  neutral: { bg: 'neutral-subtle', fg: null },
} as const;

// Figma allert-icons: плитка 32, rounded M, приглушений фон кольору стану, іконка 24 у колір стану (neutral — біла).
const Tile = styled.span<{ $tone: TableStatusTone }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme, $tone }) => theme.bg.marker.feedback[tones[$tone].bg]};
  color: ${({ theme, $tone }) => {
    const fg = tones[$tone].fg;
    return fg ? theme.content.marker.feedback[fg] : theme.content.usual.accent;
  }};

  svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

/** Іконка стану запису в таблиці. Figma: «Депозит / Каса / S2P» → status (9121:29197). */
export function TableStatusIcon({ icon, tone = 'neutral', label }: TableStatusIconProps) {
  return (
    <Tile $tone={tone} role="img" aria-label={label}>
      {icon}
    </Tile>
  );
}
