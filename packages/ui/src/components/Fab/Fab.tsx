'use client';

import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type MouseEvent } from 'react';
import styled, { css } from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { ChatIcon, CloseIcon, CoreGeneralTournamentsIcon, ScrollToTopIcon } from '../../icons/icons.generated';

// Плаваючі кнопки поверх сторінки. Figma: Buttons → FAB.
// Положення на екрані (fixed, відступи від краю) задає екран, а не кнопка.

const focusRing = css`
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

// ——— Нагору ———

const ScrollRoot = styled.button`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['2']};
  height: ${({ theme }) => theme.size['32']};
  padding: 0 ${({ theme }) => theme.size['8']} 0 ${({ theme }) => theme.size['4']};
  border: none;
  border-radius: ${({ theme }) => theme.size['16']};
  background: ${({ theme }) => theme.bg.action['raised-10']};
  color: ${({ theme }) => theme.content.usual['on-light']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  white-space: nowrap;
  cursor: pointer;

  &:hover,
  &:active {
    background: ${({ theme }) => theme.bg.action['selected-hover']};
    /* Figma: drop shadow 0 0 24 #000 20% — токена немає, колір від color/black. */
    box-shadow: 0 0 ${({ theme }) => theme.size['24']} color-mix(in srgb, ${({ theme }) => theme.color.black} 20%, transparent);
  }

  ${focusRing}

  svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

export interface ScrollToTopFabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Текст на кнопці. */
  label?: string;
}

/** «Нагору». Figma: fab/scroll-to-top (9987:2590). Типово плавно прокручує сторінку на початок. */
export const ScrollToTopFab = forwardRef<HTMLButtonElement, ScrollToTopFabProps>(function ScrollToTopFab(
  { label = 'Нагору', onClick, type = 'button', ...rest },
  ref,
) {
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };
  return (
    <ScrollRoot ref={ref} type={type} onClick={handleClick} {...rest}>
      <ScrollToTopIcon />
      {label}
    </ScrollRoot>
  );
});

// ——— Чат ———

const ChatRoot = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  /* Figma: 56px. */
  width: calc(${({ theme }) => theme.size['28']} * 2);
  height: calc(${({ theme }) => theme.size['28']} * 2);
  padding: 0;
  border: none;
  border-radius: 50%;
  /* Figma: «➕ request/elev/0» — у код не вивантажували, це та сама палітра grey/0. */
  background: ${({ theme }) => theme.color.palette.grey['0']};
  color: ${({ theme }) => theme.content.usual.brand};
  cursor: pointer;

  ${focusRing}

  svg[data-chat] {
    width: ${({ theme }) => theme.size['28']};
    height: ${({ theme }) => theme.size['28']};
  }

  svg[data-close] {
    width: calc(${({ theme }) => theme.size['28']} * 4 / 3);
    height: calc(${({ theme }) => theme.size['28']} * 4 / 3);
  }
`;

export interface ChatFabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma: state=open — замість іконки чату хрестик. */
  open?: boolean;
  openLabel?: string;
  closeLabel?: string;
}

/** Кнопка чату підтримки. Figma: fab/chat (9768:1441). */
export const ChatFab = forwardRef<HTMLButtonElement, ChatFabProps>(function ChatFab(
  { open = false, openLabel = 'Відкрити чат підтримки', closeLabel = 'Закрити чат', type = 'button', ...rest },
  ref,
) {
  return (
    <ChatRoot ref={ref} type={type} aria-expanded={open} aria-label={open ? closeLabel : openLabel} {...rest}>
      {open ? <CloseIcon data-close /> : <ChatIcon data-chat />}
    </ChatRoot>
  );
});

// ——— Турніри ———

const TournamentBox = styled.span<{ $full: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  ${({ $full, theme }) =>
    $full
      ? css`
          /* Figma: заввишки 36px, відступ ліворуч 8. */
          height: calc(${theme.size['32']} + ${theme.size['4']});
          padding: 0 ${theme.size['8']};
        `
      : css`
          width: ${theme.size['40']};
          height: ${theme.size['40']};
          justify-content: center;
        `}
  /* Figma: r6 — між rounded/S (4) і M (8). */
  border-radius: calc(${({ theme }) => theme.size['2']} * 3);
  /* Figma: #1c1c1c 70% + градієнт brand → прозорий, обводка brand, blur 4, помаранчеве світіння. Кольори від токенів. */
  background:
    linear-gradient(133deg, color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 50%, transparent), transparent 85%),
    color-mix(in srgb, ${({ theme }) => theme.color.palette.grey['900']} 70%, transparent);
  box-shadow:
    inset 0 0 0 1px ${({ theme }) => theme.border.usual.brand},
    0 ${({ theme }) => `calc(${theme.size['2']} * 3) ${theme.size['24']} ${theme.size['2']}`} color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 55%, transparent);
  backdrop-filter: blur(${({ theme }) => theme.size['4']});
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  white-space: nowrap;
`;

const Hexagon = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  color: ${({ theme }) => theme.content.usual.brand};

  svg[data-shape] {
    position: absolute;
    inset: 0;
    margin: auto;
    width: 87%;
    height: 95%;
  }

  svg[data-icon] {
    position: relative;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
    color: ${({ theme }) => theme.content.usual.accent};
  }
`;

const Decoration = styled.img`
  position: absolute;
  /* Figma: значок виступає за кут на 7–8px. */
  top: calc(${({ theme }) => theme.size['4']} * -1.75);
  right: calc(${({ theme }) => theme.size['8']} * -1);
  width: calc(${({ theme }) => theme.size['22']});
  height: auto;
  pointer-events: none;
`;

const TournamentLink = styled.a`
  display: inline-flex;
  text-decoration: none;
  border-radius: calc(${({ theme }) => theme.size['2']} * 3);
  ${focusRing}
`;

export interface TournamentFabProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Figma: full=on — з підписом. */
  full?: boolean;
  label?: string;
  /** Figma: decoration — сезонний значок у куті (зараз — новорічна шапка). */
  decoration?: boolean;
}

/** Посилання на турніри. Figma: fab/tournament (9910:3289). */
export const TournamentFab = forwardRef<HTMLAnchorElement, TournamentFabProps>(function TournamentFab(
  { full = false, label = 'Турніри', decoration = true, ...rest },
  ref,
) {
  return (
    <TournamentLink ref={ref} aria-label={full ? undefined : label} {...rest}>
      <TournamentBox $full={full}>
        <Hexagon>
          <svg data-shape viewBox="0 0 27.7128 30.232" fill="currentColor" aria-hidden>
            <path d="M10.9993 0.765569C12.7673 -0.25519 14.9455 -0.25519 16.7135 0.765569L24.8557 5.46643C26.6237 6.48718 27.7128 8.37362 27.7128 10.4151V19.8169C27.7128 21.8584 26.6237 23.7448 24.8557 24.7656L16.7135 29.4664C14.9455 30.4872 12.7673 30.4872 10.9993 29.4664L2.85714 24.7656C1.08914 23.7448 0 21.8584 0 19.8169V10.4151C0 8.37362 1.08914 6.48718 2.85714 5.46643L10.9993 0.765569Z" />
          </svg>
          <CoreGeneralTournamentsIcon data-icon />
        </Hexagon>
        {full && label}
        {decoration && <Decoration src={assets['fab/decoration']} alt="" />}
      </TournamentBox>
    </TournamentLink>
  );
});
