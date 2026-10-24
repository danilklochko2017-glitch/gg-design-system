'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { Button } from '../Button/Button';

export interface PromoCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Назва турніру чи акції. */
  title: ReactNode;
  /** Таймер до кінця — TimerSmall (Figma: Chip status «Ends in 23h 55m»). */
  timer?: ReactNode;
  /** Кнопка «i» праворуч від таймера — умови акції. */
  info?: ReactNode;
  /** Графіка акції під назвою (смуга 49px). */
  image?: string;
  /** Підпис і сума призу: «Prize fund», «200 000 UAH». */
  prizeLabel?: ReactNode;
  prize?: ReactNode;
  /** Іконка призу 32 у колі. */
  prizeIcon?: ReactNode;
  /** Головна дія: «Participate». */
  actionLabel?: ReactNode;
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void;
}

// Figma «Main Page» → Promo Activity → tournament card (15705:25421): градієнт brand → прозорий поверх surface,
// обводка градієнтом brand → surface/base. У бібліотеці «🧩 Components» картки немає — зроблено за макетом команди.
const Root = styled.article`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;
  padding: ${({ theme }) => theme.size['16']};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background:
    linear-gradient(180deg, color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 24%, transparent) 0%, transparent 60%),
    ${({ theme }) => theme.bg.surface.base};
  color: ${({ theme }) => theme.content.usual.accent};

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    padding: 1px;
    border-radius: inherit;
    background: linear-gradient(180deg, ${({ theme }) => theme.border.usual.brand}, ${({ theme }) => theme.bg.surface.base});
    -webkit-mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['24']};
`;

const Title = styled.h3`
  margin: 0;
  overflow: hidden;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Graphic = styled.img`
  display: block;
  width: 100%;
  height: calc(${({ theme }) => theme.size['24']} * 2);
  object-fit: cover;
  border-radius: ${({ theme }) => theme.rounded.s};
`;

// Figma: Container — brand 10%, іконка в колі brand 15%, підпис brand S-12 strong, сума 20/28 (headline h3).
const Prize = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 10%, transparent);
`;

const PrizeIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: calc(${({ theme }) => theme.size['24']} * 2);
  height: calc(${({ theme }) => theme.size['24']} * 2);
  border-radius: 50%;
  background: color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 15%, transparent);
  color: ${({ theme }) => theme.content.usual.brand};

  svg,
  img {
    width: ${({ theme }) => theme.size['32']};
    height: ${({ theme }) => theme.size['32']};
  }
`;

const PrizeText = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;

  & > span:first-child {
    color: ${({ theme }) => theme.content.usual.brand};
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }

  & > span:last-child {
    font: ${({ theme }) => theme.typography.headline.h3};
    white-space: nowrap;
  }
`;

const Body = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Картка турніру чи акції: таймер, назва, графіка, призовий фонд і кнопка участі. */
export function PromoCard({ title, timer, info, image, prizeLabel, prize, prizeIcon, actionLabel, onAction, ...rest }: PromoCardProps) {
  return (
    <Root {...rest}>
      {(timer || info) && (
        <Top>
          {timer}
          {info}
        </Top>
      )}
      <Body>
        <Title>{title}</Title>
        {image && <Graphic src={image} alt="" />}
        {(prize || prizeLabel) && (
          <Prize>
            {prizeIcon && <PrizeIcon aria-hidden>{prizeIcon}</PrizeIcon>}
            <PrizeText>
              <span>{prizeLabel}</span>
              <span>{prize}</span>
            </PrizeText>
          </Prize>
        )}
      </Body>
      {actionLabel && (
        <Button variant="primary" size="md" onClick={onAction} style={{ width: '100%', marginTop: 'auto' }}>
          {actionLabel}
        </Button>
      )}
    </Root>
  );
}
