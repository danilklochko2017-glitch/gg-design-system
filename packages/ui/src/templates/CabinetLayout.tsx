'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { TimeBar } from '../components/TimeBar/TimeBar';

export interface CabinetLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Шапка сайту — <Header login />. */
  header: ReactNode;
  /** Меню кабінету ліворуч — <ProfileMenu size="md" />. На mobile ховається: туди ведуть зі шапки. */
  menu?: ReactNode;
  /** Сторінка кабінету: PageHeader layout="desktop" і вміст. */
  children: ReactNode;
  /** Нижня навігація mobile — <TabBar />: прилипає до низу, видно лише вужче 780px (разом із мобільною шапкою). */
  tabBar?: ReactNode;
  /** Годинник (TimeBar): на mobile — над шапкою, прилипає разом із нею; на desktop — вертикально біля лівого краю екрана, внизу. */
  timeBar?: boolean;
}

// Як у продукті (ggbet.ua): уся сторінка разом зі шапкою — у контейнері до 1984px по центру (1984 = 32 × 62),
// фон за ним той самий. Усередині: відступ 32 від країв, меню 280, від меню до вмісту 88, вміст займає решту
// (на 1440 — 1008, як у Figma). Mobile (< 64em): без меню, вміст на всю ширину з відступом 16.
const Root = styled.div`
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Сторінка — щонайменше на висоту екрана: на короткій сторінці Tab bar стоїть унизу екрана, а не одразу під вмістом. */
const Page = styled.div`
  display: flex;
  flex-direction: column;
  container-type: inline-size;
  max-width: calc(${({ theme }) => theme.size['32']} * 62);
  min-height: 100vh;
  margin: 0 auto;
`;

const Body = styled.div`
  display: grid;
  flex: 1;
  grid-template-columns: calc(${({ theme }) => theme.size['40']} * 7) minmax(0, 1fr);
  gap: calc(${({ theme }) => theme.size['40']} * 2 + ${({ theme }) => theme.size['8']});
  align-items: start;
  padding: ${({ theme }) => theme.size['32']};

  @container (max-width: 64em) {
    grid-template-columns: minmax(0, 1fr);
    padding: ${({ theme }) => theme.size['16']};

    & > [data-menu] {
      display: none;
    }
  }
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

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;
`;

/**
 * Шаблон кабінету: шапка, меню профілю й сторінка. Figma: «Кабінет — Персональні дані», «Депозит / Каса / S2P».
 * Шапка завжди згори екрана, Tab bar на mobile — завжди внизу; вміст гортається між ними.
 */
export function CabinetLayout({ header, menu, children, tabBar, timeBar = false, ...rest }: CabinetLayoutProps) {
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
          {menu && <div data-menu>{menu}</div>}
          <Main>{children}</Main>
        </Body>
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
