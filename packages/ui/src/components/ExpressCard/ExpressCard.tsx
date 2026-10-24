'use client';

import { useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import styled from 'styled-components';
import { ArrowMiniBottomIcon, ArrowMiniTopIcon, CoefBoostIcon, ResultLoseIcon, ResultWinIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';

/**
 * Figma: type — mono (усі вибори з одного турніру, без логотипів), cross (вибори з різних турнірів — біля кожного
 * логотип турніру в плитці 32), betbuilder (кілька ринків однієї події, лінія-таймлайн).
 */
export type ExpressCardType = 'cross' | 'mono' | 'betbuilder';

export interface ExpressSelection {
  /** Вибір: «1st Half - Liverpool FC» (cross / mono) або команда «Металіст 1925» (betbuilder). */
  title: ReactNode;
  /** Ринок для betbuilder: «Перемога», «1 тайм - 1X2». */
  market?: ReactNode;
  /** Коефіцієнт вибору (cross / mono). */
  odds?: ReactNode;
  /** Подія під вибором: «Liverpool FC vs Southampton FC». */
  event?: ReactNode;
  /** Дата й час або позначка LIVE. */
  date?: ReactNode;
  /** Логотип турніру ліворуч — для type=cross (Figma: плитка 32, action/raised-3, rounded XS). */
  logo?: ReactNode;
}

export interface ExpressCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  type?: ExpressCardType;
  /** Figma: card name — вид спорту чи назва події. */
  title: ReactNode;
  /** Figma: title-icon — іконка 24 (спорт) чи 32 (betbuilder). */
  icon?: ReactNode;
  /** Підзаголовок під назвою (betbuilder): дата й час події. */
  subtitle?: ReactNode;
  /** Figma: badge — CustomBadge праворуч від назви. */
  badge?: ReactNode;
  /** Figma: live — червона плашка LIVE. */
  live?: ReactNode;
  selections: ExpressSelection[];
  /** Скільки виборів видно до «Show more». Figma: show more. */
  visible?: number;
  showMoreLabel?: string;
  hideLabel?: string;
  /** Загальний коефіцієнт на кнопці «Add to coupon - 3.51». */
  total: ReactNode;
  /** Зміна загального коефіцієнта — стрілка біля нього. */
  trend?: 'up' | 'down';
  /** Коефіцієнт до бусту — закреслений перед новим, з блискавкою (як у продукті ggbet.ua). */
  oldTotal?: ReactNode;
  /** Текст на кнопці; null — лише коефіцієнти, як у продукті. */
  addLabel?: string | null;
  /** Назва кнопки для скринрідера, коли тексту немає. */
  addAriaLabel?: string;
  onAdd?: (event: MouseEvent<HTMLButtonElement>) => void;
}

const Root = styled.article`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
  min-width: 0;
  padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-height: ${({ theme }) => theme.size['24']};
`;

const Icon = styled.span<{ $big: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  width: ${({ theme, $big }) => ($big ? theme.size['32'] : theme.size['24'])};
  height: ${({ theme, $big }) => ($big ? theme.size['32'] : theme.size['24'])};

  svg,
  img {
    width: 100%;
    height: 100%;
  }
`;

const Heading = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;

  & > h3 {
    margin: 0;
    overflow: hidden;
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  & > p {
    margin: 0;
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
  }
`;

// Figma: date-live → live — червона плашка 24×12, rounded XS.
const Live = styled.span`
  flex-shrink: 0;
  padding: 0 ${({ theme }) => theme.size['2']};
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: ${({ theme }) => theme.bg.marker.global.live};
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.caption['10-strong']};
  text-transform: uppercase;
`;

const List = styled.ol<{ $timeline: boolean }>`
  display: flex;
  flex-direction: column;
  margin: 0;
  padding: 0;
  list-style: none;

  & > li + li {
    margin-top: ${({ theme }) => theme.size['4']};
    padding-top: ${({ theme }) => theme.size['4']};
    box-shadow: ${({ theme, $timeline }) => ($timeline ? 'none' : `inset 0 1px 0 ${theme.bg.action.base}`)};
  }
`;

const Item = styled.li`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => theme.size['2']} 0;
`;

/** Figma «match-Info-2» → icon: плитка 32 на raised-3, логотип турніру по центру. */
const Logo = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  border-radius: ${({ theme }) => theme.rounded.xs};
  background: ${({ theme }) => theme.bg.action['raised-3']};

  img,
  svg {
    max-width: ${({ theme }) => theme.size['24']};
    max-height: ${({ theme }) => theme.size['24']};
  }
`;

const Details = styled.div`
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr) auto;
  column-gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  & > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;

const Pick = styled.span`
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
`;

const Odds = styled.span`
  color: ${({ theme }) => theme.content.marker.bet['coefficient-alt']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  text-align: right;
`;

const Muted = styled.span`
  color: ${({ theme }) => theme.content.usual.regular};
`;

const When = styled(Muted)`
  text-align: right;
`;

// Betbuilder: вибори на лінії з точками.
const Step = styled.li`
  position: relative;
  display: flex;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => `${theme.size['8']} 0 ${theme.size['8']} ${theme.size['16']}`};
  font: ${({ theme }) => theme.typography.text['s-12-base']};

  &::before {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: ${({ theme }) => theme.size['4']};
    width: 1px;
    background: ${({ theme }) => theme.border.usual['w-raised-1']};
  }

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: ${({ theme }) => theme.size['2']};
    width: ${({ theme }) => theme.size['4']};
    height: ${({ theme }) => theme.size['4']};
    margin-top: -2px;
    border-radius: 50%;
    background: ${({ theme }) => theme.content.usual.regular};
  }
`;

const Toggle = styled.button`
  display: inline-flex;
  align-self: flex-start;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: 0;
  border: 0;
  background: none;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  cursor: pointer;

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

const OldTotal = styled.s`
  margin-right: ${({ theme }) => theme.size['4']};
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

const Total = styled.span<{ $trend?: 'up' | 'down' }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['2']};
  color: ${({ theme, $trend }) => ($trend === 'down' ? theme.content.marker.result.lose : theme.content.marker.result.win)};

  svg {
    width: ${({ theme }) => theme.size['12']};
    height: ${({ theme }) => theme.size['12']};
  }
