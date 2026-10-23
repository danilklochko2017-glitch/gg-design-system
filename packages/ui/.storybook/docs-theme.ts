import { create } from 'storybook/theming';

/**
 * Темна тема сторінки Docs — у кольорах дизайн-системи, як фон історій.
 * Storybook рахує тему з конкретних значень (не CSS-змінних), тож тут значення токенів:
 * grey/800 = bg/surface/base, grey/900, grey/400 = content/usual/regular, orange/100 = brand.
 */
export const docsTheme = create({
  base: 'dark',
  appBg: '#1c1c1c',
  appContentBg: '#262626',
  appPreviewBg: '#262626',
  appBorderColor: '#ffffff14',
  textColor: '#ffffff',
  textMutedColor: '#9d9d9d',
  colorPrimary: '#ff6633',
  colorSecondary: '#ff6633',
  fontBase: 'Roboto, system-ui, sans-serif',
});
