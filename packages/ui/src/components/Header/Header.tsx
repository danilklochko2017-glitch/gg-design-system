'use client';

import { useEffect, useId, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { assets } from '../../assets/assets.generated';
import { Flag, type FlagCountry } from '../../flags/Flag';
import { DepositIcon, ExpandBottomIcon, MoreHorizontalIcon, NavigationProfileIcon, NotificationIcon, PhoneIcon } from '../../icons/icons.generated';
import { Button } from '../Button/Button';
import { ContextMenu } from '../ContextMenu/ContextMenu';

export interface HeaderNavItem {
  id: string;
  label: string;
  /** Іконка 24px. */
  icon: ReactNode;
  href: string;
}

export interface HeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  /** Figma: states / login — no-login (Увійти, Реєстрація) або login (баланс, профіль). */
  login?: boolean;

  /** Куди веде лого. */
  logoHref?: string;
  logoLabel?: string;
  /** Figma: `👀 sub-logo_image` — сезонна картинка 36×32 біля лого. */
  subLogo?: ReactNode;

  /** Figma: navigate-links — розділи (на широкій шапці). */
  items?: HeaderNavItem[];
  /** Поточний розділ (aria-current="page"). */
  value?: string;
  /** Вибір розділу — для навігації без перезавантаження. Події немає, якщо розділ обрано в меню «…». */
  onSelect?: (id: string, e?: MouseEvent<HTMLAnchorElement>) => void;
  moreLabel?: string;

  /** «Застосунок» — першим іде в меню «…», коли шапці тісно. */
  showGetApp?: boolean;
  getAppLabel?: string;
  onGetApp?: () => void;

  /** Мова — tertiary-кнопка з прапором (на широкій шапці). */
  showLanguage?: boolean;
  language?: FlagCountry;
  /** Назва для скринрідера: «Мова: українська». */
  languageLabel?: string;
  onLanguageClick?: () => void;

  /** Сповіщення (login). */
  showNotifications?: boolean;
  notificationsLabel?: string;
  onNotifications?: () => void;

  /** Баланс з кнопкою поповнення (login). */
  balance?: ReactNode;
  /** Іконка 16px перед сумою — наприклад, pre-hold (CashboxHoldIcon), коли частина коштів чекає зарахування. */
  balanceIcon?: ReactNode;
  /**
   * Інформаційне вікно під балансом (Figma «Депозит / Каса» 8890:57863): розбивка рахунків, зазвичай рядки ListCell.
   * Кнопка балансу отримує шеврон і відкриває його; Escape і клік поза вікном закривають.
   */
  balanceMenu?: ReactNode;
  /** Назва вікна для скринрідера. */
  balanceMenuLabel?: string;
  onBalanceClick?: () => void;
  depositLabel?: string;
  onDeposit?: () => void;

  /** Профіль (login, на широкій шапці). */
  showUser?: boolean;
  userName?: string;
  onUserClick?: () => void;

  loginLabel?: string;
  onLogin?: () => void;
  signUpLabel?: string;
  onSignUp?: () => void;
}

/**
 * Вужче за 780px — мобільна шапка (Figma: header-mobile; tablet 768 — теж вона, розділи тоді в TabBar).
 * Рахуємо від ширини самої шапки (container query), тож у вузькій колонці вона теж мобільна.
 */
const mobile = (rules: ReturnType<typeof css>) => css`
  @container gg-header (max-width: 48.74em) {
    ${rules}
  }
`;

const Container = styled.div`
  container: gg-header / inline-size;
`;

/**
 * Figma: desktop — 64px, відступи 32px, лінія border/usual/base;
 * mobile — 48px, відступи 16px, лінія border/usual/w-base. Фон — layout/canvas.
 */
const Root = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['8']};
  height: calc(${({ theme }) => theme.size['32']} * 2);
  padding: 0 ${({ theme }) => theme.size['32']};
  border-bottom: 1px solid ${({ theme }) => theme.border.usual.base};
  background: ${({ theme }) => theme.layout.canvas};

  ${mobile(css`
    height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['8']});
    padding: 0 ${({ theme }) => theme.size['16']};
    border-bottom-color: ${({ theme }) => theme.border.usual['w-base']};

    [data-wide] {
      display: none;
    }
  `)}

  [data-narrow] {
    display: none;
    ${mobile(css`
      display: inline-flex;
    `)}
  }
`;

/** Ліва частина забирає все вільне місце; розділи, що не влазять, ідуть у «…» (Figma: `👀 tablet-version`). */
const Start = styled.div`
  position: relative;
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: ${({ theme }) => theme.size['32']};
  min-width: 0;
  overflow: hidden;
