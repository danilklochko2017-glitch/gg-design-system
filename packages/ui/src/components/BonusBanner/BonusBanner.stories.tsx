import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { assets } from '../../assets/assets.generated';
import { illustrationArg, illustrationSrc, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { BonusBanner } from './BonusBanner';

const TITLE = 'Get 5.00 EUR bonus';
const DESCRIPTION = 'Confirm your phone number and email, then make a deposit to claim it.';
const INFO = (
  <>
    <p>Get 5.00 EUR to your bonus balance. To claim it:</p>
    <ul>
      <li>confirm your phone number;</li>
      <li>confirm your email;</li>
      <li>make a deposit.</li>
    </ul>
    <p>If one of your contacts is already confirmed, you only need to confirm the other one.</p>
  </>
);

/** Графіка бібліотеки для банера: ассети бонусів і геймифікації; далі в списку — ілюстрації img/system-message. */
const ART: Record<string, string> = {
  'Gift 3D': assets['bonus/gift-3d'],
  'Gift (badge)': assets['badge/gift-graphic'],
  Coin: assets['gamification/coin'],
  Points: assets['gamification/points'],
  Leagues: assets['gamification/leagues'],
};
const artSrc = (name: string) => ART[name] ?? illustrationSrc(name);

type Args = { image: string; title: string; showDescription: boolean; description: string; showAction: boolean; actionLabel: string; showInfo: boolean; pattern: boolean };

const meta = {
  title: 'Molecules/Bonus banner',
  component: BonusBanner as unknown as ComponentType<Args>,
  args: { image: 'Gift 3D', title: TITLE, showDescription: true, description: DESCRIPTION, showAction: true, actionLabel: 'Details', showInfo: false, pattern: true },
  argTypes: {
    image: { ...illustrationArg('Графіка ліворуч, 48×48: ассети бонусів і геймифікації', Object.keys(ART)) },
    title: { control: 'text', description: 'Заголовок із сумою' },
    showDescription: { name: 'description', control: 'boolean', description: 'Умови бонусу' },
    description: toggleArg('showDescription', 'Текст умов'),
    showAction: { name: 'action', control: 'boolean', description: 'Текстова дія в кінці опису: «Details» → модалка з деталями' },
    actionLabel: toggleArg('showAction', 'Текст дії'),
    showInfo: { name: 'info', control: 'boolean', description: '«i» за заголовком: деталі в підказці на desktop, bottom sheet на mobile' },
    pattern: { control: 'boolean', description: 'Крапковий патерн у правому верхньому куті' },
  },
  render: ({ image, title, showDescription, description, showAction, actionLabel, showInfo, pattern }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 11)' }}>
      <BonusBanner
        image={artSrc(image)}
        title={title}
        description={showDescription ? description : undefined}
        action={showAction ? { label: actionLabel, opensDialog: true, onClick: () => {} } : undefined}
        info={showInfo ? INFO : undefined}
        pattern={pattern}
      />
    </div>
  ),
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Банер бонусу: 3D-подарунок, заголовок із сумою, умови й «Details»; або «i» за заголовком — підказка на desktop, bottom sheet на mobile. У «🧩 Components» немає — розвиток банера зі старого макета «Реєстрація — Логін» (5567:6472), GGPROD-14123.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Mobile 328: опис переноситься, графіка лишається по центру. */
export const Narrow: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ width: 'calc(var(--size-40) * 8 + var(--size-8))' }}>
      <BonusBanner title={TITLE} description={DESCRIPTION} action={{ label: 'Details', opensDialog: true }} />
    </div>
  ),
};

/** Склад: лише заголовок, з умовами, з «Details», посилання, з «i», без патерну, інша графіка. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(
        [
          ['title', {}],
          ['description', { description: DESCRIPTION }],
          ['action', { description: DESCRIPTION, action: { label: 'Details' } }],
          ['link', { description: 'Bonus terms apply.', action: { label: 'Rules', href: '#rules' } }],
          ['info', { description: DESCRIPTION, info: INFO }],
          ['no pattern', { description: DESCRIPTION, action: { label: 'Details' }, pattern: false }],
          ['image: coin', { description: DESCRIPTION, action: { label: 'Details' }, image: ART.Coin }],
          ['image: leagues', { description: DESCRIPTION, action: { label: 'Details' }, image: ART.Leagues }],
        ] as const
      ).map(([label, props]) => (
        <MatrixRow key={label} label={label}>
          <div style={{ width: 'calc(var(--size-40) * 11)' }}>
            <BonusBanner title={TITLE} {...props} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
