import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import * as illustrations from '../../illustrations/illustrations.generated';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { ActionGroup } from '../ActionGroup/ActionGroup';
import { EmptyState, type EmptyStateSize } from './EmptyState';

const illustrationNames = Object.keys(illustrations).sort();

type Args = {
  size: EmptyStateSize;
  showImage: boolean;
  image: string;
  showTitle: boolean;
  title: string;
  showSubtitle: boolean;
  subtitle: string;
  showButtons: boolean;
  onClick: () => void;
};

const meta = {
  title: 'Components/Empty state',
  component: EmptyState as unknown as ComponentType<Args>,
  args: {
    size: 'large',
    showImage: true,
    image: 'ConnectionErrorIllustration',
    showTitle: true,
    title: 'Немає з’єднання',
    showSubtitle: true,
    subtitle: 'Перевірте інтернет і спробуйте ще раз.',
    showButtons: true,
    onClick: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['large', 'small'], description: 'Figma: size — large з ілюстрацією й кнопками, small лише текст' },
    showImage: { control: 'boolean', description: 'Figma: 👀 image (лише large)', if: { arg: 'size', eq: 'large' } },
    image: {
      control: 'select',
      options: illustrationNames,
      description: 'Ілюстрація з Figma img/system-message',
      if: { arg: 'showImage' },
    },
    showTitle: { control: 'boolean', description: 'Figma: 👀 title' },
    title: toggleArg('showTitle', 'Figma: title'),
    showSubtitle: { control: 'boolean', description: 'Figma: 👀 subtitle' },
    subtitle: toggleArg('showSubtitle', 'Figma: subtitle'),
    showButtons: { control: 'boolean', description: 'Figma: 👀 box-buttons (лише large)', if: { arg: 'size', eq: 'large' } },
    onClick: { table: { disable: true } },
  },
  render: ({ size, showImage, image, showTitle, title, showSubtitle, subtitle, showButtons, onClick }) => (
    <EmptyState
      size={size}
      image={showImage ? illustrations[image as keyof typeof illustrations] : undefined}
      title={showTitle ? title : undefined}
      subtitle={showSubtitle ? subtitle : undefined}
      actions={showButtons ? <ActionGroup divider={false} size="lg" primary={{ label: 'Спробувати ще раз', onClick }} secondary={{ label: 'На головну', onClick }} /> : undefined}
    />
  ),
  parameters: { docs: { description: { component: 'Figma: empty-state (20815:7518). Ілюстрації — img/system-message (`pnpm illustrations:sync`), кнопки — <ActionGroup divider={false} size="lg" />.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий текст переноситься по центру, ширина — до 480px. */
export const LongText: Story = {
  name: 'Long text',
  args: {
    title: 'Розділ тимчасово недоступний у вашому регіоні',
    subtitle: 'Ми працюємо над тим, щоб відкрити його якнайшвидше. Тим часом спробуйте інші види спорту або казино.',
  },
};

/** Усі 27 ілюстрацій з Figma img/system-message — для вибору під конкретний сценарій. */
export const Illustrations: Story = {
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))', gap: 'var(--size-16)' }}>
      {illustrationNames.map((name) => (
        <figure key={name} style={{ margin: 0, display: 'grid', justifyItems: 'center', gap: 'var(--size-8)' }}>
          <img src={illustrations[name as keyof typeof illustrations]} alt="" width={120} height={120} />
          <figcaption style={{ color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)', textAlign: 'center' }}>{name}</figcaption>
        </figure>
      ))}
    </div>
  ),
};

/** size large / small з Figma. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="size=large">
        <div style={{ width: 'calc(var(--size-40) * 8 + var(--size-4) + var(--size-2))' }}>
          <EmptyState
            image={illustrations.ConnectionErrorIllustration}
            title="Title"
            subtitle="Subtitle"
            actions={<ActionGroup divider={false} size="lg" primary={{ label: 'Button' }} secondary={{ label: 'Button' }} />}
          />
        </div>
      </MatrixRow>
      <MatrixRow label="size=small">
        <div style={{ width: 'calc(var(--size-40) * 8 + var(--size-4) + var(--size-2))' }}>
          <EmptyState size="small" title="Title" subtitle="Subtitle" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
