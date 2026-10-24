'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styled, { css, type DefaultTheme } from 'styled-components';
import { CheckIcon } from '../../icons/icons.generated';

/** Figma: size — outrights (з картинкою гравця), short (підпис над коефіцієнтом), long і card (у рядок). */
export type MarketCellSize = 'outrights' | 'short' | 'long' | 'card';
/** Figma: state. selected-bb — вибір у бетбілдері (галочка замість коефіцієнта). */
export type MarketCellState = 'default' | 'disabled' | 'win' | 'lose' | 'selected' | 'selected-bb';
/** Зміна коефіцієнта: up — зростання (зелена підсвітка й кутик згори), down — падіння (червоні знизу). */
export type MarketCellTrend = 'up' | 'down';
/** Вирівнювання вмісту size=short: center — як у Figma, start — як у продукті (ggbet.ua): підпис і коефіцієнт зліва. */
export type MarketCellAlign = 'center' | 'start';

export interface MarketCellProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Figma: lable — назва результату: «1», «Нічия», «Fnatic». */
  label: ReactNode;
  /** Коефіцієнт: «2.14». У станах win / lose / disabled замість нього — «Win» / «Loss» / «-». */
  odds?: ReactNode;
  /** Figma: coefficient/boost — старий коефіцієнт, закреслений перед новим. */
  oldOdds?: ReactNode;
  size?: MarketCellSize;
  state?: MarketCellState;
  /** Figma: bet-overlay increase / decrease і bet-corner. */
  trend?: MarketCellTrend;
  /** Figma: player-img — логотип гравця чи команди для size=outrights. */
  image?: ReactNode;
  /** Тексти результатів — для перекладу. */
  labels?: { win?: string; lose?: string };
  /** Figma: bets — крайні комірки групи заокруглені назовні (rounded M), внутрішні — 2px. */
  edge?: 'start' | 'end' | 'both';
  align?: MarketCellAlign;
}

// Висоти 48 і 36 немає в шкалі розмірів — рахуємо від токенів.
const height = (size: MarketCellSize) => (theme: DefaultTheme) =>
  size === 'outrights' || size === 'short' ? `calc(${theme.size['40']} + ${theme.size['8']})` : `calc(${theme.size['32']} + ${theme.size['4']})`;

const bg = (state: MarketCellState) => (theme: DefaultTheme) =>
  ({
    default: theme.bg.action['w-base'],
    disabled: theme.bg.action['w-disabled'],
    win: theme.bg.marker.result.win,
    lose: theme.bg.action['w-base'],
    selected: theme.bg.marker.bet.coefficient,
    'selected-bb': theme.bg.marker.bet.coefficient,
  })[state];

const hoverBg = (state: MarketCellState) => (theme: DefaultTheme) =>
  state === 'default' ? theme.bg.action['w-active'] : state === 'selected' || state === 'selected-bb' ? theme.bg.marker.bet['coefficient-hover'] : bg(state)(theme);

const radius = (edge: MarketCellProps['edge']) => css`
  border-radius: ${({ theme }) => theme.rounded.xs};
  ${edge === 'start' || edge === 'both' ? css`border-start-start-radius: ${({ theme }) => theme.rounded.m}; border-end-start-radius: ${({ theme }) => theme.rounded.m};` : ''}
  ${edge === 'end' || edge === 'both' ? css`border-start-end-radius: ${({ theme }) => theme.rounded.m}; border-end-end-radius: ${({ theme }) => theme.rounded.m};` : ''}
`;

const Root = styled.button<{ $size: MarketCellSize; $state: MarketCellState; $trend?: MarketCellTrend; $edge: MarketCellProps['edge']; $start: boolean }>`
  position: relative;
  display: flex;
  flex-direction: ${({ $size }) => ($size === 'short' ? 'column' : 'row')};
  align-items: center;
  justify-content: ${({ $size, $start }) => ($size === 'outrights' || $start ? 'flex-start' : 'center')};
  gap: ${({ theme, $size }) => ($size === 'short' ? theme.size['2'] : theme.size['8'])};
  min-width: 0;
  height: ${({ theme, $size }) => height($size)(theme)};
  padding: ${({ theme, $size }) => `${theme.size['4']} ${$size === 'long' ? theme.size['12'] : theme.size['8']}`};
  overflow: hidden;
  border: 0;
  background: ${({ theme, $state }) => bg($state)(theme)};
  color: ${({ theme, $state }) => ($state === 'disabled' ? theme.content.usual.disabled : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-align: ${({ $size, $start }) => ($size === 'short' && !$start ? 'center' : 'left')};
  cursor: ${({ $state }) => ($state === 'disabled' || $state === 'win' || $state === 'lose' ? 'default' : 'pointer')};
  transition: background-color 0.15s ease;
  ${({ $edge }) => radius($edge)}

  &:hover:not(:disabled) {
    background: ${({ theme, $state }) => hoverBg($state)(theme)};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  /* Figma: bet-overlay — підсвітка зміни коефіцієнта поверх фону. */
  ${({ $trend, $state, theme }) =>
    $trend &&
    ($state === 'default' || $state === 'selected') &&
    css`
      &::before {
        content: '';
        position: absolute;
        inset: 0;
        background: ${$trend === 'up' ? theme.bg.marker.result.win : theme.bg.marker.result.lose};
        pointer-events: none;
      }

      /* Figma: bet-corner — трикутник 8px у правому куті: згори для зростання, знизу для падіння. */
      &::after {
        content: '';
        position: absolute;
        right: 0;
        ${$trend === 'up' ? 'top: 0;' : 'bottom: 0;'}
        border-style: solid;
        border-width: ${$trend === 'up' ? `0 ${theme.size['8']} ${theme.size['8']} 0` : `${theme.size['8']} ${theme.size['8']} 0 0`};
        border-color: ${$trend === 'up'
          ? `transparent ${theme.content.marker.result.win} transparent transparent`
          : `transparent ${theme.content.marker.result.lose} transparent transparent`};
        pointer-events: none;
      }
    `}

  & > * {
    position: relative;
  }
`;

