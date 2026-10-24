'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { Button } from '../Button/Button';
import { LeagueProgress } from '../Progress/LeagueProgress';

export interface LeagueStat {
  /** Значення великим: «12/35», «Top 100», «456». */
  value?: ReactNode;
  /** Підпис унизу плитки: «Achievements». */
  label: ReactNode;
  /** Декоративна іконка 32 у правому верхньому куті (прозорість 15%) або логотип у колі (League Bonus). */
  icon?: ReactNode;
  /** Крапка-сповіщення біля іконки: є що забрати. */
  indicator?: boolean;
  href?: string;
}

/** Плитка можливості в стані guest: «Enter the top league», «Collect achievements». */
export interface LeagueFeature {
  /** Ілюстрація 60. */
  icon: ReactNode;
  title: ReactNode;
  description: ReactNode;
}

/** Figma: GG League state=not login — запрошення: арт, аватар-приклад, кнопка, плитки можливостей. */
export interface LeagueGuestProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  state: 'guest';
  /** Аватар-приклад ліворуч, 108 (у макеті — розмитий). */
  image: string;
  title: ReactNode;
  description?: ReactNode;
  /** Головна дія: «Create an avatar». */
  actionLabel?: ReactNode;
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void;
  features?: LeagueFeature[];
  /** Арт на тлі картки (помаранчеві хвилі). */
  art?: string;
}

export interface LeaguePlayerProps extends HTMLAttributes<HTMLElement> {
  state?: 'player';
  /** Аватар гравця в рамці ліги, 120. */
  avatar: string;
  name: ReactNode;
  /** Назва ліги великими: «SILVER LEAGUE». */
  league: ReactNode;
  /** Прогрес до наступної ліги. */
  progress: number;
  progressMax?: number;
  /** Підпис на прогресі: «50 / 200». */
  progressLabel?: ReactNode;
  /** Баланс монет праворуч від прогресу: «23 330». */
  coins?: ReactNode;
  /** Іконка монети; типово — gamification/coin, як у GamificationWidget. */
  coinIcon?: ReactNode;
  stats?: LeagueStat[];
}

export type LeagueCardProps = LeaguePlayerProps | LeagueGuestProps;

// Figma «Main Page» → GG League (12381:182907): surface/base, rounded M, 16; праворуч плитки action/base 184×118.
// У бібліотеці «🧩 Components» є лише частини (avatar-and-frame, progress bar) — блок зібрано за макетом команди.
const Root = styled.section`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['32']};
  padding: ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Profile = styled.div`
  display: flex;
  flex: 1 1 calc(${({ theme }) => theme.size['40']} * 10);
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;
`;

const Avatar = styled.img`
  flex-shrink: 0;
  width: calc(${({ theme }) => theme.size['40']} * 3);
  height: calc(${({ theme }) => theme.size['40']} * 3);
  object-fit: contain;
`;

const Who = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;
  max-width: calc(${({ theme }) => theme.size['40']} * 7 + ${({ theme }) => theme.size['16']});
`;

const Nick = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};

  & > h3 {
    margin: 0;
    overflow: hidden;
    font: ${({ theme }) => theme.typography.headline.h3};
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  & > span {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
    text-transform: uppercase;
  }
`;

// Figma: Profile progress bar — progress-bar sm-24 і плашка монет поруч, між ними 8.
const Progress = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};

  & > [role='progressbar'] {
    flex: 1;
    min-width: 0;
  }
`;

// Figma: плашка 24 — action/raised-3 (grey-550), rounded XS, 4/8, монета 14, caption 10.
const Coins = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  height: ${({ theme }) => theme.size['24']};
  padding: 0 ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: ${({ theme }) => theme.bg.action['raised-3']};
  font: ${({ theme }) => theme.typography.caption['10-base']};

  svg,
  img {
    width: ${({ theme }) => theme.size['14']};
    height: ${({ theme }) => theme.size['14']};
  }
`;

const Stats = styled.ul`
  display: grid;
  flex: 1 1 calc(${({ theme }) => theme.size['40']} * 18);
  grid-template-columns: repeat(auto-fit, minmax(calc(${({ theme }) => theme.size['40']} * 3), 1fr));
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  padding: 0;
  list-style: none;
`;

const Stat = styled.li`
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['24']};
  min-height: calc(${({ theme }) => theme.size['40']} * 3 - ${({ theme }) => theme.size['2']});
  padding: ${({ theme }) => theme.size['12']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action.base};

  & > a {
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }

  & > a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
  }
`;

const StatTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['32']};
  font: ${({ theme }) => theme.typography.headline.h3};
`;

// Плитка без значення (League Bonus): іконка 24 у колі 40 action/raised-3, крапка-сповіщення у куті кола.
const StatBadge = styled.span`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['40']};
  height: ${({ theme }) => theme.size['40']};
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.action['raised-3']};

  svg,
  img {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  & > span {
    top: ${({ theme }) => theme.size['4']};
    right: ${({ theme }) => theme.size['4']};
  }
`;

const StatIcon = styled.span<{ $muted: boolean }>`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
  opacity: ${({ $muted }) => ($muted ? 0.15 : 1)};

  svg,
  img {
    width: ${({ theme }) => theme.size['32']};
    height: ${({ theme }) => theme.size['32']};
  }
`;

