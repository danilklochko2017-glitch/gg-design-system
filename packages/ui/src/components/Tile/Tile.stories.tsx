import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Badge } from '../Badge/Badge';
import { NavTile } from './Tile';

type Args = { icon: ReactNode; label: string; size: 'md' | 'sm'; showTag: boolean; tag: string };

const meta = {
  title: 'Components/Tile/Global navigation',
  component: NavTile as unknown as ComponentType<Args>,
  args: { icon: 'IconTemplate', label: 'Спорт', size: 'md', showTag: true, tag: 'Нове' },
  argTypes: {
    icon: iconArg('Figma: icon — 34px (md) / 24px (sm)'),
    label: { name: 'text', control: 'text', description: 'Figma: text' },
    size: { name: 'device', control: 'inline-radio', options: ['md', 'sm'], description: 'Figma: device — desktop (md) / mobile (sm)' },
    showTag: { name: 'tag', control: 'boolean', description: 'Figma: 👀 tag — бейдж над правим верхнім кутом' },
    tag: { ...toggleArg('showTag', 'Текст бейджа'), name: 'tag text' },
  },
  render: ({ icon, label, size, showTag, tag }) => (
    <div style={{ paddingTop: 'var(--size-12)' }}>
      <NavTile href="#" icon={icon} label={label} size={size} tag={showTag ? <Badge variant="success" leadingIcon={<IconTemplate />}>{tag}</Badge> : undefined} />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component: 'Figma: tile/global-navigation (15232:2036). Плитка головної навігації: градієнтна обводка, hover (desktop) — біла риска знизу.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: device desktop / mobile × tag. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['md', 'sm'] as const).map((size) => (
        <MatrixRow key={size} label={`device=${size === 'md' ? 'desktop' : 'mobile'} · tag on / off`}>
          <div style={{ display: 'flex', gap: 'var(--size-16)', paddingTop: 'var(--size-12)' }}>
            <NavTile href="#" size={size} icon={<IconTemplate />} label="Text" tag={<Badge variant="success" leadingIcon={<IconTemplate />}>Label</Badge>} />
            <NavTile href="#" size={size} icon={<IconTemplate />} label="Text" />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
