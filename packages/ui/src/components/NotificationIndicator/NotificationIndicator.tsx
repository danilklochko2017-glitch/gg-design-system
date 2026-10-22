'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { VisuallyHidden } from '../Select/listbox';

export interface NotificationIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  /**
   * Текст для скринрідера, наприклад «Є нові сповіщення». Без нього крапка декоративна (aria-hidden) —
   * тоді про сповіщення має повідомляти сам елемент поруч.
   */
  label?: string;
}

/** Figma: indicator/notification-indicator — червона крапка 8px, content/marker/feedback/notification. */
const Dot = styled.span`
  display: inline-block;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['8']};
  height: ${({ theme }) => theme.size['8']};
  border-radius: 50%;
  background: ${({ theme }) => theme.content.marker.feedback.notification};
`;

/** Крапка-сповіщення. Figma: «🧩 Components» → indicator/notification-indicator (8409:2353). */
export function NotificationIndicator({ label, ...rest }: NotificationIndicatorProps) {
  return (
    <Dot aria-hidden={label ? undefined : true} {...rest}>
      {label && <VisuallyHidden>{label}</VisuallyHidden>}
    </Dot>
  );
}

export interface IconNotificationProps extends HTMLAttributes<HTMLSpanElement> {
  /** Figma: icon — іконка 24px по центру (дзвіник, чат, подарунок). */
  icon: ReactNode;
  /** Figma: `👀 indicator` — крапка у правому верхньому куті. */
  indicator?: boolean;
  /** Текст для скринрідера, коли є крапка: «Є нові сповіщення». */
  indicatorLabel?: string;
}

/** Figma: indicator/icon-notification — квадрат 32px, іконка 24px по центру, крапка в куті. */
const Box = styled.span`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  border-radius: ${({ theme }) => theme.size['20']};
  color: ${({ theme }) => theme.content.usual.accent};

  & > svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  & > [data-dot] {
    position: absolute;
    top: 0;
    right: 0;
  }
`;

/**
 * Іконка з крапкою-сповіщенням. Figma: «🧩 Components» → indicator/icon-notification (9888:74).
 * Сама не клікабельна — кладеться в кнопку (наприклад, дзвіник у шапці), назву дає кнопка.
 */
export function IconNotification({ icon, indicator = true, indicatorLabel, ...rest }: IconNotificationProps) {
  return (
    <Box {...rest}>
      {icon}
      {indicator && <NotificationIndicator data-dot label={indicatorLabel} />}
    </Box>
  );
}
