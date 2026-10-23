import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { NotificationIndicator } from './NotificationIndicator';

type Args = { label: string };

const meta = {
  title: 'Components/Notification indicator/Notification indicator',
  component: NotificationIndicator as unknown as ComponentType<Args>,
  args: { label: '' },
  argTypes: {
    label: { control: 'text', description: 'Текст для скринрідера; порожній — крапка декоративна' },
  },
  render: ({ label }) => <NotificationIndicator label={label || undefined} />,
  parameters: {
    docs: {
      description: { component: 'Figma: indicator/notification-indicator (8409:2353). Червона крапка 8px; ту саму крапку використовують Chip та IconNotification.' },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: один варіант. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="notification-indicator">
        <NotificationIndicator />
      </MatrixRow>
    </Matrix>
  ),
};
