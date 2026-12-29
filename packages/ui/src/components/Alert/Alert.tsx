'use client';

import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import styled, { keyframes, type DefaultTheme } from 'styled-components';
import { CloseIcon, ErrorIcon, InfoIcon, SuccessIcon, WarningIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';

export type AlertVariant = 'info' | 'warning' | 'error' | 'success' | 'brand' | 'neutral';

// Figma: _alert-icons (26391:7372) — фон плашки іконки, колір іконки й типова іконка для кожного type.
// Для brand і neutral у Figma стоїть icon-template: іконку обирає дизайнер, тому в коді її передають через `icon`.
const tones: Record<AlertVariant, (t: DefaultTheme) => { bg: string; fg: string }> = {
  info: (t) => ({ bg: t.bg.marker.feedback['info-subtle'], fg: t.content.marker.feedback.info }),
  warning: (t) => ({ bg: t.bg.marker.feedback['warning-subtle'], fg: t.content.marker.feedback.warning }),
  error: (t) => ({ bg: t.bg.marker.feedback['error-subtle'], fg: t.content.marker.feedback.error }),
  success: (t) => ({ bg: t.bg.marker.feedback['success-subtle'], fg: t.content.marker.feedback.success }),
  brand: (t) => ({ bg: t.bg.marker.feedback['brand-subtle'], fg: t.content.usual.brand }),
  neutral: (t) => ({ bg: t.bg.marker.feedback['neutral-subtle'], fg: t.content.usual.accent }),
};

const defaultIcons: Record<AlertVariant, ReactNode> = {
  info: <InfoIcon />,
  warning: <WarningIcon />,
  error: <ErrorIcon />,
  success: <SuccessIcon />,
  brand: <InfoIcon />,
  neutral: <InfoIcon />,
};

interface CommonProps {
  /** Figma: type в _alert-icons (leading-icon-type). */
  variant?: AlertVariant;
  /** Своя іконка замість типової (для brand і neutral у Figma — icon-template). */
  icon?: ReactNode;
}

// ——— Спільні частини ———

/** Плашка 32px з іконкою 20px. Figma: _alert-icons. */
const IconBox = styled.span<{ $variant: AlertVariant }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme, $variant }) => tones[$variant](theme).bg};
  color: ${({ theme, $variant }) => tones[$variant](theme).fg};

  svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }
`;

const TextBlock = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
`;

const Title = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Опис: посилання всередині — брендового кольору, як «Link» у Figma. */
const Description = styled.div`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.regular};

  a {
    color: ${({ theme }) => theme.content.usual.brand};
    text-decoration: none;
  }

  a:hover {
    color: ${({ theme }) => theme.content.usual['brand-hover']};
  }

  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
    border-radius: ${({ theme }) => theme.rounded.xs};
  }
`;

const Leading = styled.div<{ $detailed: boolean }>`
  display: flex;
  flex: 1;
  align-items: ${({ $detailed }) => ($detailed ? 'flex-start' : 'center')};
  gap: ${({ theme }) => theme.size['12']};
  min-width: 0;
`;

/** Роль для скринрідера: помилки й попередження зачитуються одразу, решта — ввічливо. */
const roleOf = (variant: AlertVariant) => (variant === 'error' || variant === 'warning' ? 'alert' : 'status');

// ——— InlineAlert ———

export interface InlineAlertProps extends CommonProps, Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: title. */
  title: ReactNode;
  /** Figma: description. З описом — layout=detailed, без нього — simple. */
  description?: ReactNode;
  /** Figma: `👀 close-button`. Кнопка закриття з'являється, коли передано обробник. */
  onClose?: () => void;
  /** Назва кнопки закриття для скринрідера. */
  closeLabel?: string;
}

const InlineRoot = styled.div<{ $detailed: boolean }>`
  display: flex;
  align-items: ${({ $detailed }) => ($detailed ? 'flex-start' : 'center')};
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.marker.feedback['neutral-subtle']};
`;

