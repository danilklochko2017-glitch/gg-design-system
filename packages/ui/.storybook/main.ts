import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../src/**/*.mdx', '../src/**/*.stories.@(ts|tsx)'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  // Controls показують лише те, що історія оголошує явно (властивості з Figma).
  // Без цього Storybook сам додає всі пропси з коду: value, aria-label, type, href… — дизайнеру вони не потрібні.
  typescript: { reactDocgen: false },
};

export default config;
