'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { MarketCell, type MarketCellAlign, type MarketCellProps, type MarketCellSize } from './MarketCell';

export interface MarketGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Комірки ринку по порядку: «1», «x», «2». Розмір задає група. */
  markets: Omit<MarketCellProps, 'size' | 'edge' | 'align'>[];
  size?: MarketCellSize;
  /** Вирівнювання вмісту комірок short: як у продукті (ggbet.ua) — зліва. */
  align?: MarketCellAlign;
  /** Figma: widget-market/line-title — назва ринку над комірками: «1x2», «Фора». Стає назвою групи для скринрідера. */
  title?: ReactNode;
  /** Figma: bets → button «+23» — решта ринків події. */
  moreLabel?: ReactNode;
  /** Назва кнопки для скринрідера: «Усі ринки, ще 23». */
  moreAriaLabel?: string;
  onMore?: (event: MouseEvent<HTMLButtonElement>) => void;
}

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
`;

const Title = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Line = styled.div`
  display: flex;
  align-items: stretch;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
`;

const Table = styled.div`
  display: flex;
  flex: 1;
  gap: ${({ theme }) => theme.size['2']};
  min-width: 0;

  & > * {
    flex: 1 1 0;
  }
`;

// Figma: button/default — w-base, rounded M, текст caption 10 сірий.
const More = styled.button`
  flex-shrink: 0;
  min-width: ${({ theme }) => theme.size['32']};
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['4']}`};
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action['w-base']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.caption['10-base']};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.bg.action['w-active']};
    color: ${({ theme }) => theme.content.usual.accent};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/**
 * Ряд ринків події: назва ринку («1x2»), комірки впритул (2px), крайні заокруглені назовні, праворуч — «+N» до решти ринків.
 * Figma: «🧩 Components» → Event → bets (21092:9796); назва — widget-market/line-title (18095:106017).
 */
export function MarketGroup({ markets, size = 'short', align, title, moreLabel, moreAriaLabel, onMore, 'aria-label': ariaLabel, ...rest }: MarketGroupProps) {
  return (
    <Root role="group" aria-label={ariaLabel ?? (typeof title === 'string' ? title : undefined)} {...rest}>
      {title && <Title aria-hidden={typeof title === 'string' && !ariaLabel ? true : undefined}>{title}</Title>}
      <Line>
        <Table>
          {markets.map((market, i) => (
            <MarketCell
              key={i}
              {...market}
              size={size}
              align={align}
              edge={markets.length === 1 ? 'both' : i === 0 ? 'start' : i === markets.length - 1 ? 'end' : undefined}
            />
          ))}
        </Table>
        {moreLabel && (
          <More type="button" aria-label={moreAriaLabel} onClick={onMore}>
            {moreLabel}
          </More>
        )}
      </Line>
    </Root>
  );
}
