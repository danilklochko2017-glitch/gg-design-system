'use client';

import styled, { css } from 'styled-components';

// Спільна «рамка» полів форми з Figma (_label, _input, _feedback-message, _help-text).
// Використовується в Input і Select, щоб поля виглядали й поводилися однаково.

export type FieldStatus = 'error' | 'warning' | 'success';

export const FieldRoot = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
  width: 100%;
`;

export const FieldLabel = styled.label<{ $disabled: boolean }>`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.accent)};
`;

// Кольорова обводка — лише в error і warning. Figma: у success обводка звичайна, зелені лише повідомлення під полем і галочка.
const statusStroke: Partial<Record<FieldStatus, ReturnType<typeof css>>> = {
  error: css`${({ theme }) => theme.border.marker.feedback.error}`,
  warning: css`${({ theme }) => theme.border.marker.feedback.warning}`,
};

const activeLook = css`
  background: ${({ theme }) => theme.bg.action['w-active']};
  --stroke: ${({ theme }) => theme.border.usual.accent};
`;

/** Поле: фон, обводка і стани hover / focus / status / disabled. `$active` — вигляд фокуса (наприклад, відкритий список). */
export const FieldBox = styled.div<{ $status?: FieldStatus; $disabled: boolean; $active?: boolean; $readOnly?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['40']};
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['4']} ${theme.size['4']} ${theme.size['12']}`};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.action['w-base']};
  /* Обводка 1px усередину, як у Figma, через inset box-shadow — без зсуву розмірів. */
  --stroke: ${({ theme }) => theme.border.usual['w-base']};
  box-shadow: inset 0 0 0 1px var(--stroke);
  cursor: text;

  &:hover {
    --stroke: ${({ theme }) => theme.border.usual['w-raised-2']};
  }

  &:focus-within {
    ${activeLook}
  }

  ${({ $active }) =>
    $active &&
    css`
      &,
      &:hover {
        ${activeLook}
      }
    `}

  ${({ $status }) =>
    $status &&
    statusStroke[$status] &&
    css`
      &,
      &:hover,
      &:focus-within {
        --stroke: ${statusStroke[$status]};
      }
    `}

  /* Figma: state=read-only — фон як у disabled (w-disabled, без обводки), але текст звичайний; без hover і фокусу-рамки. */
  ${({ $readOnly }) =>
    $readOnly &&
    css`
      &,
      &:hover,
      &:focus-within {
        background: ${({ theme }) => theme.bg.action['w-disabled']};
        box-shadow: none;
        cursor: default;
      }
    `}

  ${({ $disabled }) =>
    $disabled &&
    css`
      &,
      &:hover {
        background: ${({ theme }) => theme.bg.action['w-disabled']};
        box-shadow: none;
        cursor: not-allowed;
      }
    `}
`;

/** Іконка 20px ліворуч у полі (inputs/*, dropdown/global-dropdown): content/usual/regular, у disabled — приглушена. */
export const FieldLeadingIcon = styled.span<{ $disabled: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['20']};
  height: ${({ theme }) => theme.size['20']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.regular)};

  svg,
  img {
    width: 100%;
    height: 100%;
  }
`;

export const FieldTrailing = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.size['4']};
  flex-shrink: 0;
`;

const messageColor = {
  error: css`${({ theme }) => theme.content.marker.feedback.error}`,
  warning: css`${({ theme }) => theme.content.marker.feedback.warning}`,
  success: css`${({ theme }) => theme.content.marker.feedback.success}`,
};

/**
 * Один рядок під полем. Без статусу — підказка (helpText), сіра.
 * Зі статусом — повідомлення (message) у колір статусу; якщо його немає, підказка теж у колір статусу.
 */
export const FieldCaption = styled.p<{ $status?: FieldStatus }>`
  margin: 0;
  font: ${({ theme }) => theme.typography.caption['10-base']};
  color: ${({ theme, $status }) => ($status ? messageColor[$status] : theme.content.usual.regular)};
`;
