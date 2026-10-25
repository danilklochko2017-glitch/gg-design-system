'use client';

import { TimeBar } from '@gg/ui';
import type { ReactNode } from 'react';
import styled from 'styled-components';
import { ActionsProvider } from './actions';
import { mobileTabBar } from './shared';

// Каркас екрана застосунку iOS / Android: без шапки GGBET (як у продукті), вміст, знизу Tab bar і під ним годинник.
// Головні дії екрана (ActionGroup) — зафіксовані над Tab bar через StickyActions (actions.tsx), а не в кінці вмісту.
// У студії крок застосунку (platform: 'app') завжди в симуляції iPhone 16 (393 × 852).

/** Тло навколо телефона. */
export const AppStage = styled.div`
  display: flex;
  justify-content: center;
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
`;

/** Екран застосунку на всю ширину кадру телефона: шапка, вміст, Tab bar притиснутий до низу. */
export const AppScreen = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  container-type: inline-size;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Вміст: відступи 16, блоки один під одним через 24. */
export const AppContent = styled.main`
  display: grid;
  flex: 1;
  align-content: start;
  gap: ${({ theme }) => theme.size['24']};
  padding: ${({ theme }) => `0 ${theme.size['16']} ${theme.size['24']}`};
`;

export const AppTabBar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 100;
`;

/** Годинник під Tab bar застосунку — на тлі Tab bar (surface/sunken-2), а не шапки. */
export const AppClock = styled(TimeBar)`
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
`;

/**
 * Екран застосунку: вміст, знизу зафіксовані дії (StickyActions), Tab bar і годинник.
 * tab — активна вкладка Tab bar; overlay — модалки поверх екрана.
 */
export function AppChrome({ tab = 'menu', overlay, children }: { tab?: string; overlay?: ReactNode; children: ReactNode }) {
  return (
    <ActionsProvider always>
      {(actions) => (
        <AppStage>
          <AppScreen>
            <AppContent>{children}</AppContent>
            <AppTabBar>
              {actions}
              {mobileTabBar(tab)}
              <AppClock />
            </AppTabBar>
          </AppScreen>
          {overlay}
        </AppStage>
      )}
    </ActionsProvider>
  );
}