`;

/**
 * Готовий експрес чи бетбілдер: вибори з коефіцієнтами й одна кнопка «Add to coupon» із загальним коефіцієнтом.
 * Figma: «🧩 Components» → 🎴 Cards → Express → card-2 (13305:7608).
 */
export function ExpressCard({
  type = 'cross',
  title,
  icon,
  subtitle,
  badge,
  live,
  selections,
  visible = 3,
  showMoreLabel = 'Show more',
  hideLabel = 'Hide',
  total,
  trend,
  oldTotal,
  addLabel = 'Add to coupon',
  addAriaLabel,
  onAdd,
  ...rest
}: ExpressCardProps) {
  const [expanded, setExpanded] = useState(false);
  const collapsible = type !== 'betbuilder' && selections.length > visible;
  const shown = collapsible && !expanded ? selections.slice(0, visible) : selections;
  return (
    <Root {...rest}>
      <Header>
        {icon && (
          <Icon $big={type === 'betbuilder'} aria-hidden>
            {icon}
          </Icon>
        )}
        <Heading>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </Heading>
        {badge}
        {live && <Live>{live}</Live>}
      </Header>
      <List $timeline={type === 'betbuilder'}>
        {shown.map((s, i) =>
          type === 'betbuilder' ? (
            <Step key={i}>
              <Pick>{s.title}</Pick>
              {s.market && <Muted>· {s.market}</Muted>}
            </Step>
          ) : (
            <Item key={i}>
              {type === 'cross' && s.logo && <Logo aria-hidden>{s.logo}</Logo>}
              <Details>
                <Pick>{s.title}</Pick>
                <Odds>{s.odds}</Odds>
                <Muted>{s.event}</Muted>
                <When>{s.date}</When>
              </Details>
            </Item>
          ),
        )}
      </List>
      {collapsible && (
        <Toggle type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          {expanded ? hideLabel : showMoreLabel}
          {expanded ? <ArrowMiniTopIcon aria-hidden /> : <ArrowMiniBottomIcon aria-hidden />}
        </Toggle>
      )}
      <Button variant="outline" size="md" onClick={onAdd} aria-label={addAriaLabel} style={{ width: '100%', marginTop: 'auto' }}>
        {addLabel && (
          <>
            {addLabel}
            {' - '}
          </>
        )}
        <Total $trend={trend}>
          {oldTotal && <OldTotal>{oldTotal}</OldTotal>}
          {oldTotal && <CoefBoostIcon aria-hidden />}
          {total}
          {!oldTotal && trend === 'up' && <ResultWinIcon aria-hidden />}
          {!oldTotal && trend === 'down' && <ResultLoseIcon aria-hidden />}
        </Total>
      </Button>
    </Root>
  );
}
