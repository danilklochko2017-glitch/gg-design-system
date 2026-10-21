'use client';

import styled from 'styled-components';

export type DividerOrientation = 'horizontal' | 'vertical';

export interface DividerProps {
  /** Figma: variant `orientation`. */
  orientation?: DividerOrientation;
  className?: string;
}

const Line = styled.div<{ $orientation: DividerOrientation }>`
  flex-shrink: 0;
  background: ${({ theme }) => theme.border.usual['w-base']};
  ${({ $orientation }) =>
    $orientation === 'vertical' ? 'width: 1px; align-self: stretch;' : 'height: 1px; width: 100%;'}
`;

/**
 * Разделитель для itemView, itemGroup, NavigationBar и т. п.
 * Figma: «🧩 Components» → Divider (24823:5702).
 */
export function Divider({ orientation = 'horizontal', className }: DividerProps) {
  return (
    <Line
      role="separator"
      aria-orientation={orientation}
      $orientation={orientation}
      className={className}
    />
  );
}
