import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Button, type ButtonSize, type ButtonVariant } from './Button';

const sizes: ButtonSize[] = ['md', 'lg', 'xl'];
const variants: ButtonVariant[] = ['primary', 'secondary', 'tertiary', 'outline', 'outline-orange', 'finance', 'freebet'];

const meta = {
  title: 'Components/Buttons/Button',
  component: Button,
  args: { children: 'Button', size: 'md', variant: 'primary', disabled: false, loading: false, onClick: fn() },
  argTypes: {
    children: { control: 'text', description: 'Текст. Figma: label' },
    variant: { control: 'select', options: variants, description: 'Figma: type; finance і freebet — button/finance і button/freebet' },
    size: { control: 'inline-radio', options: sizes, description: 'Figma: size (md-32 / lg-40 / xl-48)' },
    disabled: { control: 'boolean', description: 'Figma: state=disabled' },
    loading: { control: 'boolean', description: 'Спінер, натискання заблоковане (у Figma немає)' },
    leadingIcon: { table: { disable: true } },
    trailingIcon: { table: { disable: true } },
    icon: { table: { disable: true } },
    onClick: { table: { disable: true } },
  },
  parameters: { docs: { description: { component: 'Figma: Buttons → button/default (9575:14009), button/finance (9574:10781), button/freebet (9575:14761).' } } },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithIcons: Story = {
  name: 'With icons',
  args: { leadingIcon: <IconTemplate />, trailingIcon: <IconTemplate /> },
};

export const IconOnly: Story = {
  name: 'Icon only',
  render: ({ variant, size, disabled, loading }) => <Button variant={variant} size={size} disabled={disabled} loading={loading} icon={<IconTemplate />} aria-label="Додати" />,
};

/** Довгий текст не переноситься і не ламає висоту. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { children: 'Поповнити рахунок та отримати бонус' },
};

/** Усі варіанти × розміри: default, disabled, loading, лише іконка — для звірки з Figma. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {variants.map((variant) => (
        <MatrixRow key={variant} label={variant}>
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
          <Button size="md" variant={variant} loading>
            Button
          </Button>
          {sizes.map((size) => (
            <Button key={`${size}-i`} size={size} variant={variant} icon={<IconTemplate />} aria-label="Додати" />
          ))}
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
