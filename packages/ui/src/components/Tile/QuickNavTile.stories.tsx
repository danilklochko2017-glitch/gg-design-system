import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType, ReactNode } from 'react';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { QuickNavTile } from './Tile';

type Args = { icon: ReactNode; label: string; disabled: boolean };

const meta = {
  title: 'Components/Tile/Quick navigation',
  component: QuickNavTile as unknown as ComponentType<Args>,
  args: { icon: 'IconTemplate', label: 'Історія ставок', disabled: false },
  argTypes: {
    icon: iconArg('Figma: icon — 24px'),
    label: { name: 'text', control: 'text', description: 'Figma: text' },
    disabled: { name: 'disable', control: 'boolean', description: 'Figma: state=disable — посилання вимкнене' },
  },
  render: ({ icon, label, disabled }) => <QuickNavTile href="#" icon={icon} label={label} disabled={disabled} />,
  parameters: { docs: { description: { component: 'Figma: tile/quick-navigation (16392:2325). Швидкий перехід до розділу; disable — без href, aria-disabled.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: state default / disable. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="state default / disable">
        <QuickNavTile href="#" icon={<IconTemplate />} label="Bets history" />
        <QuickNavTile href="#" icon={<IconTemplate />} label="Bets history" disabled />
      </MatrixRow>
    </Matrix>
  ),
};
