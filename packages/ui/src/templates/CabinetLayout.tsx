'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';

export interface CabinetLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Шапка сайту — <Header login />. */
  header: ReactNode;
  /** Меню кабінету ліворуч — <ProfileMenu size="md" />. На mobile ховається: туди ведуть зі шапки. */
  menu?: ReactNode;
  /** Сторінка кабінету: PageHeader layout="desktop" і вміст. */
  children: ReactNode;
}

// Figma «Кабінет»: шапка згори; відступ 32 від країв, меню 280, від меню до вмісту 88, вміст до 1008.
// Mobile (< 64em): без меню, вміст на всю ширину з відступом 16.
const Root = styled.div`
  container-type: inline-size;
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Body = styled.div`
  display: grid;
  grid-template-columns: calc(${({ theme }) => theme.size['40']} * 7) minmax(0, calc(${({ theme }) => theme.size['24']} * 42));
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

const Main = styled.main`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
  min-width: 0;
`;

/** Шаблон кабінету: шапка, меню профілю й сторінка. Figma: «Кабінет — Персональні дані», «Депозит / Каса / S2P». */
export function CabinetLayout({ header, menu, children, ...rest }: CabinetLayoutProps) {
  return (
    <Root {...rest}>
      {header}
      <Body>
        {menu && <div data-menu>{menu}</div>}
        <Main>{children}</Main>
      </Body>
    </Root>
  );
}
