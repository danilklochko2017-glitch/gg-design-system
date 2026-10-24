'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { InfoIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { Tooltip } from '../Tooltip/Tooltip';

export interface BonusBannerAction {
  label: string;
  /** Посилання — коли дія веде на сторінку (умови акції). */
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  /** Дія відкриває модалку з деталями — для скринрідера (aria-haspopup="dialog"). */
  opensDialog?: boolean;
}

export interface BonusBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Заголовок із сумою: «Get 5.00 EUR bonus». */
  title: ReactNode;
  /** Що зробити, щоб отримати бонус. */
  description?: ReactNode;
  /** Текстова дія в кінці опису: «Details» (модалка з деталями) чи посилання на правила. */
  action?: BonusBannerAction;
  /**
   * Деталі бонусу на «i» одразу за заголовком — замість чи разом з action. Desktop — Tooltip (наведення й фокус),
   * mobile (вужче md) — bottom sheet, як у Tooltip. Абзаци <p> і список <ul>.
   */
  info?: ReactNode;
  /** Заголовок bottom sheet на mobile; він же — підпис кнопки «i» для скринрідера. */
  infoTitle?: string;
  /** Кнопка закриття bottom sheet на mobile. */
  closeLabel?: string;
  /** Графіка ліворуч, 48×48. Типово — 3D-подарунок. */
  image?: string;
  /** Крапковий патерн у правому верхньому куті. */
  pattern?: boolean;
}

// Макета в «🧩 Components» немає: стиль розвиває банер зі старого макета «Реєстрація — Логін» (KaEDLcjy4h1YDaVY77UiM6, 5567:6472) —
// теплий брендовий градієнт і 3D-подарунок. Градієнт — той самий, що в bottom-sheet (gradient/bottom-sheet/default).
// Угорі градієнт найпомаранчевіший: сірий текст там дає ~4.4:1 (нижче AA), тому вгорі лише білий заголовок, опис — нижче.
const Root = styled.div<{ $pattern: boolean }>`
  position: relative;
  isolation: isolate;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']} ${theme.size['12']} ${theme.size['12']}`};
  overflow: hidden;
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.border.usual.brand} 40%, transparent);
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => `${theme.gradient['bottom-sheet'].default}, ${theme.bg.surface.base}`};

  /* Крапковий патерн, як на промо-артах GG: у правому верхньому куті, згасає, не заходячи під опис. */
  &::after {
    content: '';
    display: ${({ $pattern }) => ($pattern ? 'block' : 'none')};
    position: absolute;
    inset: 0;
    z-index: -1;
    background-image: radial-gradient(circle, color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 55%, transparent) 1px, transparent 1.5px);
    background-size: ${({ theme }) => `${theme.size['8']} ${theme.size['8']}`};
    mask-image: radial-gradient(circle at 100% 0, ${({ theme }) => theme.color.black}, transparent 35%);
    pointer-events: none;
  }
`;

/** Графіка 48 з брендовим свіченням, трохи нахилена. */
const Art = styled.img`
  flex: none;
  width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
  object-fit: contain;
  transform: rotate(-8deg);
  filter: drop-shadow(0 0 ${({ theme }) => theme.size['12']} color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 50%, transparent));
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['2']};
  min-width: 0;
`;

const Title = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.headline.h3};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Description = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Дія — текстом брендового кольору, як посилання в описі Callout. */
const Action = styled.a`
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  color: ${({ theme }) => theme.content.usual.brand};
  text-decoration: none;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

/**
 * Місце для «i» за заголовком: заввишки як рядок h3 і притиснуте до його верху, кнопка 32 — по центру,
 * тож іконка стоїть посередині рядка й не збільшує його висоту (правило «i» в рядку тексту).
 */
const InfoSlot = styled.span`
  display: inline-flex;
  align-items: center;
  height: ${({ theme }) => theme.font['line-height'].h3};
  margin-left: ${({ theme }) => theme.size['2']};
  vertical-align: top;
`;

/** Банер бонусу: графіка, заголовок із сумою (і «i» з деталями), умови й текстова дія «Details». */
export function BonusBanner({
  title,
  description,
  action,
  info,
  infoTitle = 'Деталі бонусу',
  closeLabel = 'Закрити',
  image = assets['bonus/gift-3d'],
  pattern = true,
  ...rest
}: BonusBannerProps) {
  const link = action && (
    <Action
      as={action.href ? 'a' : 'button'}
      {...(action.href ? { href: action.href } : { type: 'button' as const })}
      aria-haspopup={action.opensDialog ? 'dialog' : undefined}
      onClick={action.onClick}
    >
      {action.label}
    </Action>
  );
  return (
    <Root $pattern={pattern} {...rest}>
      <Art src={image} alt="" />
      <Text>
        <Title>
          {title}
          {info && (
            <InfoSlot>
              {/* Tooltip сам: desktop — підказка, mobile — bottom sheet (у модалці — вкладений екран). */}
              <Tooltip content={info} side="bottom" align="start" title={infoTitle} closeLabel={closeLabel}>
                <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={infoTitle} />
              </Tooltip>
            </InfoSlot>
          )}
        </Title>
        {(description || link) && (
          <Description>
            {description}
            {description && link && ' '}
            {link}
          </Description>
        )}
      </Text>
    </Root>
  );
}
