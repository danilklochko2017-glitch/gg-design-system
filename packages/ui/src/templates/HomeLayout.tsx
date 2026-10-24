'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';

export interface HomeLayoutProps extends HTMLAttributes<HTMLDivElement> {
  /** Шапка сайту — <Header />. */
  header: ReactNode;
  /** Секції головної: банер, навігація, ContentBox-и, блоки. */
  children: ReactNode;
  /** Підвал — <Footer />. */
  footer?: ReactNode;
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

/** Шаблон головної та вітрин: шапка, вміст 1280 по центру, підвал — усе в контейнері до 1984. Figma: «Main Page» → Desktop: вітрина. */
export function HomeLayout({ header, children, footer, ...rest }: HomeLayoutProps) {
  return (
    <Root {...rest}>
      <Page>
        {header}
        <Main>{children}</Main>
        {footer}
      </Page>
    </Root>
  );
}
