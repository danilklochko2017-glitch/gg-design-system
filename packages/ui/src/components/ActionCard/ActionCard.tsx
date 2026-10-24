'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { Button } from '../Button/Button';

export interface ActionCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Ілюстрація ліворуч, до 84×84. */
  image?: string;
  /** Бейдж над назвою: «Verification», «Your Bonus». */
  label?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Дія праворуч: «Start verification», «Get bonus». */
  actionLabel?: ReactNode;
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void;
}

// Figma «Main Page» → Personal Area (12381:182831): картка наступного кроку гравця — surface/base, rounded M, 16, між частинами 24.
// У бібліотеці «🧩 Components» картки немає — зроблено за макетом команди.
const Root = styled.article`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['24']};
  min-width: 0;
  padding: ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};
  color: ${({ theme }) => theme.content.usual.accent};

  @container (max-width: 30em) {
    flex-wrap: wrap;
  }
`;

const Picture = styled.img`
  flex-shrink: 0;
  width: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['4']});
  height: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['4']});
  object-fit: contain;
`;

const Content = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;
`;

// Figma: Badge — w-base 10%, 2/8, текст S-12 strong. Ближчий бібліотечний вигляд — плашка w-base з rounded XS.
const Label = styled.span`
  align-self: flex-start;
  padding: ${({ theme }) => `${theme.size['2']} ${theme.size['8']}`};
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: ${({ theme }) => theme.bg.action['w-base']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['16']};
`;

const Text = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  min-width: calc(${({ theme }) => theme.size['40']} * 4);

  & > h3 {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }

  & > p {
    margin: 0;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
  }
`;

/** Картка наступного кроку в персональній зоні головної: верифікація, бонус. */
export function ActionCard({ image, label, title, description, actionLabel, onAction, ...rest }: ActionCardProps) {
  return (
    <Root {...rest}>
      {image && <Picture src={image} alt="" />}
      <Content>
        {label && <Label>{label}</Label>}
        <Row>
          <Text>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </Text>
          {actionLabel && (
            <Button variant="primary" size="md" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </Row>
      </Content>
    </Root>
  );
}
