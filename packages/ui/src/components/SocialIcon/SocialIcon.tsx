import styled from 'styled-components';
import { assets } from '../../assets/assets.generated';

/** Соцмережі й месенджери, що вже вивантажені з Figma (❖ Logos → social_icons, state=✅ bg). Інші — `pnpm assets` після вивантаження SVG. */
export const socialNetworks = ['telegram', 'whatsapp', 'viber'] as const;
export type SocialNetwork = (typeof socialNetworks)[number];

const sources: Record<SocialNetwork, string> = {
  telegram: assets['social/telegram'],
  whatsapp: assets['social/whatsapp'],
  viber: assets['social/viber'],
};

/**
 * Кольорові лого месенджерів (фірмові квадрати зі скругленням) — з макету команди 8a0Bjtsbu6tWIuzVFdtm4Y, 6193:7810 (кнопки VIP-менеджера);
 * у ❖ Logos їх немає. Растр 80×80 (4× від 20).
 */
const colorSources: Record<SocialNetwork, string> = {
  telegram: assets['social/telegram-color'],
  whatsapp: assets['social/whatsapp-color'],
  viber: assets['social/viber-color'],
};

const Img = styled.img<{ $size: string; $color: boolean }>`
  display: block;
  flex-shrink: 0;
  width: ${({ $size }) => $size};
  height: ${({ $size }) => $size};
  border-radius: ${({ theme, $color }) => ($color ? theme.rounded.s : '0')};
`;

export interface SocialIconProps {
  /** Figma: social-network. */
  network: SocialNetwork;
  /** md — 24 (як у Figma), sm — 20. */
  size?: 'sm' | 'md';
  /** Кольорове фірмове лого замість білого: кнопки зв'язку, де мережу треба впізнати з першого погляду (VIP-менеджер). */
  colored?: boolean;
}

/**
 * Лого соцмережі чи месенджера. Figma: ❖ Logos → social_icons (13309:27), 24×24, біле на темному тлі.
 * Декоративне: назву мережі завжди дає кнопка чи посилання поруч (текстом або aria-label).
 */
export function SocialIcon({ network, size = 'md', colored = false }: SocialIconProps) {
  return (
    <Img
      src={(colored ? colorSources : sources)[network]}
      alt=""
      aria-hidden
      $color={colored}
      $size={size === 'sm' ? 'var(--size-20)' : 'var(--size-24)'}
    />
  );
}
