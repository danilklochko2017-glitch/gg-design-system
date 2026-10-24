'use client';

import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { ChevronRightIcon, FileDownloadIcon, LogoutIcon, SettingIcon, SupportIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { Loader } from '../Loader/Loader';
import { NotificationIndicator } from '../NotificationIndicator/NotificationIndicator';
import { CountrySelect, type CountryOption } from '../Select/CountrySelect';
import { QuickNavTile } from '../Tile/Tile';

export type ProfileMenuSize = 'md' | 'lg';

export interface ProfileMenuItem {
  id: string;
  label: string;
  /** Іконка 24px. */
  icon: ReactNode;
  href?: string;
  onClick?: (e: MouseEvent<HTMLElement>) => void;
  /** Figma: `👀 badge` — наприклад <Badge variant="warning" lowContrast leadingIcon={<UserIcon />}>Підтвердіть особу</Badge>. */
  badge?: ReactNode;
  /** Figma: `👀 label` — значення праворуч жирним: «200 UAH». */
  value?: ReactNode;
  /** Figma: `👀 counter` — сіре число праворуч. */
  counter?: number | string;
  /** Figma: `👀 action` — шеврон: пункт веде в розділ. */
  chevron?: boolean;
  /** Figma: state=disabled — розділ недоступний, доки гравець не ввійшов чи не пройшов верифікацію. */
  disabled?: boolean;
  /** Поточний розділ кабінету: брендова лінія ліворуч і брендовий підпис, як у SideMenu (aria-current="page"). */
  selected?: boolean;
}

export interface ProfileMenuQuickLink {
  id: string;
  label: string;
  icon: ReactNode;
  href: string;
}

export interface ProfileMenuBalance {
  /** Figma: balance-widget — сума: «200 UAH». */
  amount: ReactNode;
  label?: string;
  href?: string;
  withdrawLabel?: string;
  onWithdraw?: () => void;
  depositLabel?: string;
  onDeposit?: () => void;
  /** Figma: states=loading. */
  loading?: boolean;
}

export interface ProfileMenuApp {
  /** Figma: app banner — download (обидва магазини), download-robot (Android), update ios / update android. */
  kind: 'download' | 'download-android' | 'update-ios' | 'update-android';
  label?: string;
  href: string;
}

export interface ProfileMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  /** Figma: menu-desktop (list-cell/menu-M, 40px) або menu-mobile (menu-L, 48px). */
  size?: ProfileMenuSize;
  /** Figma: gamification-widget — зазвичай <GamificationWidget />. */
  widget?: ReactNode;
  /** Figma: balance-widget — баланс із виведенням і поповненням (mobile, login-full). */
  balance?: ProfileMenuBalance;
  /** Figma: quick nav — три плитки: історія ставок, ігор, транзакції. */
  quickLinks?: ProfileMenuQuickLink[];
  /** Figma: items — групи пунктів (list/menu), кожна — окремий блок. */
  groups?: ProfileMenuItem[][];
  /** Figma: app banner — після першої одиночної групи. */
  app?: ProfileMenuApp;
  /** Figma: Logout — червоний пункт унизу. */
  onLogout?: () => void;
  logoutLabel?: string;

  /** Figma: support-widget — «Підтримка», мова й налаштування внизу (mobile). */
  onSupport?: () => void;
  supportLabel?: string;
  /** Мови для CountrySelect (прапор і код), поточна й обробник вибору. */
  languages?: CountryOption[];
  language?: string;
  onLanguageChange?: (value: string) => void;
  languageLabel?: string;
  onSettings?: () => void;
  settingsLabel?: string;

  /** Назва навігації для скринрідера. */
  'aria-label'?: string;
}

/** Figma: menu — блоки через 12px, групи пунктів — через 8px. */
const Root = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
`;

const Groups = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Figma: list/menu — рядки через 1px, заокруглення 8. */
const Items = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 1px;
  margin: 0;
  padding: 0;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
  list-style: none;

  & > li {
    display: flex;
  }
`;

/**
 * Figma: list-cell/menu-M (40px, відступи 8/12) і menu-L (48px, відступ 12); bg/action/sunken-1, hover — base.
 * Іконка 24 і M-14 через 8; праворуч — бейдж, значення S-12 strong, лічильник 10px, шеврон 16.
 */
