import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { IconNotification } from './NotificationIndicator';

type Args = { icon: ReactNode; indicator: boolean };

const meta = {
  title: 'Components/Notification indicator/Icon notification',
  component: IconNotification as unknown as ComponentType<Args>,
  args: { icon: 'IconTemplate', indicator: true },
  argTypes: {
    icon: iconArg('Figma: icon — іконка 24px'),
    indicator: { control: 'boolean', description: 'Figma: 👀 indicator — червона крапка' },
  },
  render: ({ icon, indicator }) => <IconNotification icon={icon ?? <IconTemplate />} indicator={indicator} indicatorLabel="Є нові сповіщення" />,
  parameters: {
    docs: {
      description: {
        component:
          'Figma: indicator/icon-notification (9888:74) — іконка 32px з крапкою. Крапка декоративна, доки не передано indicatorLabel.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: indicator on / off. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="indicator on / off">
        <IconNotification icon={<IconTemplate />} />
        <IconNotification icon={<IconTemplate />} indicator={false} />
      </MatrixRow>
    </Matrix>
  ),
};
