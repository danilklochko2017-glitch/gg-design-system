'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import styled from 'styled-components';
import { assets } from '../assets/assets.generated';
import { CloseIcon } from '../icons/icons.generated';
import { Button } from '../components/Button/Button';

export interface AuthLayoutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Форма: заголовок, поля, кнопки. */
  children: ReactNode;
  /** Промо-арт праворуч, лише на desktop: на mobile у флоу реєстрації й входу картинок немає. Зазвичай <img />. */
  art?: ReactNode;
  /** Текст у смузі над артом (SEO-опис ліцензії й бонусу), як у продукті. */
  artCaption?: ReactNode;
  /** Праворуч від лого — вибір мови (CountrySelect). */
  aside?: ReactNode;
  /** Закрити шар авторизації — кнопка ✕ праворуч згори. */
  onClose?: () => void;
  closeLabel?: string;
  logoHref?: string;
  logoLabel?: string;
}

// Як у продукті (ggbet.ua, вхід): ліворуч 40% ширини (не менше 576) — колонка форми 576 притиснута до правого краю,
// вміст 432 (75%) по центру з відступом 32 згори й знизу; праворуч 60% — смуга 64 під текст, нижче арт цілим (contain) від верху.
// Mobile (< 48em): арту немає — лише форма; ✕ — у рядку лого, праворуч від вибору мови.
const Root = styled.div`
  container-type: inline-size;
  position: relative;
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(calc(${({ theme }) => theme.size['32']} * 18), 2fr) 3fr;
  min-height: 100vh;

  @container (max-width: 48em) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.div`
  display: flex;
  justify-content: flex-end;

  @container (max-width: 48em) {
    justify-content: center;
  }
`;

// Колонка 576: вміст 75% (432) по центру.
const Column = styled.div`
  display: flex;
  justify-content: center;
  width: calc(${({ theme }) => theme.size['32']} * 18);
  max-width: 100%;
  padding: ${({ theme }) => theme.size['32']} 0;

  @container (max-width: 48em) {
    width: 100%;
    padding: ${({ theme }) => theme.size['24']} ${({ theme }) => theme.size['16']};
  }
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['32']};
  width: 75%;

  @container (max-width: 48em) {
    width: 100%;
  }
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
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100vh;
  position: sticky;
  top: 0;

  @container (max-width: 48em) {
    display: none;
  }
`;

// Смуга 64 над артом: текст S-12 сірий по центру.
const Caption = styled.p`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: calc(${({ theme }) => theme.size['32']} * 2);
  margin: 0;
  padding: 0 calc(${({ theme }) => theme.size['40']} * 2);
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.caption['10-base']};
  text-align: center;

  @container (max-width: 48em) {
    display: none;
  }
`;

// Арт цілим, від верху.
const ArtImage = styled.div`
  position: relative;
  flex: 1;
  min-height: 0;

  & > img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: top;
  }
`;

/** Праворуч у рядку лого: вибір мови й ✕ (на mobile). */
const TopActions = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
`;

// Desktop — ✕ над артом праворуч згори (відносно Root); mobile — у рядку лого, після вибору мови.
const Close = styled.div`
  position: absolute;
  top: calc(${({ theme }) => theme.size['32']} * 2 + ${({ theme }) => theme.size['16']});
  right: ${({ theme }) => theme.size['24']};

  @container (max-width: 48em) {
    position: static;
  }
`;

/**
 * Шаблон авторизації: вхід, реєстрація, підтвердження телефону, завершення реєстрації.
 * Розкладка — як у продукті (ggbet.ua); Figma: «Реєстрація — Логін» (7460:17290, 6996:33686). Кнопка ✕ — Button secondary lg.
 */
export function AuthLayout({
  children,
  art,
  artCaption,
  aside,
  onClose,
  closeLabel = 'Закрити',
  logoHref = '/',
  logoLabel = 'GGBET — на головну',
  ...rest
}: AuthLayoutProps) {
  return (
    <Root {...rest}>
      <Grid>
        <Panel>
          <Column>
            <Content>
              <Top>
                <a href={logoHref} aria-label={logoLabel}>
                  <img src={assets['logo/gg']} alt="" />
                </a>
                <TopActions>
                  {aside}
                  {onClose && (
                    <Close>
                      <Button variant="secondary" size="lg" icon={<CloseIcon />} aria-label={closeLabel} onClick={onClose} />
                    </Close>
                  )}
                </TopActions>
              </Top>
              {children}
            </Content>
          </Column>
        </Panel>
        <Art aria-hidden={!art}>
          <Caption>{artCaption}</Caption>
          <ArtImage>{art}</ArtImage>
        </Art>
      </Grid>
    </Root>
  );
}
