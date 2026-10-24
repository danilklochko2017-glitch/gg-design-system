import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { BetbuilderIconIcon, LiveStreamIcon } from '../../icons/icons.generated';
import { iconArg, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Tag, type TagVariant } from './Tag';

type Args = { variant: TagVariant; text: string; extra: string; icon: ReactNode };

const meta = {
  title: 'Atoms/Tag',
  component: Tag as unknown as ComponentType<Args>,
  args: { variant: 'default', text: 'Tomorrow', extra: '22:00', icon: 'none' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['default', 'live', 'live-sport'], description: 'Figma: tag — default / live (Variant5) / live-sport (Variant7)' },
    text: { control: 'text', description: 'Текст' },
    extra: { control: 'text', description: 'Друга частина після «•» (час)' },
    icon: iconArg('Іконка 12px (без тексту — значок можливості)'),
  },
  render: ({ variant, text, extra, icon }) => (
    <Tag variant={variant} icon={icon} aria-label={!text ? 'Live stream' : undefined}>
      {[text, extra]}
    </Tag>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «🧩 Components» → Event → tag (27382:6137). Стан матчу (live з крапкою), час початку, формат (BO3) чи значок можливості 12px. Кольори live у Figma не прив’язані до токенів — літерали (див. INVENTORY).',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Лише значок 12px — обов’язковий aria-label. */
export const IconOnly: Story = {
  name: 'Icon only',
  args: { text: '', extra: '', icon: 'LiveStreamIcon' },
};

/** Figma: усі варіанти tag. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="live · live-sport · format · start · icons">
        <Tag variant="live">{['1st map', '29:19']}</Tag>
        <Tag variant="live-sport">65’</Tag>
        <Tag>BO3</Tag>
        <Tag>{['Tomorrow', '22:00']}</Tag>
        <Tag icon={<LiveStreamIcon />} aria-label="Live stream" />
        <Tag icon={<BetbuilderIconIcon />} aria-label="Bet builder" />
      </MatrixRow>
    </Matrix>
  ),
};