const rowStyles = css<{ $size: ProfileMenuSize; $danger?: boolean }>`
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  overflow: hidden;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  min-height: ${({ theme, $size }) => ($size === 'lg' ? `calc(${theme.size['40']} + ${theme.size['8']})` : theme.size['40'])};
  margin: 0;
  padding: ${({ theme, $size }) => ($size === 'lg' ? theme.size['12'] : `${theme.size['8']} ${theme.size['12']}`)};
  border: 0;
  background: ${({ theme }) => theme.bg.action['sunken-1']};
  /* Figma: Logout — червоний; у коді — семантичний content/marker/feedback/error. */
  color: ${({ theme, $danger }) => ($danger ? theme.content.marker.feedback.error : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
  text-align: left;
  text-decoration: none;
  cursor: pointer;

  &:hover:not([aria-disabled='true']) {
    background: ${({ theme }) => theme.bg.action.base};
  }

  &[aria-disabled='true'] {
    color: ${({ theme }) => theme.content.usual.disabled};
    cursor: not-allowed;
  }

  /* Поточний розділ — як selected у SideMenu: лінія 1px border/usual/brand ліворуч, підпис і іконка брендові. */
  &[aria-current='page'] {
    box-shadow: inset 1px 0 0 ${({ theme }) => theme.border.usual.brand};
    color: ${({ theme }) => theme.content.usual.brand};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  [data-icon] {
    position: relative;
    display: inline-flex;
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  [data-icon] > svg,
  [data-icon] > img {
    width: 100%;
    height: 100%;
  }

  [data-icon] > [data-dot] {
    position: absolute;
    top: 0;
    right: 0;
  }

  [data-label] {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  [data-value] {
    flex-shrink: 0;
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }

  [data-counter] {
    flex-shrink: 0;
    padding: ${({ theme }) => `${theme.size['2']} ${theme.size['4']}`};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.caption['10-base']};
  }

  [data-chevron] {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

const RowLink = styled.a<{ $size: ProfileMenuSize; $danger?: boolean }>`
  ${rowStyles}
`;

const RowButton = styled.button<{ $size: ProfileMenuSize; $danger?: boolean }>`
  ${rowStyles}
`;

/** Окремий блок з одним рядком (вихід, банер застосунку) — заокруглений сам. */
const Single = styled.div`
  display: flex;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
`;

/**
 * Figma: app banner — картинка магазинів 77×86 праворуч (у відступі рядка), по центру висоти; вища за рядок, тож обрізається згори й знизу.
 * Від'ємні поля не дають їй розтягнути рядок.
 */
const AppImage = styled.img`
  flex-shrink: 0;
  width: calc(${({ theme }) => theme.size['40']} * 2 - ${({ theme }) => theme.size['2']} - 1px);
  height: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['4']} + ${({ theme }) => theme.size['2']});
  margin: calc(${({ theme }) => theme.size['40']} * -1) 0;
  object-fit: contain;
`;

/** Figma: balance-widget — bg/action/sunken-1, відступ 16, заокруглення 8; підпис S-12, сума L-16 strong; кнопки 32px навпіл. */
const Balance = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};
  padding: ${({ theme }) => theme.size['16']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action['sunken-1']};

  &:has(a:hover) {
    background: ${({ theme }) => theme.bg.action.base};
  }

  a {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['8']};
    color: ${({ theme }) => theme.content.usual.accent};
    text-decoration: none;
  }

  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }

  [data-text] {
    display: flex;
    flex: 1 1 auto;
    flex-direction: column;
    gap: ${({ theme }) => theme.size['4']};
    min-width: 0;
  }

  [data-caption] {
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  [data-amount] {
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
  }

  svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
    color: ${({ theme }) => theme.content.usual.regular};
  }

  [data-actions] {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: ${({ theme }) => theme.size['8']};
  }
`;

const BalanceLoading = styled.div`
  display: grid;
  place-items: center;
  min-height: calc(${({ theme }) => theme.size['40']} * 3);
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.action['sunken-1']};
`;

/** Figma: quick nav — три плитки через 8px на всю ширину. */
const Quick = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};

  & > a {
    min-width: 0;
  }
`;

/** Figma: support-widget — відступи 16 згори й знизу, лінія border/usual/base згори; кнопка підтримки тягнеться, далі мова (CountrySelect) і налаштування через 8px. */
const Support = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => theme.size['16']} 0;
  border-top: 1px solid ${({ theme }) => theme.border.usual.base};

  & > :first-child {
    flex: 1 1 auto;
  }
`;

const appImage: Record<ProfileMenuApp['kind'], string | undefined> = {
  download: assets['app/stores'],
  'download-android': assets['app/stores-android'],
  'update-ios': undefined,
  'update-android': undefined,
};

function Row({ item, size }: { item: ProfileMenuItem; size: ProfileMenuSize }) {
  const content = (
    <>
      <span data-icon aria-hidden>
        {item.icon}
      </span>
      <span data-label>{item.label}</span>
      {item.badge}
      {item.value !== undefined && <span data-value>{item.value}</span>}
      {item.counter !== undefined && <span data-counter>{item.counter}</span>}
      {item.chevron && <ChevronRightIcon data-chevron aria-hidden />}
    </>
  );
  if (item.disabled) {
    // Недоступний пункт лишається в меню (видно, що розділ є), але не фокусується й не веде нікуди.
    return (
      <RowLink as="span" $size={size} aria-disabled="true">
        {content}
      </RowLink>
    );
  }
  return item.href ? (
    <RowLink href={item.href} $size={size} aria-current={item.selected ? 'page' : undefined} onClick={item.onClick}>
      {content}
    </RowLink>
  ) : (
    <RowButton type="button" $size={size} aria-current={item.selected ? 'page' : undefined} onClick={item.onClick}>
      {content}
    </RowButton>
  );
}