/**
 * Повідомлення в потоці сторінки, яке можна закрити. Figma: «🧩 Components» → alert/inline (23148:1037).
 * layout=simple — лише заголовок, detailed — заголовок і опис.
 */
export function InlineAlert({ variant = 'info', icon, title, description, onClose, closeLabel = 'Закрити', ...rest }: InlineAlertProps) {
  const detailed = description !== undefined;
  return (
    <InlineRoot $detailed={detailed} role={roleOf(variant)} {...rest}>
      <Leading $detailed={detailed}>
        <IconBox $variant={variant} aria-hidden>
          {icon ?? defaultIcons[variant]}
        </IconBox>
        <TextBlock>
          <Title>{title}</Title>
          {detailed && <Description>{description}</Description>}
        </TextBlock>
      </Leading>
      {onClose && <Button variant="tertiary" size="md" icon={<CloseIcon />} aria-label={closeLabel} onClick={onClose} />}
    </InlineRoot>
  );
}

// ——— GlobalAlert ———

export type GlobalAlertDevice = 'mobile' | 'desktop';

export interface GlobalAlertProps extends CommonProps, Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: device. desktop — плашка іконки й кнопка дії, mobile — тонша смуга, дія текстом. */
  device?: GlobalAlertDevice;
  /** Figma: title. Довгий текст переноситься; у ньому може бути посилання. */
  title: ReactNode;
  /** Figma: `👀 action-button` (desktop) чи link (mobile) — текст єдиної дії. */
  actionLabel?: string;
  onAction?: () => void;
  /** Figma: `👀 close-button`. Кнопка закриття з'являється, коли передано обробник. */
  onClose?: () => void;
  /** Назва кнопки закриття для скринрідера. */
  closeLabel?: string;
}

const GlobalRoot = styled.div<{ $variant: AlertVariant; $device: GlobalAlertDevice }>`
  display: flex;
  align-items: center;
  gap: ${({ theme, $device }) => theme.size[$device === 'desktop' ? '16' : '8']};
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['16']}`};
  background: ${({ theme, $variant }) => tones[$variant](theme).bg};
`;

const GlobalLeading = styled.div<{ $variant: AlertVariant; $device: GlobalAlertDevice }>`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${({ theme, $device }) => theme.size[$device === 'desktop' ? '12' : '8']};
  min-width: 0;

  /* mobile: іконка 20 без плашки. */
  & > [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
    color: ${({ theme, $variant }) => tones[$variant](theme).fg};

    svg {
      width: ${({ theme }) => theme.size['20']};
      height: ${({ theme }) => theme.size['20']};
    }
  }
`;

/** Посилання в тексті — біле з підкресленням: брендовий колір на кольоровому тлі не дає AA. */
const GlobalTitle = styled.p<{ $device: GlobalAlertDevice }>`
  flex: 1;
  min-width: 0;
  margin: 0;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme, $device }) => theme.typography.text[$device === 'desktop' ? 'm-14-strong' : 's-12-base']};

  a {
    border-radius: ${({ theme }) => theme.rounded.xs};
    color: inherit;
    text-decoration: underline;
  }

  a:focus-visible {
    outline: ${({ theme }) => theme.size['2']} solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: ${({ theme }) => theme.size['2']};
  }
`;

const GlobalTrailing = styled.div<{ $device: GlobalAlertDevice }>`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${({ theme, $device }) => theme.size[$device === 'desktop' ? '8' : '16']};
`;

/** Дія й закриття на mobile: текст чи іконка 20 без тла, зона натискання на 8 більша з усіх боків. */
const GlobalMini = styled.button`
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: ${({ theme }) => theme.size['20']};
  padding: 0;
  border: none;
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: none;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  cursor: pointer;

  &::before {
    content: '';
    position: absolute;
    inset: calc(${({ theme }) => theme.size['8']} * -1);
  }

  svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }

  &:focus-visible {
    outline: ${({ theme }) => theme.size['2']} solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: ${({ theme }) => theme.size['2']};
  }
