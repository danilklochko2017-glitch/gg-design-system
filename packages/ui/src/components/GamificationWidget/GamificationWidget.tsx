'use client';

import { useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { CheckIcon, ChevronRightIcon, CopyIcon, TimerIcon } from '../../icons/icons.generated';
import { Loader } from '../Loader/Loader';
import { NotificationIndicator } from '../NotificationIndicator/NotificationIndicator';
import { RoundedButton } from '../RoundedButton/RoundedButton';

export interface GamificationWidgetProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: states login-* — картка гравця; без входу — банер GG Leagues. */
  login?: boolean;
  /** Куди веде картка: сторінка ліг або профіль. */
  href?: string;

  /** Без входу: заголовок і текст банера. */
  title?: ReactNode;
  subtitle?: ReactNode;

  /** Ім'я гравця (Figma: user). */
  name?: ReactNode;
  /** ID гравця; кнопка копіює його й на мить показує «Скопійовано» (state=login-copied). */
  userId?: string;
  idLabel?: string;
  copiedLabel?: string;
  copyLabel?: string;
  onCopyId?: (id: string) => void;
  /** Аватар у шестикутнику; без нього — порожній (state=login-new-no avatar). */
  avatar?: string;
  /** Figma: notification-indicator — червона крапка на аватарі (є нагорода чи новий рівень). */
  indicator?: boolean;
  indicatorLabel?: string;
  /** Нижня смуга: ліга, очки до наступної ліги, монети. */
  league?: ReactNode;
  points?: ReactNode;
  coins?: ReactNode;
  /** Figma: state=login-with time — скільки лишилося до кінця сезону. */
  seasonEndsIn?: ReactNode;
  seasonLabel?: ReactNode;

  /** Figma: state=loading. */
  loading?: boolean;
  /** Figma: gamification-widget-casino size=short — лише картинка 40px (згорнуте бічне меню). */
  compact?: boolean;
}

/** Figma: gamification-widget — bg/surface/sunken-1, рамка 1px brand 15% усередину (тінню — не додає висоти), заокруглення 8; hover — surface/base. */
const Root = styled.div<{ $compact: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 15%, transparent);
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['sunken-1']};

  &:has(a[data-main]:hover) {
    background: ${({ theme }) => theme.bg.surface.base};
  }

  ${({ $compact, theme }) =>
    $compact &&
    css`
      align-items: center;
      padding: ${theme.size['12']};
    `}
`;

/** Figma: ogin--confirmed — відступ 12, картинка 56 і текст через 12. */
const Main = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};
  min-height: calc(${({ theme }) => theme.size['40']} * 2);
  padding: ${({ theme }) => theme.size['12']};
`;

const Picture = styled.span<{ $size: 'md' | 'sm' }>`
  position: relative;
  flex-shrink: 0;
  width: ${({ theme, $size }) => ($size === 'sm' ? theme.size['40'] : `calc(${theme.size['40']} + ${theme.size['16']})`)};
  height: ${({ theme, $size }) => ($size === 'sm' ? theme.size['40'] : `calc(${theme.size['40']} + ${theme.size['16']})`)};

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  [data-dot] {
    position: absolute;
    /* Figma: notification-indicator 8px у правому верхньому куті картинки. */
    top: 0;
    right: 0;
  }
`;

const Details = styled.div<{ $gap: '4' | '8' }>`
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme, $gap }) => theme.size[$gap]};
  min-width: 0;
`;

/**
 * Посилання на всю картку: розтягнуте псевдоелементом, тож кнопка копіювання лишається окремою кнопкою поверх.
 * Figma: ім'я M-14 strong і шеврон 16 праворуч.
 */
const MainLink = styled.a`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  align-self: stretch;
  min-width: 0;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  text-decoration: none;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible::after {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
    border-radius: inherit;
  }

  [data-name] {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const Subtitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

/** Кнопка ID — над посиланням картки. */
const IdButton = styled(RoundedButton)`
  position: relative;
  z-index: 1;
`;

/** Figma: time — підпис S-12 і чип 24px (bg/action/w-base) з таймером; над ним лінія border/usual/base. */
const Season = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['8']} ${theme.size['12']}`};
  border-top: 1px solid ${({ theme }) => theme.border.usual.base};
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  [data-chip] {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['4']};
    height: ${({ theme }) => theme.size['24']};
    padding: 0 ${({ theme }) => theme.size['8']};
    border-radius: ${({ theme }) => theme.rounded.xl};
    background: ${({ theme }) => theme.bg.action['w-base']};
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

