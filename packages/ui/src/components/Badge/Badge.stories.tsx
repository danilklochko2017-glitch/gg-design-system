import type { Meta, StoryObj } from '@storybook/react-vite';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Badge, type BadgeSize, type BadgeVariant } from './Badge';

const sizes: BadgeSize[] = ['xxs', 'sm'];
const variants: BadgeVariant[] = ['info', 'success', 'warning', 'brand', 'neutral', 'error', 'dark'];

const meta = {
  title: 'Components/Badge/Default',
  component: Badge,
  args: { children: 'Label', leadingIcon: 'IconTemplate', size: 'xxs', variant: 'info', lowContrast: false },
  argTypes: {
    children: { name: 'label', control: 'text', description: "Текст. Figma: label (обов'язковий); у коді — children" },
    leadingIcon: iconArg('Іконка ліворуч, 12px. Figma: 👀 leading-icon; none — без іконки'),
    variant: { control: 'select', options: variants, description: 'Figma: type' },
    size: { control: 'inline-radio', options: sizes, description: 'Figma: size (xxs-16 / sm-24)' },
    lowContrast: { control: 'boolean', description: 'Figma: low-contrast. Для dark не діє — у Figma він лише приглушений' },
  },
  parameters: { docs: { description: { component: 'Figma: badge/default (13811:4818).' } } },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Текст не переноситься: бейдж росте вшир. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { children: 'Ексклюзивна пропозиція тижня' },
};

/** Усі 26 варіантів з Figma: type × low-contrast × size. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {sizes.map((size) =>
        [false, true].map((lowContrast) => (
          <MatrixRow key={`${size}-${lowContrast}`} label={`${size === 'xxs' ? 'xxs-16' : 'sm-24'} · low-contrast ${lowContrast ? 'on' : 'off'}`}>
            {variants
              .filter((variant) => lowContrast || variant !== 'dark')
              .map((variant) => (
                <Badge key={variant} size={size} variant={variant} lowContrast={lowContrast} leadingIcon={<IconTemplate />}>
                  {variant}
                </Badge>
              ))}
          </MatrixRow>
        )),
      )}
    </Matrix>
  ),
};