/**
 * Меню профілю (бічна панель кабінету). Figma: «Кабінет — Персональні дані» → menu-desktop (6838:31116), menu-mobile (6838:42073).
 * Згори картка гравця, далі баланс, швидкі плитки, групи пунктів, банер застосунку й вихід; на mobile — підтримка, мова й налаштування внизу.
 */
export function ProfileMenu({
  size = 'md',
  widget,
  balance,
  quickLinks,
  groups = [],
  app,
  onLogout,
  logoutLabel = 'Вийти',
  onSupport,
  supportLabel = 'Підтримка',
  languages,
  language,
  onLanguageChange,
  languageLabel = 'Мова',
  onSettings,
  settingsLabel = 'Налаштування',
  'aria-label': ariaLabel = 'Меню профілю',
  ...rest
}: ProfileMenuProps) {
  // Figma: банер застосунку стоїть після першої групи з одного пункту («Акції»).
  const appAfter = groups.findIndex((group) => group.length === 1);
  const appBanner = app && (
    <Single>
      <RowLink href={app.href} $size={size}>
        <span data-icon aria-hidden>
          {app.kind === 'update-ios' ? (
            <img src={assets['app/ios']} alt="" />
          ) : app.kind === 'update-android' ? (
            <img src={assets['app/android']} alt="" />
          ) : (
            <FileDownloadIcon />
          )}
          {app.kind.startsWith('update') && <NotificationIndicator data-dot />}
        </span>
        <span data-label>{app.label ?? (app.kind.startsWith('update') ? 'Оновити застосунок' : 'Завантажити застосунок')}</span>
        {appImage[app.kind] ? (
          <AppImage src={appImage[app.kind]} alt="" />
        ) : (
          <ChevronRightIcon data-chevron aria-hidden />
        )}
      </RowLink>
    </Single>
  );

  return (
    <Root aria-label={ariaLabel} {...rest}>
      {widget}
      {balance &&
        (balance.loading ? (
          <BalanceLoading aria-busy>
            <Loader label="Завантаження балансу" />
          </BalanceLoading>
        ) : (
          <Balance>
            <a href={balance.href ?? '#'}>
              <span data-text>
                <span data-caption>{balance.label ?? 'Баланс'}</span>
                <span data-amount>{balance.amount}</span>
              </span>
              <ChevronRightIcon aria-hidden />
            </a>
            <div data-actions>
              <Button variant="secondary" onClick={balance.onWithdraw}>
                {balance.withdrawLabel ?? 'Вивести'}
              </Button>
              <Button variant="finance" onClick={balance.onDeposit}>
                {balance.depositLabel ?? 'Поповнити'}
              </Button>
            </div>
          </Balance>
        ))}
      {quickLinks && quickLinks.length > 0 && (
        <Quick>
          {quickLinks.map((link) => (
            <QuickNavTile key={link.id} icon={link.icon} label={link.label} href={link.href} />
          ))}
        </Quick>
      )}
      {(groups.length > 0 || appBanner || onLogout) && (
        <Groups>
          {groups.map((group, i) => (
            <div key={group.map((item) => item.id).join()} style={{ display: 'contents' }}>
              <Items>
                {group.map((item) => (
                  <li key={item.id}>
                    <Row item={item} size={size} />
                  </li>
                ))}
              </Items>
              {i === appAfter && appBanner}
            </div>
          ))}
          {appAfter === -1 && appBanner}
          {onLogout && (
            // Figma: на mobile вихід — окремий блок через 12px, на desktop — у загальному стовпчику через 8px.
            <Single style={size === 'lg' ? { marginTop: 'var(--size-4)' } : undefined}>
              <RowButton type="button" $size={size} $danger onClick={onLogout}>
                <span data-icon aria-hidden>
                  <LogoutIcon />
                </span>
                <span data-label>{logoutLabel}</span>
              </RowButton>
            </Single>
          )}
        </Groups>
      )}
      {(onSupport || languages?.length || onSettings) && (
        <Support>
          {onSupport && (
            <Button variant="secondary" size="lg" leadingIcon={<SupportIcon />} onClick={onSupport}>
              {supportLabel}
            </Button>
          )}
          {languages && languages.length > 0 && (
            <CountrySelect aria-label={languageLabel} options={languages} value={language} onChange={onLanguageChange} size="lg" align="end" />
          )}
          {onSettings && <Button variant="secondary" size="lg" icon={<SettingIcon />} aria-label={settingsLabel} onClick={onSettings} />}
        </Support>
      )}
    </Root>
  );
}
