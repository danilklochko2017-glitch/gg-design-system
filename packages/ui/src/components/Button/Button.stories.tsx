import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button, type ButtonSize, type ButtonVariant } from './Button';

// Заглушка иконки, как icon-template в Figma. Настоящие иконки — отдельный пакет (Assets → System icons).
const IconTemplate = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const sizes: ButtonSize[] = ['md', 'lg', 'xl'];
const variants: ButtonVariant[] = ['primary', 'secondary', 'tertiary', 'outline', 'outline-orange'];

const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Button', size: 'md', variant: 'primary', disabled: false, loading: false, onClick: fn() },
  argTypes: {
    size: { control: 'inline-radio', options: sizes },
    variant: { control: 'select', options: variants },
  },
  parameters: { docs: { description: { component: 'Figma: Buttons → button/default (9575:14009).' } } },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithIcons: Story = {
  args: { leadingIcon: <IconTemplate />, trailingIcon: <IconTemplate /> },
};

export const IconOnly: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--size-16)', alignItems: 'center' }}>
      {sizes.map((size) => (
        <Button key={size} size={size} variant={args.variant} disabled={args.disabled} icon={<IconTemplate />} aria-label="Добавить" />
      ))}
    </div>
  ),
};

export const Loading: Story = {
  args: { loading: true },
};

/** Все типы × размеры в состояниях default и disabled — для сверки с Figma. Hover проверяется наведением. */
export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--size-24)' }}>
      {variants.map((variant) => (
        <div key={variant} style={{ display: 'grid', gap: 'var(--size-8)' }}>
          <p style={{ margin: 0, color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)' }}>{variant}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-16)', alignItems: 'center' }}>
            {sizes.map((size) => (
              <Button key={size} size={size} variant={variant} leadingIcon={<IconTemplate />} trailingIcon={<IconTemplate />}>
                Button
              </Button>
            ))}
            {sizes.map((size) => (
              <Button key={`${size}-d`} size={size} variant={variant} disabled leadingIcon={<IconTemplate />} trailingIcon={<IconTemplate />}>
                Button
              </Button>
            ))}
          </div>
        </div>
      ))}
    </div>
  ),
};

/** Длинный текст не переносится и не ломает высоту. */
export const LongLabel: Story = {
  args: { children: 'Поповнити рахунок та отримати бонус' },
};
