import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { RoundedButton, type RoundedButtonVariant } from './RoundedButton';

const variants: RoundedButtonVariant[] = ['default', 'success'];

const meta = {
  title: 'Components/Buttons/Rounded',
  component: RoundedButton,
  args: { children: 'Фільтр', variant: 'default', selected: false, disabled: false, onClick: fn() },
  argTypes: {
    children: { name: 'label', control: 'text', description: 'Текст. Figma: label; у коді — children' },
    variant: { control: 'inline-radio', options: variants, description: 'Figma: state=default / state=success — колір тексту' },
    selected: { control: 'boolean', description: 'Figma: state=selected — помаранчевий текст на темному фоні (aria-pressed)' },
    disabled: { control: 'boolean', description: 'Figma: state=disabled' },
    leadingIcon: iconArg('Іконка ліворуч'),
    trailingIcon: iconArg('Іконка праворуч'),
    icon: iconArg('Іконка кнопки без тексту (історія Icon only). Figma: icon-only'),
    onClick: { table: { disable: true } },
  },
  parameters: { docs: { description: { component: 'Figma: Buttons → button/rounded (9577:13584).' } } },
} satisfies Meta<typeof RoundedButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithIcons: Story = {
  name: 'With icons',
  args: { leadingIcon: 'IconTemplate', trailingIcon: 'IconTemplate' },
};

export const IconOnly: Story = {
  name: 'Icon only',
  args: { icon: 'IconTemplate', 'aria-label': 'Додати' },
  render: ({ variant, selected, disabled, icon }) => (
    <RoundedButton variant={variant} selected={selected} disabled={disabled} icon={icon} aria-label="Додати" />
  ),
};

export const LongLabel: Story = {
  name: 'Long label',
  args: { children: 'Лише події з відеотрансляцією' },
};

/** Усі стани з Figma: default / success / selected / disabled. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {variants.map((variant) => (
        <MatrixRow key={variant} label={variant}>
          <RoundedButton variant={variant} leadingIcon={<IconTemplate />} trailingIcon={<IconTemplate />}>
            Button
          </RoundedButton>
          <RoundedButton variant={variant} icon={<IconTemplate />} aria-label="Додати" />
        </MatrixRow>
      ))}
      <MatrixRow label="selected">
        <RoundedButton selected leadingIcon={<IconTemplate />} trailingIcon={<IconTemplate />}>
          Button
        </RoundedButton>
        <RoundedButton selected icon={<IconTemplate />} aria-label="Додати" />
      </MatrixRow>
      <MatrixRow label="disabled">
        <RoundedButton disabled leadingIcon={<IconTemplate />} trailingIcon={<IconTemplate />}>
          Button
        </RoundedButton>
        <RoundedButton disabled icon={<IconTemplate />} aria-label="Додати" />
      </MatrixRow>
    </Matrix>
  ),
};
