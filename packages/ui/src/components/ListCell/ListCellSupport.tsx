'use client';

import type { AnchorHTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { ExternalLinkIcon } from '../../icons/icons.generated';
import { VisuallyHidden } from '../Select/listbox';

export interface ListCellSupportProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> {
  /** Figma: title — канал підтримки: «Telegram», «Email». */
  title: ReactNode;
  /** Figma: subtitle — контакт або пояснення: «@ggbet_support». */
  subtitle?: ReactNode;
  /** Figma: `👀 icon-left` — іконка 24px ліворуч. */
  icon?: ReactNode;
  /** Figma: `👀 external-link` — стрілка ↗ праворуч; посилання відкривається в новій вкладці. */
  external?: boolean;
  /** Текст для скринрідера про нову вкладку. */
  externalLabel?: string;
}

/** Figma: 56px, bg/action/base, відступи 8/12, між частинами 8px; hover — raised-3. */
const Root = styled.a`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['16']});
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['12']}`};
  background: ${({ theme }) => theme.bg.action.base};
  color: ${({ theme }) => theme.content.usual.accent};
  text-decoration: none;

  &:hover {
    background: ${({ theme }) => theme.bg.action['raised-3']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  [data-icon] > svg {
    width: 100%;
    height: 100%;
  }
`;

const Text = styled.span`
  display: grid;
  flex: 1;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;

  & > * {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
`;

const Title = styled.span`
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
`;

const Subtitle = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Стрілка ↗ сіра, як у Figma. */
const External = styled.span`
  color: ${({ theme }) => theme.content.usual.regular};
`;

/**
 * Рядок-посилання на канал підтримки. Figma: «🧩 Components» → list-cell/support (16396:2406).
 * external — відкривається в новій вкладці, скринрідер про це чує.
 */
export function ListCellSupport({ title, subtitle, icon, external = true, externalLabel = '(відкриється в новій вкладці)', ...rest }: ListCellSupportProps) {
  return (
    <Root {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {icon && (
        <span data-icon aria-hidden>
          {icon}
        </span>
      )}
      <Text>
        <Title>{title}</Title>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
      </Text>
      {external && (
        <External data-icon aria-hidden>
          <ExternalLinkIcon />
        </External>
      )}
      {external && <VisuallyHidden>{externalLabel}</VisuallyHidden>}
    </Root>
  );
}
