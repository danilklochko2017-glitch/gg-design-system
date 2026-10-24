'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { assets } from '../assets/assets.generated';
import { CloseIcon } from '../icons/icons.generated';
import { Button } from '../components/Button/Button';

export interface AuthLayoutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Форма: заголовок, поля, кнопки. */
  children: ReactNode;
  /** Промо-арт праворуч (desktop) чи банер згори (mobile): зазвичай <img />. */
  art?: ReactNode;
  /** Праворуч від лого — вибір мови (CountrySelect). */
  aside?: ReactNode;
  /** Закрити шар авторизації — кнопка ✕ поверх арту. */
  onClose?: () => void;
  closeLabel?: string;
  logoHref?: string;
  logoLabel?: string;
}

// Figma «Реєстрація — Логін»: панель форми 576 (відступи 56 / 72, вміст 432) на sunken-2, праворуч арт на всю висоту.
// Mobile (< 48em): арт — банер 160 згори, форма під ним з відступом 16.
const Root = styled.div`
  container-type: inline-size;
  position: relative;
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: calc(${({ theme }) => theme.size['32']} * 18) 1fr;
  min-height: 100vh;

  @container (max-width: 48em) {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }
`;

const Panel = styled.div`
  display: flex;
  justify-content: center;
  padding: calc(${({ theme }) => theme.size['28']} * 2) calc(${({ theme }) => theme.size['24']} * 3);

  @container (max-width: 48em) {
    grid-row: 2;
    padding: ${({ theme }) => theme.size['24']} ${({ theme }) => theme.size['16']};
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['32']};
  width: 100%;
  max-width: calc(${({ theme }) => theme.size['24']} * 18);
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: ${({ theme }) => theme.size['40']};

  img {
    display: block;
    height: ${({ theme }) => theme.size['32']};
  }
`;

const Art = styled.div`
  position: relative;
  overflow: hidden;
  background: ${({ theme }) => theme.bg.surface['b-base']};

  & > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @container (max-width: 48em) {
    grid-row: 1;
    height: calc(${({ theme }) => theme.size['40']} * 4);
  }
`;

const Close = styled.div`
  position: absolute;
  top: ${({ theme }) => theme.size['40']};
  right: ${({ theme }) => theme.size['40']};

  @container (max-width: 48em) {
    top: ${({ theme }) => theme.size['16']};
    right: ${({ theme }) => theme.size['16']};
  }
`;

/**
 * Шаблон авторизації: вхід, реєстрація, підтвердження телефону, завершення реєстрації.
 * Figma: «Реєстрація — Логін» (7460:17290, 6996:33686). Кнопка ✕ — Button secondary lg.
 */
export function AuthLayout({ children, art, aside, onClose, closeLabel = 'Закрити', logoHref = '/', logoLabel = 'GGBET — на головну', ...rest }: AuthLayoutProps) {
  return (
    <Root {...rest}>
      <Grid>
        <Panel>
          <Content>
            <Top>
              <a href={logoHref} aria-label={logoLabel}>
                <img src={assets['logo/gg']} alt="" />
              </a>
              {aside}
            </Top>
            {children}
          </Content>
        </Panel>
        <Art aria-hidden={!art}>{art}</Art>
      </Grid>
      {onClose && (
        <Close>
          <Button variant="secondary" size="lg" icon={<CloseIcon />} aria-label={closeLabel} onClick={onClose} />
        </Close>
      )}
    </Root>
  );
}
