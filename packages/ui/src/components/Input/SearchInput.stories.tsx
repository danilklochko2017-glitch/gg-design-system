import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { matrixParameters } from '../../storybook/helpers';
import { SearchInput } from './SearchInput';
import { fieldArgs, fieldArgTypes, fieldProps, fieldWidth, matrixStyle, type FieldArgs } from './stories-shared';

const meta = {
  title: 'Components/Input/Search',
  component: SearchInput as unknown as ComponentType<FieldArgs>,
  args: fieldArgs('Пошук', 'Пошук ігор (наприклад, GGBET Blackjack, Crazy Time)'),
  argTypes: fieldArgTypes,
  render: (args) => <SearchInput {...fieldProps(args)} />,
  decorators: [fieldWidth],
  parameters: { docs: { description: { component: 'Figma: Inputs → inputs/search (28470:15173). Іконка пошуку ліворуч, хрестик очищення в заповненому полі.' } } },
} satisfies Meta<FieldArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: default, filled, disabled, error, warning, success. Hover і focus — мишею і Tab. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={matrixStyle}>
      <SearchInput label="Search" placeholder="Search games" />
      <SearchInput label="Search" defaultValue="Input text" />
      <SearchInput label="Search" placeholder="Input text" disabled />
      <SearchInput label="Search" defaultValue="Input text" status="error" message="Feedback message" />
      <SearchInput label="Search" defaultValue="Input text" status="success" message="Feedback message" />
      <SearchInput label="Search" defaultValue="Input text" status="warning" message="Feedback message" />
    </div>
  ),
};
