import type { Meta, StoryObj } from '@storybook/react-vite';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { SocialIcon, socialNetworks } from './SocialIcon';

const meta = {
  title: 'Atoms/Social icon',
  component: SocialIcon,
  args: { network: 'telegram', size: 'md', colored: false },
  argTypes: {
    network: { control: 'inline-radio', options: socialNetworks, description: 'Figma: social-network' },
    size: { control: 'inline-radio', options: ['md', 'sm'], description: 'md — 24 (Figma), sm — 20' },
    colored: { control: 'boolean', description: 'Кольорове фірмове лого (з макету команди, у ❖ Logos немає)' },
  },
  parameters: { docs: { description: { component: 'Figma: ❖ Logos → social_icons (13309:27), state=✅ bg.' } } },
} satisfies Meta<typeof SocialIcon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Усі вивантажені мережі в обох розмірах. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['md', 'sm'] as const).flatMap((size) =>
        [false, true].map((colored) => (
          <MatrixRow key={size + String(colored)} label={colored ? size + ' · colored' : size}>
            {socialNetworks.map((network) => (
              <SocialIcon key={network} network={network} size={size} colored={colored} />
            ))}
          </MatrixRow>
        )),
      )}
    </Matrix>
  ),
};
