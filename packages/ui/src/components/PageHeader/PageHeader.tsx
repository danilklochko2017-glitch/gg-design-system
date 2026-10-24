'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { ChevronLeftIcon, InfoIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { Counter } from '../Counter/Counter';
import { Tooltip } from '../Tooltip/Tooltip';

type Heading = 'h1' | 'h2' | 'h3';

// ——— TitleField (layout/title-field) ———

export interface TitleFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma: title — підпис групи полів чи блоку. */
  title: ReactNode;
  /** Figma: `👀 icon` — іконка «i»; її вміст — підказка (Tooltip). */
  info?: ReactNode;
  /** Назва кнопки «i» для скринрідера. */
  infoLabel?: string;
  /** Figma: state=disabled. */
  disabled?: boolean;
}

/** Figma: 16px заввишки, S-12 сірий, «i» 16px через 4px; disabled — приглушені обидва. */
const FieldRoot = styled.div<{ $disabled: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme, $disabled }) => ($disabled ? theme.content.usual.disabled : theme.content.usual.regular)};
`;

const InfoButton = styled.button`
  display: inline-flex;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: help;

  svg {
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
    border-radius: 50%;
  }
`;

/** Підпис із підказкою «i». Figma: «🧩 Components» → layout/title-field (17798:77264). */
export function TitleField({ title, info, infoLabel = 'Докладніше', disabled = false, ...rest }: TitleFieldProps) {
  return (
    <FieldRoot $disabled={disabled} {...rest}>
      <span>{title}</span>
      {info && (
        <Tooltip content={info}>
          <InfoButton type="button" aria-label={infoLabel} disabled={disabled}>
            <InfoIcon aria-hidden />
          </InfoButton>
        </Tooltip>
      )}
    </FieldRoot>
  );
}

// ——— PageHeader (header-area-main-mobile / desktop) ———

export type PageHeaderLayout = 'center' | 'left' | 'compact' | 'desktop';

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  /**
   * Figma: header-area-main-mobile alignment center / left / subtitle (у коді compact) і header-area-main-desktop.
   * center — назва по центру між кнопками; left — назва після «назад», праворуч дропдаун чи дія; compact — менший рядок 32px.
   */
  layout?: PageHeaderLayout;
  /** Figma: `👀 btn-left` / `button-left` — кнопка «назад». З'являється, коли передано обробник. */
  onBack?: () => void;
  backLabel?: string;
  /** Figma: `👀 counter`. */
  counter?: number | string;
  /** Figma: `👀 btn-right` — дія праворуч: кнопка-іконка, дропдаун. */
  action?: ReactNode;
  /** Рівень заголовка в структурі сторінки. */
  as?: Heading;
}

const Header = styled.header<{ $layout: PageHeaderLayout }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: ${({ theme, $layout }) => ($layout === 'desktop' ? theme.size['12'] : theme.size['8'])};
  ${({ $layout, theme }) =>
    ({
      center: css`
        min-height: calc(${theme.size['40']} + ${theme.size['8']});
        padding: ${theme.size['12']} calc(${theme.size['40']} + ${theme.size['8']});
        justify-content: center;
      `,
      left: css`
        /* Figma: 48px; кнопка 32px + 8px згори й знизу. */
        min-height: calc(${theme.size['40']} + ${theme.size['8']});
        padding: ${theme.size['8']};
      `,
      compact: css`
        min-height: ${theme.size['32']};
      `,
      desktop: css``,
    })[$layout]}
`;

