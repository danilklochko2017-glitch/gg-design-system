import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { TimeBar } from './TimeBar';

/** Час із макета — щоб історії й скриншоти не мінялися щосекунди. */
const FIGMA_TIME = new Date(2026, 9, 25, 16, 23, 48);

const meta = {
  title: 'Atoms/Time bar',
  component: TimeBar,
  args: { device: 'mobile' },
  argTypes: {
    device: { control: 'inline-radio', options: ['mobile', 'desktop'], description: 'Figma: device' },
    time: { table: { disable: true } },
  },
  decorators: [
    (Story) => (
      <div style={{ width: '22.5rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: time-bar (16707:692). Поточний час гравця щосекунди; mobile — над мобільною шапкою вебу й під Tab bar застосунку.' } } },
} satisfies Meta<typeof TimeBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Живий годинник. */
export const Playground: Story = {};

/** Обидва варіанти з Figma. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="mobile">
        <div style={{ width: '22.5rem' }}>
          <TimeBar device="mobile" time={FIGMA_TIME} />
        </div>
      </MatrixRow>
      <MatrixRow label="desktop">
        {/* Desktop — вертикальна смуга біля лівого краю екрана, час за 72 від низу. */}
        <div style={{ display: 'flex', alignItems: 'flex-end', height: '12.5rem' }}>
          <TimeBar device="desktop" time={FIGMA_TIME} />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
