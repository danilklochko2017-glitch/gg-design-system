'use client';

import type { HTMLAttributes, MouseEventHandler, ReactNode } from 'react';
import styled from 'styled-components';
import { Button } from '../Button/Button';

export interface ButtonGroupItem {
  /** Іконка кнопки. */
  icon: ReactNode;
  /** Назва для скринрідера і підказки браузера — на екрані лише іконка. */
  label: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
}

export interface ButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma: slot — кнопки-іконки підряд. */
  items: ButtonGroupItem[];
  /** Figma: size — md-32 (іконки 20px) або lg-40 (іконки 24px). */
  size?: 'md' | 'lg';
  /** Назва групи для скринрідера, наприклад «Вигляд списку». */
  'aria-label': string;
}

/**
 * Figma: спільне заокруглення 4px на всю групу, між кнопками 1px просвіту.
 * Кутів у кнопок немає — їх обрізає група. Фокус малюємо всередині кнопки, бо зовнішній обрізався б.
 */
const Root = styled.div`
  display: inline-flex;
  gap: 1px;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.s};

  & > button {
    border-radius: 0;
  }

  & > button:focus-visible {
    outline-offset: -2px;
  }
`;

/** Група кнопок-іконок. Figma: «🧩 Components» → button-group (15178:11074). Кнопки — Button secondary icon-only. */
export function ButtonGroup({ items, size = 'md', ...rest }: ButtonGroupProps) {
  return (
    <Root role="group" {...rest}>
      {items.map((item) => (
        <Button
          key={item.label}
          variant="secondary"
          size={size}
          icon={item.icon}
          aria-label={item.label}
          title={item.label}
          disabled={item.disabled}
          onClick={item.onClick}
        />
      ))}
    </Root>
  );
}
