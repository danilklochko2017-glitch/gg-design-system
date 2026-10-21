import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Counter } from './Counter';

const meta = {
  title: 'Components/Counter',
  component: Counter,
  args: { value: 999, size: 'xxs', variant: 'light' },
  argTypes: {
    value: { control: 'text', description: 'Число' },
    size: { control: 'inline-radio', options: ['xxs', 'xs'], description: 'Figma: size (xxs-16 / xs-20)' },
    variant: { control: 'inline-radio', options: ['light', 'dark', 'ghost'], description: 'Figma: state' },
  },
  parameters: { docs: { description: { component: 'Figma: Counter (15866:2512).' } } },
} satisfies Meta<typeof Counter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Усі 6 варіантів з Figma. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['xxs', 'xs'] as const).map((size) => (
        <MatrixRow key={size} label={size === 'xxs' ? 'xxs-16' : 'xs-20'}>
          {(['light', 'dark', 'ghost'] as const).map((variant) => (
            <Counter key={variant} value={999} size={size} variant={variant} />
          ))}
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
