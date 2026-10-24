'use client';

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { FavoriteFillIcon, FavoriteOutlineIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { Skeleton } from '../Skeleton/Skeleton';

/** Figma: device — desktop (158, текст M-14) чи mobile (120, текст S-12). Ширина картки — від контейнера. */
export type GameCardDevice = 'desktop' | 'mobile';

export interface GameCardProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> {
  /** Обкладинка гри, квадрат. */
  image: string;
  /** Figma: text → назва гри. */
  title: ReactNode;
  /** Figma: text → провайдер. */
  provider?: ReactNode;
  device?: GameCardDevice;
  /** Figma: badge — CustomBadge у лівому верхньому куті (New, Tournament). */
  badge?: ReactNode;
  /** Figma: favorites — зірочка у правому верхньому куті. */
  favorite?: boolean;
  onFavoriteChange?: (favorite: boolean, event: MouseEvent<HTMLButtonElement>) => void;
  favoriteLabel?: string;
  /** Figma: demo — при наведенні оверлей «Play now» і «Demo». */
  onPlay?: () => void;
  onDemo?: () => void;
  playLabel?: string;
  demoLabel?: string;
  /** Figma: loading=On — скелетон замість обкладинки й тексту. */
  loading?: boolean;
}

const Root = styled.div<{ $device: GameCardDevice }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Cover = styled.div`
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['w-base']};

  & > a {
    display: block;
    width: 100%;
    height: 100%;
  }

  & > a > img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  & > a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }
`;

const CoverSkeleton = styled(Skeleton)`
  aspect-ratio: 1;
`;

const BadgeSlot = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.size['4']};
  left: ${({ theme }) => theme.size['4']};
  max-width: calc(100% - ${({ theme }) => theme.size['40']});
  pointer-events: none;
`;

// Figma: favorites — Button tertiary 32 у правому верхньому куті; під ним градієнт для контрасту на світлій обкладинці.
const Favorite = styled(Button)`
  position: absolute;
  top: 0;
  right: 0;
  z-index: 1;
`;

// Figma: box-buttons — затемнення rgba(0,12,16,0.8) поверх обкладинки, кнопки на всю ширину знизу.
const Overlay = styled.div<{ $device: GameCardDevice }>`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme, $device }) => `${$device === 'desktop' ? theme.size['32'] : theme.size['24']} ${theme.size['8']} ${theme.size['8']}`};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  opacity: 0;
  transition: opacity 0.15s ease;

  ${Cover}:hover &,
  ${Cover}:focus-within & {
    opacity: 0.92;
  }

  & > button {
    width: 100%;
  }
`;

const Text = styled.div<{ $device: GameCardDevice }>`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;

  ${({ theme, $device }) =>
    $device === 'desktop'
      ? css`
          --title: ${theme.typography.text['m-14-strong']};
          --provider: ${theme.typography.text['m-14-base']};
        `
      : css`
          --title: ${theme.typography.text['s-12-strong']};
          --provider: ${theme.typography.text['s-12-base']};
        `}
`;

const Title = styled.a`
  overflow: hidden;
  color: inherit;
  font: var(--title);
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
  }
`;

const Provider = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.content.usual.regular};
  font: var(--provider);
  text-overflow: ellipsis;
  white-space: nowrap;
`;

/**
 * Картка гри казино: обкладинка-посилання, бейдж, обране, оверлей «Play now / Demo», назва й провайдер.
 * Figma: «🧩 Components» → 🎰 CASINO → game-card-new (16462:5708).
 */
export function GameCard({
  image,
  title,
  provider,
  device = 'desktop',
  badge,
  favorite,
  onFavoriteChange,
  favoriteLabel = 'Add to favourites',
  onPlay,
  onDemo,
  playLabel = 'Play now',
  demoLabel = 'Demo',
  loading = false,
  href,
  className,
  style,
  ...rest
}: GameCardProps) {
  if (loading) {
    return (
      <Root $device={device} className={className} style={style} aria-busy="true">
        <CoverSkeleton width="100%" radius="m" />
        <Skeleton width="80%" height="var(--size-16)" radius="s" />
        <Skeleton width="50%" height="var(--size-12)" radius="s" />
      </Root>
    );
  }
  return (
    <Root $device={device} className={className} style={style}>
      <Cover>
        <a href={href} tabIndex={-1} aria-hidden {...rest}>
          <img src={image} alt="" loading="lazy" />
        </a>
        {badge && <BadgeSlot>{badge}</BadgeSlot>}
        {(onPlay || onDemo) && (
          <Overlay $device={device}>
            {onPlay && (
              <Button variant="primary" size="md" onClick={onPlay}>
                {playLabel}
              </Button>
            )}
            {onDemo && (
              <Button variant="tertiary" size="md" onClick={onDemo}>
                {demoLabel}
              </Button>
            )}
          </Overlay>
        )}
        {onFavoriteChange && (
          <Favorite
            variant="tertiary"
            size="md"
            icon={favorite ? <FavoriteFillIcon /> : <FavoriteOutlineIcon />}
            aria-label={favoriteLabel}
            aria-pressed={Boolean(favorite)}
            onClick={(e) => onFavoriteChange(!favorite, e)}
          />
        )}
      </Cover>
      <Text $device={device}>
        <Title href={href}>{title}</Title>
        {provider && <Provider>{provider}</Provider>}
      </Text>
    </Root>
  );
}
