import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ChatFab, ScrollToTopFab, TournamentFab } from './Fab';

const meta = {
  title: 'Components/Buttons/FAB/Tournament',
  component: TournamentFab,
  args: { href: '#', full: false, label: 'Турніри', decoration: true },
  argTypes: {
    full: { control: 'boolean', description: 'Figma: full=on — з підписом' },
    label: { control: 'text', description: 'Підпис (при full=off — назва для скринрідера)' },
    decoration: { control: 'boolean', description: 'Значок у куті (зараз у Figma — новорічна шапка)' },
    href: { control: 'text', description: 'Посилання на сторінку турнірів' },
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 'var(--size-16)' }}>
        <Story />
      </div>
    ),
  ],
  parameters: { docs: { description: { component: 'Figma: Buttons → FAB → fab/tournament (9910:3289).' } } },
} satisfies Meta<typeof TournamentFab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Усі FAB на екрані: правий нижній кут. */
export const OnPage: Story = {
  name: 'On page',
  parameters: matrixParameters,
  render: () => (
    <div style={{ position: 'relative', height: '24rem', borderRadius: 'var(--rounded-m)', background: 'var(--layout-canvas)' }}>
      <div style={{ position: 'absolute', right: 'var(--size-16)', bottom: 'var(--size-16)', display: 'grid', justifyItems: 'end', gap: 'var(--size-16)' }}>
        <TournamentFab href="#" />
        <ScrollToTopFab />
        <ChatFab />
      </div>
    </div>
  ),
};

/** Варіанти з Figma: full off / on, з декором і без. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="full=off · full=on">
        <TournamentFab href="#" />
        <TournamentFab href="#" full />
      </MatrixRow>
      <MatrixRow label="decoration=false">
        <TournamentFab href="#" decoration={false} />
        <TournamentFab href="#" full decoration={false} />
      </MatrixRow>
    </Matrix>
  ),
};
