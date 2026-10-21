import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { StoreBadge, type StoreLocale } from './StoreBadge';

const locales: StoreLocale[] = ['en', 'uk'];

const meta = {
  title: 'Components/Buttons/Store badge',
  component: StoreBadge,
  args: { market: 'ios', locale: 'en', href: '#' },
  argTypes: {
    market: { control: 'inline-radio', options: ['ios', 'android'], description: 'Figma: market' },
    locale: { control: 'inline-radio', options: locales, description: 'Figma: localization (вивантажено EN і UK)' },
    href: { control: 'text', description: 'Посилання на застосунок у сторі' },
  },
  parameters: { docs: { description: { component: 'Figma: Buttons → Store buttons → store-badge (9916:8082).' } } },
} satisfies Meta<typeof StoreBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Усі вивантажені варіанти: market × localization. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {locales.map((locale) => (
        <MatrixRow key={locale} label={locale.toUpperCase()}>
          <StoreBadge market="ios" locale={locale} href="#" />
          <StoreBadge market="android" locale={locale} href="#" />
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
