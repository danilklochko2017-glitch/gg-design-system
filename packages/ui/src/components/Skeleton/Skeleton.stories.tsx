import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Skeleton } from './Skeleton';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  // У Figma властивість Animation — лише кадри анімації, тож налаштовувати нічого.
  parameters: {
    controls: { disable: true },
    docs: {
      description: {
        component:
          'Figma: skeleton-frame (27838:34136). Фон bg/surface/w-base, смуга bg/surface/b-base проходить зліва направо. Декоративний: контейнер зі скелетонами позначають aria-busy.',
      },
    },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Як у Figma: 100×100, заокруглення 8px. */
export const Playground: Story = {
  args: { width: 'calc(var(--size-40) * 2 + var(--size-20))', height: 'calc(var(--size-40) * 2 + var(--size-20))' },
};

/** Заглушки під реальні компоненти: рядок списку і картка гри. */
export const Examples: Story = {
  parameters: matrixParameters,
  render: () => (
    <div aria-busy="true" style={{ display: 'grid', gap: 'var(--size-16)', width: 'calc(var(--size-40) * 9)' }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--size-8)', padding: 'var(--size-8) var(--size-12)' }}>
          <Skeleton width="var(--size-24)" height="var(--size-24)" radius="full" />
          <Skeleton height="var(--size-16)" radius="s" />
          <Skeleton width="var(--size-40)" height="var(--size-16)" radius="s" />
        </div>
      ))}
      <div style={{ display: 'flex', gap: 'var(--size-8)' }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ display: 'grid', flex: 1, gap: 'var(--size-8)' }}>
            <Skeleton height="calc(var(--size-40) * 3)" />
            <Skeleton width="70%" height="var(--size-12)" radius="s" />
          </div>
        ))}
      </div>
    </div>
  ),
};

/** Заокруглення з токенів rounded. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="radius">
        {(['xs', 's', 'm', 'l', 'xl', 'full'] as const).map((radius) => (
          <Skeleton key={radius} radius={radius} width="calc(var(--size-40) * 2)" height="calc(var(--size-40) * 2)" />
        ))}
      </MatrixRow>
    </Matrix>
  ),
};