`;

const End = styled.div`
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Figma: Logo-GG 82×32 і _header/sub-logo_image 36×32. */
const LogoLink = styled.a`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;

  img {
    display: block;
    width: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['2']});
    height: ${({ theme }) => theme.size['32']};
  }

  [data-sub] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: calc(${({ theme }) => theme.size['32']} + ${({ theme }) => theme.size['4']});
    height: ${({ theme }) => theme.size['32']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: 2px;
  }
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

/** Figma: _global-navigation/tab — 32px, відступи 8px, іконка 24px, S-12 strong; hover — bg/action/base; pressed — brand. */
const tabStyles = css<{ $selected?: boolean }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  height: ${({ theme }) => theme.size['32']};
  padding: 0 ${({ theme }) => theme.size['8']};
  border: 0;
  border-radius: ${({ theme }) => theme.rounded.s};
  background: none;
  color: ${({ theme, $selected }) => ($selected ? theme.content.usual.brand : theme.content.usual.accent)};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;

  &:hover {
    background: ${({ theme }) => theme.bg.action.base};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }

  svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

const Tab = styled.a<{ $selected: boolean }>`
  ${tabStyles}
`;

/** Figma: tab з `👀 text` = off, 40×32. Біла; помаранчева — лише поки меню відкрите (active). */
const MoreTab = styled.button<{ $selected?: boolean }>`
  ${tabStyles}

  &[aria-expanded='true'],
  &:active {
    background: ${({ theme }) => theme.bg.action.base};
    color: ${({ theme }) => theme.content.usual.brand};
  }
`;

/** Невидимий ряд для вимірювання: вкладки, «…» і «Застосунок» — у тих самих стилях. */
const Measure = styled.div<{ $selected?: boolean }>`
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  visibility: hidden;
  pointer-events: none;

  & > span {
    ${tabStyles}
  }
`;

const gapOf = (el: Element) => parseFloat(getComputedStyle(el).columnGap) || 0;
const sum = (widths: number[], gap: number) => widths.reduce((total, w) => total + w + gap, 0) - (widths.length ? gap : 0);

/**
 * Як у прототипі шапки: поки влазить усе — повний ряд. Коли тісно — спершу в «…» іде «Застосунок»,
 * потім вкладки з кінця. Повертає, чи влазить усе, і скільки вкладок лишити.
 */
function layoutNav(root: HTMLElement, start: HTMLElement, end: HTMLElement, measure: HTMLElement, withGetApp: boolean) {
  const styles = getComputedStyle(root);
  const inner = root.clientWidth - (parseFloat(styles.paddingLeft) || 0) - (parseFloat(styles.paddingRight) || 0);
  const parts = Array.from(measure.children) as HTMLElement[];
  const getApp = parts.pop()!.offsetWidth;
  const more = parts.pop()!.offsetWidth;
  const tabs = parts.map((tab) => tab.offsetWidth);
  const tabGap = gapOf(measure);
  const endGap = gapOf(end);
  // Права частина без «…» і «Застосунку» — їх додаємо самі, залежно від стану.
  const fixed = (Array.from(end.children) as HTMLElement[]).filter((el) => !el.matches('[data-more], [data-get-app]')).map((el) => el.offsetWidth);
  const logo = (start.firstElementChild as HTMLElement).offsetWidth;
  const base = logo + gapOf(start) + gapOf(root) + sum(fixed, endGap);

  const full = base + sum(tabs, tabGap) + (withGetApp ? endGap + getApp : 0);
  if (full <= inner) return { full: true, fit: tabs.length };

  const room = inner - base - more - endGap;
  let fit = tabs.length;
  while (fit > 0 && sum(tabs.slice(0, fit), tabGap) > room) fit--;
  return { full: false, fit };
}

/** Figma: _global-navigation/balance-wallet-btn — рамка 1px border/usual/w-raised-1, заокруглення 4px; праворуч — button/finance. */
const Wallet = styled.div`
  display: inline-flex;
  flex-shrink: 0;
  height: ${({ theme }) => theme.size['32']};
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.border.usual['w-raised-1']};
  border-radius: ${({ theme }) => theme.rounded.s};

  & > button:not(:first-child) {
    height: 100%;
    border-radius: 0;
  }