/** Figma: center — L-16 strong по центру; left — L-16 strong; compact — M-14 strong; desktop — H2. */
const Title = styled.h1<{ $layout: PageHeaderLayout }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  flex: 1;
  min-width: 0;
  margin: 0;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme, $layout }) =>
    $layout === 'desktop' ? theme.typography.headline.h2 : $layout === 'compact' ? theme.typography.text['m-14-strong'] : theme.typography.text['l-16-strong']};
  ${({ $layout }) => $layout === 'center' && 'justify-content: center; text-align: center;'}

  [data-text] {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  /* У Figma лічильник desktop — xs-20; заголовок H2 не стискає його. */
  & > :not([data-text]) {
    flex-shrink: 0;
  }
`;

/** Figma center: кнопки по краях абсолютно, 8px від краю, по центру по висоті. */
const Side = styled.div<{ $side: 'start' | 'end' }>`
  position: absolute;
  top: 50%;
  ${({ $side, theme }) => ($side === 'start' ? `left: ${theme.size['8']};` : `right: ${theme.size['8']};`)}
  display: flex;
  transform: translateY(-50%);
`;

/**
 * Шапка сторінки чи розділу. Figma: «🧩 Components» → layout/header-area-main-mobile (22640:6131),
 * header-area-main-desktop (21640:65). «Назад» — Button tertiary (на desktop — secondary).
 */
export function PageHeader({ title, layout = 'left', onBack, backLabel = 'Назад', counter, action, as = 'h1', ...rest }: PageHeaderProps) {
  const back = onBack && (
    <Button variant={layout === 'desktop' ? 'secondary' : 'tertiary'} size="md" icon={<ChevronLeftIcon />} aria-label={backLabel} onClick={onBack} />
  );
  const heading = (
    <Title as={as} $layout={layout}>
      <span data-text>{title}</span>
      {counter !== undefined && <Counter value={counter} size={layout === 'desktop' ? 'xs' : 'xxs'} variant="light" />}
    </Title>
  );

  if (layout === 'center') {
    return (
      <Header $layout={layout} {...rest}>
        {back && <Side $side="start">{back}</Side>}
        {heading}
        {action && <Side $side="end">{action}</Side>}
      </Header>
    );
  }

  return (
    <Header $layout={layout} {...rest}>
      {back}
      {heading}
      {action}
    </Header>
  );
}

// ——— SectionHeader (header-area-sub-desktop) ———

export interface SectionHeaderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** Figma: `👀 counter`. */
  counter?: number | string;
  /** Figma: `👀 description`. */
  description?: ReactNode;
  /** Figma: slot — праворуч (іконка, кнопка, перемикач). */
  action?: ReactNode;
  as?: Heading;
}

const Section = styled.div`
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.size['16']};
`;

const SectionText = styled.div`
  display: grid;
  flex: 1;
  gap: ${({ theme }) => theme.size['4']};
  min-width: 0;
`;

const SectionTitle = styled.h2`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

// Підзаголовок завжди сірий: M-14 regular, як у макетах команд (Responsible Gaming, кабінет).
// У бібліотеці «🧩 Components» — 10px білий; розбіжність записано в INVENTORY.
const SectionDescription = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Заголовок підрозділу з описом. Figma: «🧩 Components» → layout/header-area-sub-desktop (21723:1042). */
export function SectionHeader({ title, counter, description, action, as = 'h2', ...rest }: SectionHeaderProps) {
  return (
    <Section {...rest}>
      <SectionText>
        <SectionTitle as={as}>
          {title}
          {counter !== undefined && <Counter value={counter} size="xs" variant="light" />}
        </SectionTitle>
        {description && <SectionDescription>{description}</SectionDescription>}
      </SectionText>
      {action}
    </Section>
  );
}

// ——— TournamentTitle (layout/tournament-title) ———

export interface TournamentTitleProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
  /** Над заголовком — період: <DateRange full live>…</DateRange>. */
  period?: ReactNode;
  /** Figma: `👀 chips` — під заголовком, зазвичай <Chip />. */
  children?: ReactNode;
  as?: Heading;
}

/** Figma: по центру, відступи 32px згори й знизу, між рядками 8px; заголовок H2. */
const Tournament = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => theme.size['32']} 0;
  text-align: center;
`;

const TournamentHeading = styled.h1`
  margin: 0;
  font: ${({ theme }) => theme.typography.headline.h2};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Заголовок сторінки турніру. Figma: «🧩 Components» → layout/tournament-title (9853:1885). */
export function TournamentTitle({ title, period, children, as = 'h1', ...rest }: TournamentTitleProps) {
  return (
    <Tournament {...rest}>
      {period}
      <TournamentHeading as={as}>{title}</TournamentHeading>
      {children}
    </Tournament>
  );
}
