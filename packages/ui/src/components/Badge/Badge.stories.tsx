import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { IconTemplate, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Badge, type BadgeProps, type BadgeSize, type BadgeVariant } from './Badge';

const sizes: BadgeSize[] = ['xxs', 'sm'];
const variants: BadgeVariant[] = ['info', 'success', 'warning', 'brand', 'neutral', 'error', 'dark'];

type Args = Omit<BadgeProps, 'leadingIcon' | 'children'> & { showLabel: boolean; label: string; showLeadingIcon: boolean };

const meta = {
  title: 'Components/Badge',
  component: Badge as unknown as ComponentType<Args>,
  args: { showLabel: true, label: 'Label', showLeadingIcon: true, size: 'xxs', variant: 'info', lowContrast: false },
  argTypes: {
    showLabel: { control: 'boolean', description: 'Figma: 👀 label' },
    label: toggleArg('showLabel', 'Текст. Figma: label'),
    showLeadingIcon: { control: 'boolean', description: 'Figma: 👀 leading-icon' },
    variant: { control: 'select', options: variants, description: 'Figma: type' },
    size: { control: 'inline-radio', options: sizes, description: 'Figma: size (xxs-16 / sm-24)' },
    lowContrast: { control: 'boolean', description: 'Figma: low-contrast. Для dark не діє — у Figma він лише приглушений' },
  },
  render: ({ showLabel, label, showLeadingIcon, ...args }) => (
    <Badge {...args} leadingIcon={showLeadingIcon ? <IconTemplate /> : undefined} aria-label={showLabel ? undefined : 'Позначка'}>
      {showLabel ? label : undefined}
    </Badge>
  ),
  parameters: { docs: { description: { component: 'Figma: badge/default (13811:4818).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const IconOnly: Story = {
  name: 'Icon only',
  args: { showLabel: false },
};

/** Текст не переноситься: бейдж росте вшир. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { label: 'Ексклюзивна пропозиція тижня' },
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
