import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ChatFab } from './Fab';

const meta = {
  title: 'Components/Buttons/FAB/Chat',
  component: ChatFab,
  args: { open: false, openLabel: 'Відкрити чат підтримки', closeLabel: 'Закрити чат', onClick: fn() },
  argTypes: {
    open: { control: 'boolean', description: 'Figma: state=open — хрестик замість іконки чату' },
    openLabel: { control: 'text', description: 'Назва для скринрідера, коли чат закритий' },
    closeLabel: { control: 'text', description: 'Назва для скринрідера, коли чат відкритий' },
    onClick: { table: { disable: true } },
  },
  parameters: { docs: { description: { component: 'Figma: Buttons → FAB → fab/chat (9768:1441).' } } },
} satisfies Meta<typeof ChatFab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Стани з Figma: default і open. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="default · open">
        <ChatFab />
        <ChatFab open />
      </MatrixRow>
    </Matrix>
  ),
};
