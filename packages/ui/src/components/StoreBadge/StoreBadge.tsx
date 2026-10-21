'use client';

import type { AnchorHTMLAttributes } from 'react';
import styled from 'styled-components';
import { assets } from '../../assets/assets.generated';

export type StoreMarket = 'ios' | 'android';
/** Мови бейджів, вивантажені з Figma. Інші (DE, PL, …) — покласти SVG у src/assets/store і запустити `pnpm assets`. */
export type StoreLocale = 'en' | 'uk';

export interface StoreBadgeProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  /** Figma: market (iOS / Android). */
  market: StoreMarket;
  /** Figma: localization. */
  locale?: StoreLocale;
  href: string;
}

const labels: Record<StoreLocale, Record<StoreMarket, string>> = {
  en: { ios: 'Download on the App Store', android: 'Get it on Google Play' },
  // Як на самих бейджах з Figma.
  uk: { ios: 'Завантажити в App Store', android: 'Отримати в Google Play' },
};

const Link = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  /* Figma: 162×48 — однаковий розмір для всіх мов, логотип по центру. */
  width: calc(${({ theme }) => theme.size['40']} * 4 + ${({ theme }) => theme.size['2']});
  height: calc(${({ theme }) => theme.size['24']} * 2);
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action['sunken-5']};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  img {
    display: block;
    max-width: 85%;
    height: auto;
  }
`;

/** Бейдж App Store / Google Play. Figma: Buttons → Store buttons → store-badge (9916:8082). */
export function StoreBadge({ market, locale = 'en', href, ...rest }: StoreBadgeProps) {
  return (
    <Link href={href} aria-label={labels[locale][market]} {...rest}>
      <img src={assets[`store/${market}-${locale}`]} alt="" />
    </Link>
  );
}