/** Figma: section-bottom — 24px, фон brand 5%, лінія згори brand 12%, три комірки через роздільники brand 15%; caption 10. */
const Stats = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin: 0;
  box-shadow: inset 0 1px 0 color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 12%, transparent);
  background: color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 5%, transparent);
  font: ${({ theme }) => theme.typography.caption['10-base']};

  & > div {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: ${({ theme }) => theme.size['4']};
    min-width: 0;
    padding: ${({ theme }) => `${theme.size['4']} ${theme.size['8']}`};
    white-space: nowrap;
  }

  & > div + div {
    border-left: 1px solid color-mix(in srgb, ${({ theme }) => theme.content.usual.brand} 15%, transparent);
  }

  dd {
    margin: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  img {
    display: block;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

const Loading = styled.div`
  display: grid;
  place-items: center;
  min-height: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['24']});
`;

/** Прихований текст для термінів dl: на екрані замість них іконки. */
const Term = styled.dt`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

/**
 * Картка гравця GG Leagues. Figma: «Кабінет — Персональні дані» → gamification-widget (6735:82932).
 * Без входу — банер ліг; з входом — аватар, ім'я, ID з копіюванням, ліга, очки й монети; за потреби — кінець сезону.
 */
export function GamificationWidget({
  login = false,
  href = '#',
  title = 'GG Leagues',
  subtitle = 'Заробляй, зростай, перемагай. Твій шлях на вершину починається тут.',
  name,
  userId,
  idLabel = 'ID',
  copiedLabel = 'Скопійовано',
  copyLabel = 'Скопіювати ID',
  onCopyId,
  avatar,
  indicator = false,
  indicatorLabel = 'Є нагорода',
  league,
  points,
  coins,
  seasonEndsIn,
  seasonLabel = 'До кінця сезону:',
  loading = false,
  compact = false,
  ...rest
}: GamificationWidgetProps) {
  const [copied, setCopied] = useState(false);
  const picture = login ? (avatar ?? assets['gamification/avatar-empty']) : assets['gamification/leagues'];

  if (loading) {
    return (
      <Root $compact={compact} aria-busy {...rest}>
        <Loading>
          <Loader label="Завантаження" />
        </Loading>
      </Root>
    );
  }

  if (compact) {
    return (
      <Root $compact {...rest}>
        <MainLink href={href} data-main aria-label={login ? String(name ?? title) : String(title)}>
          <Picture $size="sm">
            <img src={picture} alt="" />
            {indicator && <NotificationIndicator data-dot />}
          </Picture>
        </MainLink>
      </Root>
    );
  }

  const copy = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (!userId) return;
    void navigator.clipboard?.writeText(userId);
    onCopyId?.(userId);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Root $compact={false} {...rest}>
      <Main>
        <Picture $size="md">
          <img src={picture} alt="" />
          {indicator && <NotificationIndicator data-dot />}
        </Picture>
        <Details $gap={login ? '8' : '4'}>
          <MainLink href={href} data-main>
            <span data-name>{login ? name : title}</span>
            {/* Скринрідер чує ім'я й, якщо є, «є нагорода». */}
            {indicator && <Term as="span">, {indicatorLabel}</Term>}
            <ChevronRightIcon aria-hidden />
          </MainLink>
          {login ? (
            userId && (
              <IdButton
                variant={copied ? 'success' : 'default'}
                trailingIcon={copied ? <CheckIcon /> : <CopyIcon />}
                aria-label={copied ? copiedLabel : `${copyLabel}: ${userId}`}
                onClick={copy}
              >
                {copied ? copiedLabel : `${idLabel}: ${userId}`}
              </IdButton>
            )
          ) : (
            <Subtitle>{subtitle}</Subtitle>
          )}
        </Details>
      </Main>
      {login && seasonEndsIn && (
        <Season>
          <span>{seasonLabel}</span>
          <span data-chip>
            <TimerIcon aria-hidden />
            {seasonEndsIn}
          </span>
        </Season>
      )}
      {login && (league !== undefined || points !== undefined || coins !== undefined) && (
        <Stats>
          <div>
            <Term>Ліга</Term>
            <dd>{league}</dd>
          </div>
          <div>
            <Term>Очки</Term>
            <dd>
              <img src={assets['gamification/points']} alt="" />
            </dd>
            <dd>{points}</dd>
          </div>
          <div>
            <Term>Монети</Term>
            <dd>
              <img src={assets['gamification/coin']} alt="" />
            </dd>
            <dd>{coins}</dd>
          </div>
        </Stats>
      )}
    </Root>
  );
}
