import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { iconArg, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { CalloutMini } from './Alert';
import type { AlertVariant } from './Alert';
import { alertVariants } from './variants';

type Args = { variant: AlertVariant; icon: ReactNode; text: string };

const meta = {
  title: 'Components/Alert/Callout mini',
  component: CalloutMini as unknown as ComponentType<Args>,
  args: { variant: 'info', icon: 'none', text: 'Бонус діє 7 днів' },
  argTypes: {
    variant: { control: 'select', options: alertVariants, description: 'Figma: type' },
    icon: iconArg('Своя іконка замість типової; none — типова'),
    text: { control: 'text', description: 'Figma: text' },
  },
  render: ({ variant, icon, text }) => (
    <CalloutMini variant={variant} icon={icon}>
      {text}
    </CalloutMini>
  ),
  parameters: { docs: { description: { component: 'Figma: alert/callout-mini (23135:14170) — однорядкова підказка в колір типу.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий текст переноситься. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { text: 'Бонус діє 7 днів після активації; відіграйте його ставками з коефіцієнтом від 1.5' },
};

/** Figma: усі типи. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {alertVariants.map((variant) => (
        <MatrixRow key={variant} label={variant}>
          <CalloutMini variant={variant}>Бонус діє 7 днів</CalloutMini>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
