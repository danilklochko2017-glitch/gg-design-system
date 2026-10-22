import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Loader } from './Loader';

const meta = {
  title: 'Components/Loader',
  component: Loader,
  // У Figma властивість frame — лише кадри анімації, тож налаштовувати нічого.
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Figma: loader-universal (122:68), кадри — loader-animation (13334:16644). Колір — currentColor. З `label` лоадер оголошується скрінрідеру (role="status"), без нього — декоративний.',
      },
    },
  },
} satisfies Meta<typeof Loader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { label: 'Завантаження' },
};

/** Розміри з токенів size і колір від батька. У Figma — лише 24px білий. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="size">
        {(['16', '20', '24', '32', '40'] as const).map((size) => (
          <Loader key={size} size={size} />
        ))}
      </MatrixRow>
      <MatrixRow label="color (currentColor)">
        <span style={{ color: 'var(--content-usual-accent)' }}>
          <Loader />
        </span>
        <span style={{ color: 'var(--content-usual-regular)' }}>
          <Loader />
        </span>
        <span style={{ color: 'var(--content-usual-brand)' }}>
          <Loader />
        </span>
      </MatrixRow>
    </Matrix>
  ),
};