const Dot = styled.span`
  position: absolute;
  top: 0;
  right: 0;
  width: ${({ theme }) => theme.size['8']};
  height: ${({ theme }) => theme.size['8']};
  border-radius: 50%;
  background: ${({ theme }) => theme.bg.marker.global.live};
`;

const StatLabel = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

// ——— state=guest ———
// Figma: sunken-2 (grey-900), rounded M, 16, між частинами 32; арт 1913×1753 зсунутий (-103, -831) — відтворюємо розміром і позицією фону.
const Guest = styled.section<{ $art?: string }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['32']};
  padding: ${({ theme }) => theme.size['16']};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ $art }) => ($art ? `url(${$art}) 16% 51.5% / 149.5% auto no-repeat, ` : '')}${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Invite = styled.div`
  display: flex;
  flex: 0 1 calc(${({ theme }) => theme.size['40']} * 11);
  align-items: center;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;
`;

// Figma: аватар-приклад 108 з розмиттям шару.
const Sample = styled.img`
  flex-shrink: 0;
  width: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['28']});
  height: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['28']});
  object-fit: contain;
`;

const InviteText = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;

  & > div {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.size['4']};
  }

  h3 {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }
`;

const Features = styled.ul`
  display: grid;
  flex: 1 1 calc(${({ theme }) => theme.size['40']} * 18);
  grid-template-columns: repeat(auto-fit, minmax(calc(${({ theme }) => theme.size['40']} * 6), 1fr));
  gap: ${({ theme }) => theme.size['8']};
  max-width: calc(${({ theme }) => theme.size['40']} * 20);
  margin: 0;
  padding: 0;
  list-style: none;
`;

// Figma: плитка 260×108 — action/base 60% з розмиттям 10, обводка raised (grey-550), rounded M, 8; іконка 60, між ними 12.
const Feature = styled.li`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['12']};
  min-height: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['28']});
  padding: ${({ theme }) => theme.size['16']} ${({ theme }) => theme.size['8']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: color-mix(in srgb, ${({ theme }) => theme.bg.action.base} 60%, transparent);
  box-shadow: inset 0 0 0 1px ${({ theme }) => theme.border.usual['raised-1']};
  backdrop-filter: blur(${({ theme }) => theme.size['10']});

  & > span {
    display: inline-flex;
    flex-shrink: 0;
    width: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['20']});
    height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['20']});
  }

  & > span img,
  & > span svg {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  & > div {
    display: flex;
    flex-direction: column;
    gap: ${({ theme }) => theme.size['8']};
    min-width: 0;
  }

  h4 {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-strong']};
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
  }
`;

function LeagueGuest({ image, title, description, actionLabel, onAction, features = [], art, state, ...rest }: LeagueGuestProps) {
  return (
    <Guest $art={art} data-state={state} {...rest}>
      <Invite>
        <Sample src={image} alt="" />
        <InviteText>
          <div>
            <h3>{title}</h3>
            {description && <p>{description}</p>}
          </div>
          {actionLabel && (
            <Button variant="primary" size="md" onClick={onAction}>
              {actionLabel}
            </Button>
          )}
        </InviteText>
      </Invite>
      {features.length > 0 && (
        <Features>
          {features.map((f, i) => (
            <Feature key={i}>
              <span aria-hidden>{f.icon}</span>
              <div>
                <h4>{f.title}</h4>
                <p>{f.description}</p>
              </div>
            </Feature>
          ))}
        </Features>
      )}
    </Guest>
  );
}

/** Блок GG League на головній: гравцю — аватар, ліга, прогрес і досягнення; гостю (state="guest") — запрошення з можливостями. */
export function LeagueCard(props: LeagueCardProps) {
  if (props.state === 'guest') return <LeagueGuest {...props} />;
  return <LeaguePlayer {...props} />;
}

function LeaguePlayer({ avatar, name, league, progress, progressMax = 100, progressLabel, coins, coinIcon, stats = [], state = 'player', ...rest }: LeaguePlayerProps) {
  return (
    <Root data-state={state} {...rest}>
      <Profile>
        <Avatar src={avatar} alt="" />
        <Who>
          <Nick>
            <h3>{name}</h3>
            <span>{league}</span>
          </Nick>
          <Progress>
            <LeagueProgress value={progress} max={progressMax} label={progressLabel} />
            {coins !== undefined && (
              <Coins>
                {coinIcon ?? <img src={assets['gamification/coin']} alt="" />}
                {coins}
              </Coins>
            )}
          </Progress>
        </Who>
      </Profile>
      {stats.length > 0 && (
        <Stats>
          {stats.map((s, i) => (
            <Stat key={i}>
              <StatTop>
                {s.value === undefined ? (
                  s.icon && (
                    <StatBadge aria-hidden>
                      {s.icon}
                      {s.indicator && <Dot />}
                    </StatBadge>
                  )
                ) : (
                  <>
                    <span>{s.value}</span>
                    {s.icon && (
                      <StatIcon $muted aria-hidden>
                        {s.icon}
                        {s.indicator && <Dot />}
                      </StatIcon>
                    )}
                  </>
                )}
              </StatTop>
              <StatLabel>{s.label}</StatLabel>
              {s.href && <a href={s.href} aria-label={typeof s.label === 'string' ? s.label : undefined} />}
            </Stat>
          ))}
        </Stats>
      )}
    </Root>
  );
}