const Image = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: calc(${({ theme }) => theme.size['32']} + ${({ theme }) => theme.size['4']});
  height: calc(${({ theme }) => theme.size['32']} + ${({ theme }) => theme.size['4']});
  overflow: hidden;
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.action['w-base']};

  img {
    width: 70%;
    height: 70%;
    object-fit: contain;
  }
`;

/** Підпис над коефіцієнтом (outrights, short). */
const Values = styled.span<{ $size: MarketCellSize; $start: boolean }>`
  display: flex;
  flex: ${({ $size }) => ($size === 'short' ? 'none' : 1)};
  flex-direction: column;
  align-items: ${({ $size, $start }) => ($size === 'short' && !$start ? 'center' : 'flex-start')};
  gap: ${({ theme }) => theme.size['2']};
  width: ${({ $size }) => ($size === 'short' ? '100%' : 'auto')};
  min-width: 0;
`;

const Label = styled.span<{ $size: MarketCellSize }>`
  flex: ${({ $size }) => ($size === 'long' || $size === 'card' ? 1 : 'none')};
  width: ${({ $size }) => ($size === 'short' || $size === 'outrights' ? '100%' : 'auto')};
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Odds = styled.span<{ $state: MarketCellState; $size: MarketCellSize; $start: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: ${({ $size, $start }) => ($size === 'short' && !$start ? 'center' : 'flex-start')};
  gap: ${({ theme }) => theme.size['2']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  color: ${({ theme, $state }) =>
    ({
      default: theme.content.marker.bet['coefficient-alt'],
      disabled: theme.content.marker.bet['bet-void'],
      win: theme.content.marker.result.win,
      lose: theme.content.usual.regular,
      selected: theme.content.usual.accent,
      'selected-bb': theme.content.usual.accent,
    })[$state]};

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

const Old = styled.s`
  color: ${({ theme }) => theme.content.usual['regular-transparent']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

/**
 * Комірка ринку — коефіцієнт, на який ставлять. Figma: «🧩 Components» → Markets → market-cell--v2 (27099:4080).
 * Кнопка з aria-pressed: вибрано — коефіцієнт у купоні. win / lose / disabled — лише показ, натискання вимкнено.
 */
export function MarketCell({
  label,
  odds,
  oldOdds,
  size = 'short',
  state = 'default',
  trend,
  image,
  labels,
  edge,
  align = 'center',
  type = 'button',
  ...rest
}: MarketCellProps) {
  const inert = state === 'disabled' || state === 'win' || state === 'lose';
  const value =
    state === 'win' ? (labels?.win ?? 'Win') : state === 'lose' ? (labels?.lose ?? 'Loss') : state === 'disabled' ? '-' : state === 'selected-bb' ? <CheckIcon aria-label="✓" /> : odds;
  return (
    <Root
      type={type}
      $size={size}
      $state={state}
      $trend={trend}
      $edge={edge}
      $start={align === 'start'}
      disabled={inert}
      aria-pressed={state === 'selected' || state === 'selected-bb'}
      {...rest}
    >
      {size === 'outrights' && image && <Image aria-hidden>{image}</Image>}
      {size === 'outrights' || size === 'short' ? (
        <Values $size={size} $start={align === 'start'}>
          <Label $size={size}>{label}</Label>
          <Odds $state={state} $size={size} $start={align === 'start'}>
            {oldOdds && state === 'default' && <Old>{oldOdds}</Old>}
            {value}
          </Odds>
        </Values>
      ) : (
        <>
          <Label $size={size}>{label}</Label>
          <Odds $state={state} $size={size} $start={align === 'start'}>
            {oldOdds && state === 'default' && <Old>{oldOdds}</Old>}
            {value}
          </Odds>
        </>
      )}
    </Root>
  );
}
