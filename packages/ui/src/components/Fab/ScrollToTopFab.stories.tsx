import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ScrollToTopFab } from './Fab';

const meta = {
  title: 'Components/Buttons/FAB/Scroll to top',
  component: ScrollToTopFab,
  args: { label: 'Нагору', onClick: fn() },
  argTypes: {
    label: { control: 'text', description: 'Текст на кнопці' },
    onClick: { table: { disable: true } },
  },
  parameters: { docs: { description: { component: 'Figma: Buttons → FAB → fab/scroll-to-top (9987:2590). Після натискання плавно прокручує сторінку на початок.' } } },
} satisfies Meta<typeof ScrollToTopFab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LongLabel: Story = { name: 'Long label', args: { label: 'Повернутися на початок сторінки' } };

/** Стани з Figma: default, hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="default (hover — наведіть)">
        <ScrollToTopFab />
      </MatrixRow>
    </Matrix>
  ),
};
