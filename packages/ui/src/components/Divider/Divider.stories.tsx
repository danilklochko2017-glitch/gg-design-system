import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Divider } from './Divider';

const meta = {
  title: 'Components/Divider',
  component: Divider,
  args: { orientation: 'horizontal' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'], description: 'Figma: orientation' },
    className: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ display: 'flex', width: '15rem', height: '7.5rem', alignItems: 'center' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: Divider (24823:5702).' } } },
} satisfies Meta<typeof Divider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Обидва варіанти з Figma. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="horizontal">
        <div style={{ width: '15rem' }}>
          <Divider />
        </div>
      </MatrixRow>
      <MatrixRow label="vertical">
        <div style={{ display: 'flex', height: '5rem' }}>
          <Divider orientation="vertical" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