`;

/**
 * Смуга на всю ширину сторінки з однією дією. Figma: «🧩 Components» → alert/global-inline (24573:51145).
 * Тло напівпрозоре, як у Figma: поверх контенту ставте її на непрозору підкладку.
 */
export function GlobalAlert({ variant = 'info', icon, device = 'desktop', title, actionLabel, onAction, onClose, closeLabel = 'Закрити', ...rest }: GlobalAlertProps) {
  const desktop = device === 'desktop';
  const glyph = icon ?? defaultIcons[variant];
  return (
    <GlobalRoot $variant={variant} $device={device} role={roleOf(variant)} {...rest}>
      <GlobalLeading $variant={variant} $device={device}>
        {desktop ? (
          <IconBox $variant={variant} aria-hidden>
            {glyph}
          </IconBox>
        ) : (
          <span data-icon aria-hidden>
            {glyph}
          </span>
        )}
        <GlobalTitle $device={device}>{title}</GlobalTitle>
      </GlobalLeading>
      {(actionLabel || onClose) && (
        <GlobalTrailing $device={device}>
          {actionLabel &&
            (desktop ? (
              <Button variant="secondary" size="md" onClick={onAction}>
                {actionLabel}
              </Button>
            ) : (
              <GlobalMini type="button" onClick={onAction}>
                {actionLabel}
              </GlobalMini>
            ))}
          {onClose &&
            (desktop ? (
              <Button variant="tertiary" size="md" icon={<CloseIcon />} aria-label={closeLabel} onClick={onClose} />
            ) : (
              <GlobalMini type="button" aria-label={closeLabel} onClick={onClose}>
                <CloseIcon />
              </GlobalMini>
            ))}
        </GlobalTrailing>
      )}
    </GlobalRoot>
  );
}

// ——— Callout ———

export interface CalloutProps extends CommonProps, Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: title. */
  title: ReactNode;
  /** Figma: description. З описом — layout=detailed, без нього — simple. */
  description?: ReactNode;
}

const CalloutRoot = styled.div<{ $detailed: boolean }>`
  display: flex;
  align-items: ${({ $detailed }) => ($detailed ? 'flex-start' : 'center')};
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme, $detailed }) => `${$detailed ? theme.size['12'] : theme.size['8']} ${theme.size['16']}`};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.marker.feedback['neutral-subtle']};
`;

/** Постійна підказка в контенті, без закриття. Figma: alert/callout (23202:2273). */
export function Callout({ variant = 'info', icon, title, description, ...rest }: CalloutProps) {
  const detailed = description !== undefined;
  return (
    <CalloutRoot $detailed={detailed} {...rest}>
      <IconBox $variant={variant} aria-hidden>
        {icon ?? defaultIcons[variant]}
      </IconBox>
      <TextBlock>
        <Title>{title}</Title>
        {detailed && <Description>{description}</Description>}
      </TextBlock>
    </CalloutRoot>
  );
}

// ——— CalloutMini ———

export interface CalloutMiniProps extends CommonProps, HTMLAttributes<HTMLDivElement> {
  /** Figma: title. */
  children: ReactNode;
}

const MiniRoot = styled.div<{ $variant: AlertVariant }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => `${theme.size['4']} ${theme.size['8']}`};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme, $variant }) => tones[$variant](theme).bg};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  /* Figma: текст у колір типу; для brand і neutral — білий, іконка brand лишається помаранчевою. */
  color: ${({ theme, $variant }) => ($variant === 'brand' || $variant === 'neutral' ? theme.content.usual.accent : tones[$variant](theme).fg)};

  & > [data-icon] {
    display: inline-flex;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
    color: ${({ theme, $variant }) => tones[$variant](theme).fg};
  }

  svg {
    width: 100%;
    height: 100%;
  }
`;

/** Короткий рядок-підказка, наприклад під полем чи в картці. Figma: alert/callout-mini (23135:14170). */
export function CalloutMini({ variant = 'info', icon, children, ...rest }: CalloutMiniProps) {
  return (
    <MiniRoot $variant={variant} {...rest}>
      <span data-icon aria-hidden>
        {icon ?? defaultIcons[variant]}
      </span>
      {children}
    </MiniRoot>
  );
}

