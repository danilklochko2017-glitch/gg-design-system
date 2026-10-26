import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Input } from '../Input/Input';
import { RadioCard } from './Radio';

const meta = {
  title: 'Molecules/Radio card',
  component: RadioCard,
  args: { label: 'Ординар', checked: false, disabled: false, onChange: fn() },
  argTypes: {
    label: { control: 'text', description: 'Текст. Figma: label' },
    checked: { control: 'boolean', description: 'Вибрана. Figma: state=selected' },
    disabled: { control: 'boolean', description: 'Заблокована. Figma: state=disabled' },
    onChange: { table: { disable: true } },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <RadioCard
        {...args}
        onChange={(e) => {
          updateArgs({ checked: e.target.checked });
          args.onChange?.(e);
        }}
      />
    );
  },
  parameters: { docs: { description: { component: 'Текст ліворуч, радіо праворуч. Figma: Selection Controls → selection-controls/radio-widget (9865:1165).' } } },
} satisfies Meta<typeof RadioCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const LongLabel: Story = { name: 'Long label', args: { label: 'Система з трьох подій по два' } };

/** Група карток з однаковим name — вибір одного варіанта. */
export const Group: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div role="radiogroup" aria-label="Тип ставки" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-8)' }}>
      <RadioCard name="bet" value="single" label="Ординар" defaultChecked />
      <RadioCard name="bet" value="express" label="Експрес" />
      <RadioCard name="bet" value="system" label="Система" disabled />
    </div>
  ),
};

/** size="md" (40) — у ряд із полем inputs/text 40, щоб висоти збігалися, як у формі «Персональні дані». */
export const InFormRow: Story = {
  parameters: { controls: { disable: true } },
  name: 'In form row',
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--size-16)', alignItems: 'end', width: 720 }}>
      <Input label="Прізвище" defaultValue="Шевченко" />
      <RadioCard size="md" name="sex" label="Жіноча" />
      <RadioCard size="md" name="sex" label="Чоловіча" defaultChecked />
    </div>
  ),
};

/** Усі стани з Figma: default / selected / disabled. Hover (світліший фон) — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="default · selected · disabled">
        <RadioCard name="c1" label="Button" />
        <RadioCard name="c2" label="Button" defaultChecked />
        <RadioCard name="c3" label="Button" disabled />
      </MatrixRow>
    </Matrix>
  ),
};