`;

/** Обгортка гаманця й вікна балансу: вікно позиціюється від неї. */
const WalletAnchor = styled.div`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;
`;

/** Figma 8890:57863: 320 завширшки, sunken-2, відступи 4, тінь floating. */
const BalancePanel = styled.div`
  position: absolute;
  top: calc(100% + ${({ theme }) => theme.size['4']});
  /* Праве ребро — на межі суми й «Поповнити» (відступ рахується при відкритті); вікно ширше за кнопку й відкривається вліво. */
  right: 0;
  z-index: 1000;
  display: grid;
  width: calc(${({ theme }) => theme.size['40']} * 8);
  padding: ${({ theme }) => theme.size['4']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  box-shadow: ${({ theme }) => theme.shadow.floating};
`;

/** Figma: _header/balance-button — відступи 12 (з шевроном праворуч — 4), між іконкою, сумою й шевроном 4, S-12 strong. */
const Balance = styled.button<{ $menu: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: 0 ${({ theme, $menu }) => ($menu ? theme.size['4'] : theme.size['12'])} 0 ${({ theme }) => theme.size['12']};
  border: 0;
  background: none;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  white-space: nowrap;
  cursor: pointer;

  svg {
    flex-shrink: 0;
  }

  [data-balance-icon] svg {
    display: block;
    width: ${({ theme }) => theme.size['16']};
    height: ${({ theme }) => theme.size['16']};
  }

  [data-chevron] {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
    transition: transform 0.15s ease-out;
  }

  &[aria-expanded='true'] [data-chevron] {
    transform: rotate(180deg);
  }

  &:hover {
    background: ${({ theme }) => theme.bg.action['w-base']};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.border.usual.accent};
    outline-offset: -2px;
  }
`;

/**
 * Шапка сайту. Figma: «🧩 Components» → global-navigation/header-desktop+tablet (18279:1743) і header-mobile (18315:6850).
 * Сама підлаштовується під свою ширину: від 780px — лого, розділи й кнопки (що не влазить — у «…»),
 * вужче — мобільна: лого, вхід або сповіщення й баланс; розділи тоді в нижній навігації TabBar.
 * Кожну кнопку можна вимкнути. Рядок часу над шапкою в Figma — статус-бар телефона.
 */
export function Header({
  login = false,
  logoHref = '/',
  logoLabel = 'GGBET — на головну',
  subLogo,
  items = [],
  value,
  onSelect,
  moreLabel = 'Ще',
  showGetApp = true,
  getAppLabel = 'Застосунок',
  onGetApp,
  showLanguage = true,
  language = 'ukraine',
  languageLabel = 'Мова',
  onLanguageClick,
  showNotifications = true,
  notificationsLabel = 'Сповіщення',
  onNotifications,
  balance,
  balanceIcon,
  balanceMenu,
  balanceMenuLabel = 'Баланс',
  onBalanceClick,
  depositLabel = 'Поповнити',
  onDeposit,
  showUser = true,
  userName,
  onUserClick,
  loginLabel = 'Увійти',
  onLogin,
  signUpLabel = 'Реєстрація',
  onSignUp,
  ...rest
}: HeaderProps) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [start, setStart] = useState<HTMLDivElement | null>(null);
  const [end, setEnd] = useState<HTMLDivElement | null>(null);
  const [measure, setMeasure] = useState<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState({ full: true, fit: Infinity });
  const [balanceOpen, setBalanceOpen] = useState(false);
  // Відступ вікна від правого краю гаманця: Figma — праве ребро вікна на межі суми й «Поповнити».
  const [panelRight, setPanelRight] = useState(0);
  const balanceId = useId();
  const balanceRef = useRef<HTMLButtonElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  // Вікно балансу: Escape повертає фокус на кнопку, клік поза ним закриває.
  useEffect(() => {
    if (!balanceOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setBalanceOpen(false);
      balanceRef.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!anchorRef.current?.contains(e.target as Node)) setBalanceOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [balanceOpen]);
  const visible = items.slice(0, layout.fit);
  // У меню — з кінця, як у Figma: остання вкладка, що зникла, — перша під «Застосунком».
  const hidden = items.slice(layout.fit).reverse();
  const getAppInMenu = showGetApp && !layout.full;
  const itemsKey = items.map((item) => item.id).join();

  // Перераховуємо, коли змінюється ширина шапки чи набір кнопок і розділів.
  useEffect(() => {
    if (!root || !start || !end || !measure) return;
    const update = () =>
      setLayout((prev) => {
        const next = layoutNav(root, start, end, measure, showGetApp);
        return next.full === prev.full && next.fit === prev.fit ? prev : next;
      });
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, [root, start, end, measure, itemsKey, showGetApp, showLanguage, showNotifications, showUser, login, balance, userName]);

  const menuItems = [
    ...(getAppInMenu ? [{ label: getAppLabel, icon: <PhoneIcon />, onSelect: () => onGetApp?.() }] : []),
    ...hidden.map((item) => ({
      label: item.label,
      icon: item.icon,
      selected: item.id === value,
      // Пункт меню — не посилання: з onSelect навігує застосунок (router.push), інакше — звичайний перехід.
      onSelect: () => (onSelect ? onSelect(item.id) : window.location.assign(item.href)),
    })),
  ];

  return (
    <Container {...rest}>
      <Root ref={setRoot}>
        <Start ref={setStart}>
          <LogoLink href={logoHref} aria-label={logoLabel}>
            <img src={assets['logo/gg']} alt="" />
            {subLogo && (
              <span data-sub aria-hidden>
                {subLogo}
              </span>
            )}
          </LogoLink>
          {visible.length > 0 && (
            <Nav aria-label="Розділи" data-wide>
              {visible.map((item) => (
                <Tab key={item.id} href={item.href} aria-current={item.id === value ? 'page' : undefined} $selected={item.id === value} onClick={(e) => onSelect?.(item.id, e)}>
                  <span aria-hidden style={{ display: 'contents' }}>
                    {item.icon}
                  </span>
                  {item.label}
                </Tab>
              ))}
            </Nav>
          )}
          <Measure ref={setMeasure} aria-hidden>
            {items.map((item) => (
              <span key={item.id}>
                {item.icon}
                {item.label}
              </span>
            ))}
            <span>
              <MoreHorizontalIcon />
            </span>
            <Button variant="secondary" leadingIcon={<PhoneIcon />} tabIndex={-1}>
              {getAppLabel}
            </Button>
          </Measure>
        </Start>
        <End ref={setEnd}>
          {menuItems.length > 0 && (
            <span data-more data-wide>
              <ContextMenu aria-label={moreLabel} placement="bottom-end" items={menuItems}>
                <MoreTab type="button" aria-label={moreLabel}>
                  <MoreHorizontalIcon aria-hidden />
                </MoreTab>
              </ContextMenu>
            </span>
          )}
          {showGetApp && !getAppInMenu && (
            <Button variant="secondary" leadingIcon={<PhoneIcon />} onClick={onGetApp} data-get-app data-wide>
              {getAppLabel}
            </Button>
          )}
          {showLanguage && <Button variant="tertiary" icon={<Flag country={language} size="sm" />} aria-label={languageLabel} onClick={onLanguageClick} data-wide />}
          {login ? (
            <>
              {showNotifications && <Button variant="secondary" icon={<NotificationIcon />} aria-label={notificationsLabel} onClick={onNotifications} />}
              {balance !== undefined && (
                <WalletAnchor ref={anchorRef}>
                  <Wallet>
                    <Balance
                      ref={balanceRef}
                      type="button"
                      $menu={Boolean(balanceMenu)}
                      aria-expanded={balanceMenu ? balanceOpen : undefined}
                      aria-controls={balanceMenu && balanceOpen ? balanceId : undefined}
                      onClick={() => {
                        if (balanceMenu) {
                          const anchor = anchorRef.current?.getBoundingClientRect();
                          const button = balanceRef.current?.getBoundingClientRect();
                          if (anchor && button) setPanelRight(anchor.right - button.right);
                          setBalanceOpen(!balanceOpen);
                        }
                        onBalanceClick?.();
                      }}
                    >
                      {balanceIcon && <span data-balance-icon>{balanceIcon}</span>}
                      {balance}
                      {balanceMenu && <ExpandBottomIcon data-chevron aria-hidden />}
                    </Balance>
                    {/* Figma: на mobile — лише іконка, на desktop — з підписом. Прихована кнопка (display: none) скринрідер не чує. */}
                    <Button variant="finance" leadingIcon={<DepositIcon />} onClick={onDeposit} data-wide>
                      {depositLabel}
                    </Button>
                    <Button variant="finance" icon={<DepositIcon />} aria-label={depositLabel} onClick={onDeposit} data-narrow />
                  </Wallet>
                  {balanceMenu && balanceOpen && (
                    <BalancePanel id={balanceId} role="region" aria-label={balanceMenuLabel} style={{ right: panelRight }}>
                      {balanceMenu}
                    </BalancePanel>
                  )}
                </WalletAnchor>
              )}
              {showUser && userName && (
                <Button variant="secondary" leadingIcon={<NavigationProfileIcon />} onClick={onUserClick} data-wide>
                  {userName}
                </Button>
              )}
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={onLogin}>
                {loginLabel}
              </Button>
              <Button onClick={onSignUp}>{signUpLabel}</Button>
            </>
          )}
        </End>
      </Root>
    </Container>
  );
}
