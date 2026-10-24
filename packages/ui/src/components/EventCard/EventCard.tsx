'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled from 'styled-components';
import { FavoriteFillIcon, FavoriteOutlineIcon } from '../../icons/icons.generated';
import { MarketGroup, type MarketGroupProps } from '../Market/MarketGroup';
import { TeamLogo } from '../TeamLogo/TeamLogo';

export interface EventTeam {
  name: string;
  logo?: string;
  /** Рахунок матчу (live): «36». */
  score?: ReactNode;
  /** Рахунок поточного періоду (карта, сет) — у темній плашці праворуч: «1». */
  period?: ReactNode;
  /** Колір рахунку: виграє / програє (live). */
  leading?: boolean;
  trailing?: boolean;
}

export interface EventCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  home: EventTeam;
  away: EventTeam;
  /** Figma: vs live=on — команди рядками з рахунком; live=off — логотипи по краях, час по центру. */
  live?: boolean;
  /** Передматчевий час по центру: «18:00» і підпис «Today» / «08.03.2024». */
  time?: ReactNode;
  date?: ReactNode;
  /** Figma: top → description — теги стану й можливостей (Tag). */
  tags?: ReactNode;
  /** Смуга ліги над карткою, як у продукті (ggbet.ua): іконка виду спорту й назва турніру. */
  league?: { name: ReactNode; icon?: ReactNode; href?: string };
  /** Ринки події під командами (один ряд без назви). */
  markets?: MarketGroupProps['markets'];
  /** Кілька ринків з назвами в ряд, як у продукті: «1x2» (3 комірки) і «Фора» (1). Ширина групи — за кількістю комірок. */
  marketGroups?: { title: ReactNode; markets: MarketGroupProps['markets'] }[];
  /** Вирівнювання комірок: start — як у продукті. */
  marketAlign?: MarketGroupProps['align'];
  moreLabel?: MarketGroupProps['moreLabel'];
  moreAriaLabel?: string;
  onMore?: MarketGroupProps['onMore'];
  /** Figma: button/rounded із зірочкою — подія в обраному. */
  favorite?: boolean;
  onFavoriteChange?: (favorite: boolean, event: MouseEvent<HTMLButtonElement>) => void;
  favoriteLabel?: string;
  /** Назва події для скринрідера (типово «Команда — Команда»). */
  'aria-label'?: string;
  /** Більше повітря всередині (16 замість 12, команди з відступом 8) — для вітрини турнірів, як у Figma. */
  spacious?: boolean;
}

// Обгортка: смуга ліги й тіло картки окремими плитками з просвітом 1px (як у продукті).
const Root = styled.article`
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  color: ${({ theme }) => theme.content.usual.accent};
`;

// spacious — як картка Prematch у вітрині турнірів (Figma 12371:135480): 16 з усіх боків і 16 між частинами.
const Body = styled.div<{ $spacious: boolean }>`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: ${({ theme, $spacious }) => ($spacious ? theme.size['16'] : theme.size['12'])};
  padding: ${({ theme, $spacious }) => ($spacious ? theme.size['16'] : `${theme.size['8']} ${theme.size['16']} ${theme.size['16']}`)};
  background: ${({ theme }) => theme.bg.surface.base};
`;

// Продукт: смуга 40, відступи 16, іконка 24 і назва турніру S-12 сірим.
const League = styled.a`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['40']};
  padding: 0 ${({ theme }) => theme.size['16']};
  background: ${({ theme }) => theme.bg.surface.base};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-decoration: none;

  & > span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  svg,
  img {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  &[href]:hover {
    color: ${({ theme }) => theme.content.usual.accent};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }
`;

const Groups = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  min-height: ${({ theme }) => theme.size['24']};
`;

const Tags = styled.div`
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
`;

// Figma: button/rounded 24 — w-base, rounded L, іконка 16.
const Favorite = styled.button<{ $on: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['24']};
  height: ${({ theme }) => theme.size['24']};
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.l};
  background: ${({ theme }) => theme.bg.action['w-base']};
  color: ${({ theme, $on }) => ($on ? theme.content.usual.brand : theme.content.usual.accent)};
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.bg.action['w-active']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }
`;

// ——— vs live=on: команди рядками ———

const Rows = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['2']};

  & > hr {
    width: 100%;
    height: 1px;
    margin: 0;
    border: 0;
    background: ${({ theme }) => theme.border.usual['w-base']};
  }
