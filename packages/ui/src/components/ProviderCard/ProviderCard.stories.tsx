import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { providerLogos } from '../../storybook/mock/providers';
import { ProviderCard } from './ProviderCard';

type State = 'default' | 'selected' | 'disabled' | 'loading';
type Args = { logo: string; state: State };

const meta = {
  title: 'Molecules/Provider card',
  component: ProviderCard as unknown as ComponentType<Args>,
  args: { logo: 'evolution', state: 'default' },
  argTypes: {
    logo: { control: 'select', options: Object.keys(providerLogos), description: 'Figma: _provider-logo' },
    state: { name: 'State', control: 'inline-radio', options: ['default', 'selected', 'disabled', 'loading'], description: 'Figma: State' },
  },
  render: ({ logo, state }) => (
    <ProviderCard href="#" logo={providerLogos[logo]!} name={logo} selected={state === 'selected'} disabled={state === 'disabled'} loading={state === 'loading'} />
  ),
  parameters: { docs: { description: { component: 'Figma: «🧩 Components» → Lobby card providers → provider-card (25187:7595). Посилання на ігри провайдера; Selected — провайдер у фільтрі (aria-current).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: State Default / Selected / Disabled / Loading. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="State default / selected / disabled / loading">
        <ProviderCard href="#" logo={providerLogos.rabcat!} name="Rabcat" />
        <ProviderCard href="#" logo={providerLogos.rabcat!} name="Rabcat" selected />
        <ProviderCard href="#" logo={providerLogos.rabcat!} name="Rabcat" disabled />
        <ProviderCard href="#" logo={providerLogos.rabcat!} name="Rabcat" loading />
      </MatrixRow>
      <MatrixRow label="logos">
        {Object.entries(providerLogos).map(([name, logo]) => (
          <ProviderCard key={name} href="#" logo={logo} name={name} />
        ))}
      </MatrixRow>
    </Matrix>
  ),
};
