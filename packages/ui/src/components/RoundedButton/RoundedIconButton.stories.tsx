import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { RoundedIconButton } from './RoundedButton';

const meta = {
  title: 'Components/Buttons/Rounded icon',
  component: RoundedIconButton,
  args: { icon: 'IconTemplate', 'aria-label': 'Далі', selected: false, disabled: false, onClick: fn() },
  argTypes: {
    selected: { control: 'boolean', description: 'Figma: state=selected — помаранчева іконка (aria-pressed)' },
    disabled: { control: 'boolean', description: 'Figma: state=disabled' },
    'aria-label': { control: 'text', description: 'Назва для скринрідера (на екрані лише іконка)' },
    icon: iconArg('Іконка. Figma: icon'),
    onClick: { table: { disable: true } },
  },
  parameters: { docs: { description: { component: 'Figma: Buttons → button/rounded-secondary (15312:21070). Коло 24px, іконка 12px.' } } },
} satisfies Meta<typeof RoundedIconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Усі стани з Figma: default / selected / disabled. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="default · selected · disabled">
        <RoundedIconButton icon={<IconTemplate />} aria-label="Далі" />
        <RoundedIconButton icon={<IconTemplate />} aria-label="Далі" selected />
        <RoundedIconButton icon={<IconTemplate />} aria-label="Далі" disabled />
      </MatrixRow>
    </Matrix>
  ),
};