// ——— Toast ———

export interface ToastProps extends CommonProps, Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: title. */
  title: ReactNode;
  /** Figma: description (`👀 description`). */
  description?: ReactNode;
  /** Figma: `👀 action-button` — текст кнопки дії, наприклад «Скасувати». */
  actionLabel?: string;
  onAction?: () => void;
  /** Закриття: кнопкою, Escape на тості або після `duration`. */
  onClose: () => void;
  closeLabel?: string;
  /** Скільки мілісекунд тост на екрані; смужка внизу показує залишок часу. 0 — не закривається сам. */
  duration?: number;
}

const ToastRoot = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  /* Figma: ширина 320px. */
  width: min(calc(${({ theme }) => theme.size['40']} * 8), 100%);
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action.base};
  box-shadow: ${({ theme }) => theme.shadow.floating};
`;

const ToastContent = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
`;

const Trailing = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

const drain = keyframes`
  from { transform: scaleX(1); }
  to { transform: scaleX(0); }
`;

/** Figma: progress/progress-mini — доріжка 2px, заповнення зменшується до кінця показу. */
const Progress = styled.div<{ $duration: number; $paused: boolean }>`
  height: ${({ theme }) => theme.size['2']};
  background: ${({ theme }) => theme.bg.action['w-base']};

  &::after {
    content: '';
    display: block;
    height: 100%;
    /* Figma: «➕ request/elev/400» — у код не вивантажували, це палітра grey/400. */
    background: ${({ theme }) => theme.color.palette.grey['400']};
    transform-origin: left;
    animation: ${drain} ${({ $duration }) => $duration}ms linear forwards;
    animation-play-state: ${({ $paused }) => ($paused ? 'paused' : 'running')};
  }

  @media (prefers-reduced-motion: reduce) {
    &::after {
      animation: none;
    }
  }
`;

/**
 * Спливаюче повідомлення. Figma: alert/toast (23135:13946).
 * Закривається сам через `duration`; таймер стоїть, поки курсор або фокус на тості (WCAG 2.2.1 — час можна продовжити).
 * Кнопка дії виконує `onAction` і закриває тост.
 * Розміщення на екрані й черга тостів — справа застосунку (контейнер з aria-live), тут — сам тост.
 */
export function Toast({
  variant = 'info',
  icon,
  title,
  description,
  actionLabel,
  onAction,
  onClose,
  closeLabel = 'Закрити',
  duration = 5000,
  onKeyDown,
  ...rest
}: ToastProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  const remaining = useRef(duration);

  useEffect(() => {
    if (!duration || paused) return;
    const started = Date.now();
    const timer = setTimeout(onClose, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current -= Date.now() - started;
    };
  }, [duration, paused, onClose]);

  return (
    <ToastRoot
      role={roleOf(variant)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
        onKeyDown?.(e);
      }}
      {...rest}
    >
      <ToastContent>
        {/* Figma: у тості іконка центрована по висоті тексту навіть з описом. */}
        <Leading $detailed={false}>
          <IconBox $variant={variant} aria-hidden>
            {icon ?? defaultIcons[variant]}
          </IconBox>
          <TextBlock>
            <Title>{title}</Title>
            {description !== undefined && <Description>{description}</Description>}
          </TextBlock>
        </Leading>
        <Trailing>
          {actionLabel && (
            // Дію виконано — тост закривається: інакше фокус лишається на кнопці й таймер стоїть, тост висить на новому екрані.
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                onAction?.();
                onClose();
              }}
            >
              {actionLabel}
            </Button>
          )}
          <Button variant="tertiary" size="md" icon={<CloseIcon />} aria-label={closeLabel} onClick={onClose} />
        </Trailing>
      </ToastContent>
      {duration > 0 && <Progress $duration={duration} $paused={paused} aria-hidden />}
    </ToastRoot>
  );
}

