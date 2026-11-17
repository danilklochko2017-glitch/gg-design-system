'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled, { css } from 'styled-components';
import { TimeBar } from '../components/TimeBar/TimeBar';

export interface HomeLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Шапка сайту — <Header />. */
  header: ReactNode;
  /** Секції головної: банер, навігація, ContentBox-и, блоки. */
  children: ReactNode;
  /** Підвал — <Footer />. */
  footer?: ReactNode;
  /** Нижня навігація mobile — <TabBar />: прилипає до низу, видно лише вужче 780px (разом із мобільною шапкою). */
  tabBar?: ReactNode;
  /** Годинник (TimeBar): на mobile — над шапкою, прилипає разом із нею; на desktop — вертикально біля лівого краю екрана, внизу. */
  timeBar?: boolean;
  /**
   * Сезонний декор по боках вмісту (NY): картинки-смуги, що повторюються донизу вздовж секцій.
   * Лише на широкому desktop: від 1440 — `start` / `end` завширшки 80 впритул до вмісту 1280;
   * від 1920 — `startWide` / `endWide` завширшки 260 з проміжком 16, одним полотном без повтору (картинка — на всю висоту сторінки).
   * Вужче 1440 декору немає. Декоративний — прихований від скрінрідерів.
   */
  decor?: HomeLayoutDecor;
}

/** Картинки бокового декору HomeLayout: смуги ліворуч і праворуч (80 завширшки) і, за потреби, широкі (260). */
export interface HomeLayoutDecor {
  start: string;
  end: string;
  startWide?: string;
  endWide?: string;
}

// Як у продукті (ggbet.ua): уся сторінка разом зі шапкою й підвалом — у контейнері до 1984px по центру (1984 = 32 × 62),
// фон сторінки — layout/canvas, поза контейнером — surface/sunken-2. Секції — 1280 по центру (Figma «Main Page»: 80 з боків
// на 1440), згори 24, між секціями 24. Вужче — вміст на всю ширину з відступом 16.
const Root = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Page = styled.div`
  container-type: inline-size;
  max-width: calc(${({ theme }) => theme.size['32']} * 62);
  min-height: 100vh;
  margin: 0 auto;
  background: ${({ theme }) => theme.layout.canvas};
`;

/** Шапка прилипає до верху сторінки — на mobile й desktop. */
const Top = styled.div`
  position: sticky;
  top: 0;
  z-index: 100;
`;

/** Годинник над мобільною шапкою: TimeBar прозорий, тло — як у шапки, бо під ним гортається вміст. */
const Clock = styled.div`
  background: ${({ theme }) => theme.layout.canvas};

  @container (min-width: 48.75em) {
    display: none;
  }
`;

/** Годинник desktop — біля лівого краю екрана, знизу (Figma: time-bar, повернутий на 90°); на mobile — над шапкою. */
const DesktopClock = styled.div`
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 100;

  @container (max-width: 48.74em) {
    display: none;
  }
`;

/** Нижня навігація (TabBar) прилипає до низу; лише разом із мобільною шапкою — вужче 780px. */
const Bottom = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 100;

  @container (min-width: 48.75em) {
    display: none;
  }
`;

/** Обгортка вмісту: від неї рахуються смуги декору — від верху секцій до низу вмісту. */
const Body = styled.div`
  position: relative;
`;

/**
 * Смуга декору. Половина вмісту 1280 — 640 від центру; ширини смуг 80 і 260 — з Figma «Main Page» → NY 2027 (18173:87424).
 * Від 1440: 80 впритул до вмісту; від 1920: 260 з проміжком 16. Картинка — на всю ширину смуги, повторюється донизу.
 */
const Rail = styled.div<{ $side: 'start' | 'end'; $src: string; $wide?: string }>`
  display: none;
  position: absolute;
  top: ${({ theme }) => theme.size['24']};
  bottom: 0;
  ${({ $side }) => ($side === 'start' ? 'right' : 'left')}: calc(50% + ${({ theme }) => theme.size['40']} * 16);
  width: calc(${({ theme }) => theme.size['40']} * 2);
  background: url(${({ $src }) => $src}) top center / 100% auto repeat-y;
  pointer-events: none;

  @container (min-width: 90em) {
    display: block;
  }

  ${({ $wide, $side, theme }) =>
    $wide &&
    css`
      @container (min-width: 120em) {
        ${$side === 'start' ? 'right' : 'left'}: calc(50% + ${theme.size['40']} * 16 + ${theme.size['16']});
        width: calc(${theme.size['40']} * 6 + ${theme.size['20']});
        background-image: url(${$wide});
        /* Широка смуга — одним полотном на всю сторінку (Figma: 4141 заввишки), без повтору: інакше на стику розрізані іграшки. */
        background-repeat: no-repeat;
      }
    `}
`;

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['24']};
  max-width: calc(${({ theme }) => theme.size['40']} * 32 + ${({ theme }) => theme.size['32']});
  margin: 0 auto;
  padding: ${({ theme }) => theme.size['24']} ${({ theme }) => theme.size['16']} ${({ theme }) => theme.size['40']};

  & > * {
    min-width: 0;
  }
`;

/**
 * Шаблон головної та вітрин: шапка, вміст 1280 по центру, підвал — усе в контейнері до 1984. Figma: «Main Page» → Desktop: вітрина.
 * Шапка завжди згори екрана, Tab bar на mobile — завжди внизу; вміст гортається між ними.
 */
export function HomeLayout({ header, children, footer, tabBar, timeBar = false, decor, ...rest }: HomeLayoutProps) {
  return (
    <Root {...rest}>
      <Page>
        <Top>
          {timeBar && (
            <Clock>
              <TimeBar />
            </Clock>
          )}
          {header}
        </Top>
        <Body>
          {decor && (
            <>
              <Rail $side="start" $src={decor.start} $wide={decor.startWide} aria-hidden data-decor="start" />
              <Rail $side="end" $src={decor.end} $wide={decor.endWide} aria-hidden data-decor="end" />
            </>
          )}
          <Main>{children}</Main>
        </Body>
        {footer}
        {tabBar && <Bottom>{tabBar}</Bottom>}
        {timeBar && (
          <DesktopClock>
            <TimeBar device="desktop" />
          </DesktopClock>
        )}
      </Page>
    </Root>
  );
}
