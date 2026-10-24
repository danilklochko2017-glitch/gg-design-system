'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';

export interface AppBannerProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Арт ліворуч: телефон із застосунком. */
  image: string;
  /** Плашка над заголовком: «Get 150 UAH / 150 FS». */
  label?: ReactNode;
  /** Заголовок великими, можна з переносом: «Install GGBET app ggbet.ua». */
  title: ReactNode;
  /** Кнопки сторів — StoreBadge. */
  stores?: ReactNode;
}

// Figma «Main Page» → Our Applications (12381:182908): тло темніше за сторінку — bg/action/sunken-5 (grey-1000), rounded M,
// арт 370 ліворуч, текст 40/40 bold — у шкалі типографіки такого немає, найближчий headline h1 на десктопі.
const Root = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['16']} ${({ theme }) => theme.size['40']};
  min-height: calc(${({ theme }) => theme.size['40']} * 5 + ${({ theme }) => theme.size['20']});
  padding: 0 ${({ theme }) => theme.size['24']};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action['sunken-5']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Art = styled.img`
  align-self: flex-end;
  width: min(calc(${({ theme }) => theme.size['40']} * 9 + ${({ theme }) => theme.size['12']}), 100%);
  height: auto;
`;

const Text = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  padding: ${({ theme }) => theme.size['24']} 0;

  & > h3 {
    margin: 0;
    font: ${({ theme }) => theme.typography.headline.h1};
    text-transform: uppercase;
    white-space: pre-line;
  }
`;

// Figma: плашка — градієнт brand → прозорий, обводка brand 0.5, текст caption 10 strong.
const Label = styled.span`
  align-self: flex-start;
  padding: 0 ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: linear-gradient(90deg, color-mix(in srgb, ${({ theme }) => theme.bg.action.brand} 40%, transparent), transparent);
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual.brand};
  font: ${({ theme }) => theme.typography.caption['10-strong']};
`;

const Stores = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.size['16']};
`;

/** Банер застосунків на головній: арт, плашка бонусу, заголовок і кнопки сторів. */
export function AppBanner({ image, label, title, stores, ...rest }: AppBannerProps) {
  return (
    <Root {...rest}>
      <Art src={image} alt="" />
      <Text>
        {label && <Label>{label}</Label>}
        <h3>{title}</h3>
        {stores && <Stores>{stores}</Stores>}
      </Text>
    </Root>
  );
}
