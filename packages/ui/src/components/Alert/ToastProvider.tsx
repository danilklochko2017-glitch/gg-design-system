'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { Toast, type ToastProps } from './Alert';

/** Що показати: пропси Toast без onClose (тост закриває черга). */
export interface ToastOptions extends Omit<ToastProps, 'onClose'> {
  /** Свій id: show з тим самим id оновлює тост, а не додає новий (наприклад, «Баланс оновлено» щоразу). */
  id?: string;
  /** Викликається, коли тост закрито — кнопкою, Escape, таймером чи close(). */
  onClose?: () => void;
}

export interface ToastApi {
  /** Показати тост; повертає його id. Понад `max` — чекає в черзі. */
  show: (options: ToastOptions) => string;
  close: (id: string) => void;
  /** Закрити все й очистити чергу. */
  clear: () => void;
}

export type ToastPlacement = 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center';

export interface ToastProviderProps {
  children: ReactNode;
  /** Скільки тостів видно одночасно; решта чекає в черзі й з'являється, коли звільниться місце. */
  max?: number;
  /** Де тости на широкому екрані. На вузькому (до md) — завжди згори по центру. */
  placement?: ToastPlacement;
  /** Назва області для скринрідера. */
  label?: string;
  /**
   * Висота закріпленої шапки над вмістом (CSS-довжина, напр. висота Header — 64): тости згори з'являються на 16 нижче неї,
   * поверх вмісту, а не шапки; на широкому екрані праворуч — урівень із краєм вмісту шапки (32).
   */
  offsetTop?: string;
  /**
   * Найбільша ширина сторінки (CSS-довжина; HomeLayout і CabinetLayout — 32 × 62): на екрані, ширшому за неї, тости праворуч
   * урівень із краєм сторінки й шапки, а не вікна. Разом з offsetTop.
   */
  contentWidth?: string;
}

interface Entry extends Omit<ToastOptions, 'onClose'> {
  id: string;
  /** Росте з кожним show того самого id — новий key перезапускає таймер тоста. */
  version: number;
}

const ToastContext = createContext<ToastApi | null>(null);

/** Доступ до черги тостів. Потрібен ToastProvider вище в дереві. */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast: немає ToastProvider вище в дереві');
  return api;
}

const enter = keyframes`
  from { opacity: 0; transform: translateY(var(--toast-shift)); }
  to { opacity: 1; transform: none; }
`;

/**
 * Стовпчик тостів поверх сторінки: відступ 16px від країв, між тостами 8px; новий — найближче до краю.
 * Сам контейнер пропускає кліки до сторінки, тости — ні.
 */
const Region = styled.section<{ $placement: ToastPlacement; $offsetTop?: string; $contentWidth?: string }>`
  position: fixed;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  inset: ${({ theme, $offsetTop }) => ($offsetTop ? `calc(${$offsetTop} + ${theme.size['16']})` : theme.size['16'])} ${({ theme }) => theme.size['16']} auto;
  pointer-events: none;
  --toast-shift: calc(${({ theme }) => theme.size['8']} * -1);

  & > * {
    pointer-events: auto;
    animation: ${enter} 0.2s ease-out;
  }

  @media (prefers-reduced-motion: reduce) {
    & > * {
      animation: none;
    }
  }

  ${({ theme }) => theme.media.md} {
    ${({ $placement, $offsetTop, $contentWidth, theme }) => {
      // Відступ праворуч — від краю вмісту шапки; на екрані, ширшому за сторінку, — ще й поле збоку від сторінки (100% — ширина вікна).
      const side = $contentWidth ? `max(${theme.size['32']}, calc((100% - ${$contentWidth}) / 2 + ${theme.size['32']}))` : theme.size['32'];
      const bottom = $placement.startsWith('bottom');
      return css`
        ${bottom
          ? css`
              inset: auto ${theme.size['24']} ${theme.size['24']};
              flex-direction: column-reverse;
              --toast-shift: ${theme.size['8']};
            `
          : $offsetTop
            ? css`
                inset: calc(${$offsetTop} + ${theme.size['16']}) ${side} auto;
              `
            : css`
                inset: ${theme.size['24']} ${theme.size['24']} auto;
              `}
        align-items: ${$placement.endsWith('right') ? 'flex-end' : 'center'};
      `;
    }}
  }
`;

/**
 * Черга тостів. Figma: alert/toast (23135:13946) — розміщення й черги у Figma немає, це поведінка коду.
 * Обгорніть застосунок у ToastProvider і викликайте useToast().show(...). Видно не більше `max`; новий — найближче до краю екрана.
 */
export function ToastProvider({ children, max = 3, placement = 'top-right', label = 'Сповіщення', offsetTop, contentWidth }: ToastProviderProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const counter = useRef(0);
  // onClose кожного тоста — окремо від стану, щоб викликати його рівно раз, поза оновленням стану.
  const callbacks = useRef(new Map<string, (() => void) | undefined>());

  const close = useCallback((id: string) => {
    const onClose = callbacks.current.get(id);
    callbacks.current.delete(id);
    setEntries((list) => list.filter((e) => e.id !== id));
    onClose?.();
  }, []);

  const show = useCallback(({ onClose, ...options }: ToastOptions) => {
    const id = options.id ?? `toast-${++counter.current}`;
    const version = ++counter.current;
    callbacks.current.set(id, onClose);
    setEntries((list) => {
      const at = list.findIndex((e) => e.id === id);
      if (at < 0) return [...list, { ...options, id, version }];
      // Той самий id — оновлюємо на місці, таймер починається спочатку.
      const next = [...list];
      next[at] = { ...options, id, version };
      return next;
    });
    return id;
  }, []);

  const clear = useCallback(() => {
    callbacks.current.clear();
    setEntries([]);
  }, []);
  const api = useMemo(() => ({ show, close, clear }), [show, close, clear]);

  // Видимі — найстаріші `max`; новіші чекають. Показуємо від найновішого: він найближче до краю.
  const visible = entries.slice(0, max).reverse();

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Region $placement={placement} $offsetTop={offsetTop} $contentWidth={contentWidth} aria-label={label}>
        {visible.map(({ id, version, ...toast }) => (
          <Toast key={`${id}-${version}`} {...toast} onClose={() => close(id)} />
        ))}
      </Region>
    </ToastContext.Provider>
  );
}
