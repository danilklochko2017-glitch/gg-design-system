import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Chip } from '../Chip/Chip';
import { ListCell } from '../ListCell/ListCell';
import { ScrollArea, type ScrollFade } from './ScrollArea';

const SPORTS = ['Футбол', 'Теніс', 'Баскетбол', 'Хокей', 'Волейбол', 'Кіберспорт', 'Бокс', 'Формула 1', 'Гандбол', 'Крикет', 'Регбі', 'Бейсбол'];

type Args = { direction: 'horizontal' | 'vertical'; fade: ScrollFade; arrows: boolean };

function Demo({ direction, fade, arrows }: Args) {
  if (direction === 'vertical')
    return (
      <ScrollArea direction="vertical" fade={fade} style={{ width: 'calc(var(--size-40) * 8 + var(--size-8))', maxHeight: 'calc(var(--size-40) * 6)' }}>
        {SPORTS.map((name) => (
          <ListCell key={name} title={name} divider onClick={() => {}} />
        ))}
      </ScrollArea>
    );
  return (
    <ScrollArea direction="horizontal" fade={fade} arrows={arrows} style={{ width: 'calc(var(--size-40) * 8 + var(--size-8))' }}>
      <div style={{ display: 'flex', gap: 'var(--size-4)', padding: 'var(--size-4) 0' }}>
        {SPORTS.map((name) => (
          <Chip key={name} label={name} />
        ))}
      </div>
    </ScrollArea>
  );
}

const meta = {
  title: 'Components/Scroll area',
  component: ScrollArea as unknown as ComponentType<Args>,
  args: { direction: 'horizontal', fade: 's', arrows: true },
  argTypes: {
    direction: { control: 'inline-radio', options: ['horizontal', 'vertical'], description: 'Figma: mask-slot direction' },
    fade: { control: 'inline-radio', options: ['none', 's', 'l', 'step'], description: 'Figma: mask-gradient size — S-24, L-64, step-56' },
    arrows: { control: 'boolean', description: 'Figma: arrows — ‹ › по краях (лише horizontal)', if: { arg: 'direction', eq: 'horizontal' } },
  },
  render: (args) => <Demo {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Figma: scroll (30329:24408), mask-gradient (22743:3445, 23532:23862), mask-slot (25343:1514), arrows (24242:1926). Нативна прокрутка з повзунком із Figma; затухання й стрілки — лише з боку, де ще є вміст.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: horizontal зі стрілками, vertical зі своїм повзунком; затухання S / L. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="horizontal · fade S-24 · arrows">
        <Demo direction="horizontal" fade="s" arrows />
      </MatrixRow>
      <MatrixRow label="horizontal · fade L-64">
        <Demo direction="horizontal" fade="l" arrows={false} />
      </MatrixRow>
      <MatrixRow label="vertical · fade L-64 · scroll">
        <Demo direction="vertical" fade="l" arrows={false} />
      </MatrixRow>
    </Matrix>
  ),
};
