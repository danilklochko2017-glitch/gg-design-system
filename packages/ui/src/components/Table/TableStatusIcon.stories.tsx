import type { Meta, StoryObj } from '@storybook/react-vite';
import { CashboxHoldIcon, ErrorIcon, SuccessIcon, TimerIcon, WithdrawalsProcessIcon } from '../../icons/icons.generated';
import { iconArg, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { TableStatusIcon, type TableStatusTone } from './TableStatusIcon';

const tones: TableStatusTone[] = ['success', 'warning', 'error', 'neutral'];

const meta = {
  title: 'Atoms/Table/Status icon',
  component: TableStatusIcon,
  args: { icon: 'CashboxHoldIcon', tone: 'warning', label: 'Pending credit' },
  argTypes: {
    icon: iconArg('Іконка 24 у плитці'),
    tone: { control: 'inline-radio', options: tones, description: 'Figma: status — success / warning / rejected (error) / neutral' },
    label: { control: 'text', description: 'Стан для скринрідера' },
  },
  parameters: { docs: { description: { component: 'Figma: «Депозит / Каса / S2P» → status (9121:29197), allert-icons. Поки не в «🧩 Components».' } } },
} satisfies Meta<typeof TableStatusIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma status: rejected, warning, success, neutral, withdrawal hold. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="rejected · warning · success · neutral · withdrawal hold">
        <div style={{ display: 'flex', gap: 'var(--size-16)' }}>
          <TableStatusIcon tone="error" icon={<ErrorIcon />} label="Rejected" />
          <TableStatusIcon tone="warning" icon={<CashboxHoldIcon />} label="Pending credit" />
          <TableStatusIcon tone="success" icon={<SuccessIcon />} label="Successful" />
          <TableStatusIcon icon={<TimerIcon />} label="New" />
          <TableStatusIcon tone="warning" icon={<WithdrawalsProcessIcon />} label="On hold" />
        </div>
      </MatrixRow>
      <MatrixRow label="tone">
        <div style={{ display: 'flex', gap: 'var(--size-16)' }}>
          {tones.map((tone) => (
            <TableStatusIcon key={tone} tone={tone} icon={<SuccessIcon />} label={tone} />
          ))}
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
