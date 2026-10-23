import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { ListCellSupport } from './ListCellSupport';

type Args = { title: string; showSubtitle: boolean; subtitle: string; icon: ReactNode; external: boolean };

const meta = {
  title: 'Components/List cell/Support',
  component: ListCellSupport as unknown as ComponentType<Args>,
  args: { title: 'Telegram', showSubtitle: true, subtitle: '@ggbet_support', icon: 'IconTemplate', external: true },
  argTypes: {
    title: { control: 'text', description: 'Figma: title' },
    showSubtitle: { name: 'subtitle', control: 'boolean', description: 'Figma: subtitle' },
    subtitle: { ...toggleArg('showSubtitle', 'Текст підзаголовка'), name: 'subtitle text' },
    icon: iconArg('Figma: 👀 icon-left — іконка 24px'),
    external: { name: 'external-link', control: 'boolean', description: 'Figma: 👀 external-link — стрілка ↗, відкривається в новій вкладці' },
  },
  render: ({ title, showSubtitle, subtitle, icon, external }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 9)' }}>
      <ListCellSupport href="#support" title={title} subtitle={showSubtitle ? subtitle : undefined} icon={icon} external={external} />
    </div>
  ),
  parameters: { docs: { description: { component: 'Figma: list-cell/support (16396:2406). Рядок-посилання на канал підтримки; з external — нова вкладка.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгі заголовок і підзаголовок обрізаються трикрапкою. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Служба підтримки клієнтів GGBET цілодобово', subtitle: 'support-ukraine-department@ggbet.example.com' },
};

/** Figma: state default; hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="state=default">
        <div style={{ width: 'calc(var(--size-40) * 9)' }}>
          <ListCellSupport href="#" title="Title" subtitle="Title" icon={<IconTemplate />} />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
