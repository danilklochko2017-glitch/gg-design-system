'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'styled-components';

/**
 * Ширина від md і більше — desktop; вужче — mobile, де Modal притиснутий до низу (bottom sheet).
 * До гідрації й там, де matchMedia немає (jsdom), — desktop. enabled=false — не стежити.
 */
export function useDesktop(enabled = true): boolean {
  const theme = useTheme();
  const query = `(min-width: ${theme.breakpoint.md})`;
  const [desktop, setDesktop] = useState(true);
  useEffect(() => {
    if (!enabled || typeof window.matchMedia !== 'function') return;
    const list = window.matchMedia(query);
    const update = () => setDesktop(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query, enabled]);
  return desktop;
}
