import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { ConnectionErrorIllustration } from '../../illustrations/illustrations.generated';
import { illustrationArg, illustrationSrc, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { ActionGroup } from '../ActionGroup/ActionGroup';
import { EmptyState, type EmptyStateSize } from './EmptyState';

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
    image: { ...illustrationArg('Ілюстрація 120px'), if: { arg: 'showImage' } },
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
      image={showImage ? illustrationSrc(image) : undefined}
      title={showTitle ? title : undefined}
      subtitle={showSubtitle ? subtitle : undefined}
      actions={showButtons ? <ActionGroup divider={false} size="lg" primary={{ label: 'Спробувати ще раз', onClick }} secondary={{ label: 'На головну', onClick }} /> : undefined}
    />
  ),
  parameters: { docs: { description: { component: 'Figma: empty-state (20815:7518). Ілюстрації — img/system-message (Foundations → Illustrations), кнопки — <ActionGroup divider={false} size="lg" />.' } } },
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

/** size large / small з Figma. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="size=large">
        <div style={{ width: 'calc(var(--size-40) * 8 + var(--size-4) + var(--size-2))' }}>
          <EmptyState
            image={ConnectionErrorIllustration}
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