`;

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['20']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

const Name = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Score = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding-left: ${({ theme }) => theme.size['12']};
  box-shadow: inset 1px 0 0 ${({ theme }) => theme.border.usual['w-base']};
`;

const Points = styled.span<{ $leading?: boolean; $trailing?: boolean }>`
  min-width: ${({ theme }) => theme.size['24']};
  color: ${({ theme, $leading, $trailing }) =>
    $leading ? theme.content.marker.result.win : $trailing ? theme.content.marker.result.lose : theme.content.usual.regular};
  text-align: right;
`;

const Period = styled.span`
  min-width: calc(${({ theme }) => theme.size['20']} + ${({ theme }) => theme.size['4']});
  padding: ${({ theme }) => `${theme.size['2']} ${theme.size['8']}`};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface['b-base']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  text-align: center;
`;

// ——— vs live=off: логотипи по краях, час по центру ———

const Columns = styled.div<{ $spacious: boolean }>`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme, $spacious }) => ($spacious ? `${theme.size['8']} 0` : 0)};
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  text-align: center;

  & > span:last-child {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Time = styled.span`
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
`;

const Day = styled.span`
  font: ${({ theme }) => theme.typography.caption['10-base']};
`;

function TeamRow({ team }: { team: EventTeam }) {
  return (
    <Row>
      <TeamLogo src={team.logo} name={team.name} size="sm" />
      <Name>{team.name}</Name>
      {(team.score !== undefined || team.period !== undefined) && (
        <Score>
          {team.score !== undefined && (
            <Points $leading={team.leading} $trailing={team.trailing}>
              {team.score}
            </Points>
          )}
          {team.period !== undefined && <Period>{team.period}</Period>}
        </Score>
      )}
    </Row>
  );
}

/**
 * Картка події: теги стану, команди з рахунком (live) чи часом початку, ряд ринків і «+N».
 * Figma: «🧩 Components» → Event → event-card bg=bet (21338:2447); команди — vs (21092:9505), ринки — bets (21092:9796).
 */
export function EventCard({
  home,
  away,
  live = false,
  time,
  date,
  tags,
  league,
  markets,
  marketGroups,
  marketAlign,
  moreLabel,
  moreAriaLabel,
  onMore,
  favorite,
  onFavoriteChange,
  favoriteLabel = 'Add to favourites',
  spacious = false,
  'aria-label': ariaLabel,
  ...rest
}: EventCardProps) {
  return (
    <Root aria-label={ariaLabel ?? `${home.name} — ${away.name}`} {...rest}>
      {league && (
        <League href={league.href}>
          {league.icon}
          <span>{league.name}</span>
        </League>
      )}
      <Body $spacious={spacious}>
      {(tags || onFavoriteChange) && (
        <Top>
          {onFavoriteChange && (
            <Favorite type="button" $on={Boolean(favorite)} aria-pressed={Boolean(favorite)} aria-label={favoriteLabel} onClick={(e) => onFavoriteChange(!favorite, e)}>
              {favorite ? <FavoriteFillIcon /> : <FavoriteOutlineIcon />}
            </Favorite>
          )}
          <Tags>{tags}</Tags>
        </Top>
      )}
      {live ? (
        <Rows>
          <TeamRow team={home} />
          <hr />
          <TeamRow team={away} />
        </Rows>
      ) : (
        <Columns $spacious={spacious}>
          <Column>
            <TeamLogo src={home.logo} name={home.name} size="lg" />
            <span>{home.name}</span>
          </Column>
          <Column>
            {time && <Time>{time}</Time>}
            {date && <Day>{date}</Day>}
          </Column>
          <Column>
            <TeamLogo src={away.logo} name={away.name} size="lg" />
            <span>{away.name}</span>
          </Column>
        </Columns>
      )}
      {markets && markets.length > 0 && <MarketGroup markets={markets} align={marketAlign} moreLabel={moreLabel} moreAriaLabel={moreAriaLabel} onMore={onMore} />}
      {marketGroups && marketGroups.length > 0 && (
        <Groups>
          {marketGroups.map((group, i) => (
            <MarketGroup
              key={i}
              title={group.title}
              markets={group.markets}
              align={marketAlign}
              style={{ flex: group.markets.length }}
              moreLabel={i === marketGroups.length - 1 ? moreLabel : undefined}
              moreAriaLabel={moreAriaLabel}
              onMore={onMore}
            />
          ))}
        </Groups>
      )}
      </Body>
    </Root>
  );
}
