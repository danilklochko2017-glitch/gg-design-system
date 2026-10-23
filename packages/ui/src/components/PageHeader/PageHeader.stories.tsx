import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import * as Icons from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Button } from '../Button/Button';
import { PageHeader, type PageHeaderLayout } from './PageHeader';

type Args = { title: string; layout: PageHeaderLayout; showBack: boolean; showCounter: boolean; showAction: boolean; onBack: () => void };

const meta = {
  title: 'Components/Page header/Page header',
  component: PageHeader as unknown as ComponentType<Args>,
  args: { title: 'Акції', layout: 'center', showBack: true, showCounter: false, showAction: true, onBack: fn() },
  argTypes: {
    title: { control: 'text', description: 'Figma: title' },
    layout: {
      control: 'inline-radio',
      options: ['center', 'left', 'compact', 'desktop'],
      description: 'Figma: header-area-main-mobile alignment center / left / subtitle (compact) і header-area-main-desktop',
    },
    showBack: { name: 'btn-left', control: 'boolean', description: 'Figma: 👀 btn-left — «назад» (у коді — коли передано onBack)' },
    showCounter: { name: 'counter', control: 'boolean', description: 'Figma: 👀 counter' },
    showAction: { name: 'btn-right', control: 'boolean', description: 'Figma: 👀 btn-right — дія праворуч' },
    onBack: { table: { disable: true } },
  },
  render: ({ title, layout, showBack, showCounter, showAction, onBack }) => (
    <div style={{ maxWidth: layout === 'desktop' ? 'calc(var(--size-40) * 12)' : 'calc(var(--size-40) * 7 + var(--size-16) - 1px)' }}>
      <PageHeader
        title={title}
        layout={layout}
        onBack={showBack ? onBack : undefined}
        counter={showCounter ? 999 : undefined}
        action={showAction ? <Button variant="tertiary" size="md" icon={<Icons.InfoIcon />} aria-label="Правила" /> : undefined}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: layout/header-area-main-mobile (22640:6131), layout/header-area-main-desktop (21640:65). Заголовок — h1 (рівень змінює `as`); «назад» — Button з aria-label.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довга назва обрізається трикрапкою, кнопки лишаються на місці. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Щотижневі акції та бонуси для гравців казино' },
};

/** Figma: alignment center / left / subtitle і desktop. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['center', 'left', 'compact'] as const).map((layout) => (
        <MatrixRow key={layout} label={`header-area-main-mobile · ${layout === 'compact' ? 'subtitle' : layout}`}>
          <div style={{ width: 'calc(var(--size-40) * 7 + var(--size-16) - 1px)' }}>
            <PageHeader
              title="Title"
              layout={layout}
              onBack={layout === 'compact' ? undefined : () => {}}
              counter={layout === 'compact' ? 999 : undefined}
              action={<Button variant="tertiary" size="md" icon={<Icons.InfoIcon />} aria-label="Info" />}
            />
          </div>
        </MatrixRow>
      ))}
      <MatrixRow label="header-area-main-desktop">
        <div style={{ width: 'calc(var(--size-40) * 12)' }}>
          <PageHeader title="Promotions" layout="desktop" onBack={() => {}} counter={999} />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
