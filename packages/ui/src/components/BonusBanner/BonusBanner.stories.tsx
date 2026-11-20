import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { assets } from '../../assets/assets.generated';
import { illustrationArg, illustrationSrc, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import type { ButtonSize, ButtonVariant } from '../Button/Button';
import { BonusBanner } from './BonusBanner';

const BUTTON_VARIANTS: ButtonVariant[] = ['primary', 'secondary', 'tertiary', 'outline', 'outline-orange', 'finance', 'freebet'];
const BUTTON_SIZES: ButtonSize[] = ['md', 'lg', 'xl'];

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

/** Умови бонусу по порядку: перші done — виконані. */
const STEPS = [
  ['Phone', 'Phone confirmed'],
  ['Email', 'Email confirmed'],
  ['Deposit', 'Deposit made'],
] as const;
const stepsDone = (done: number) => STEPS.map(([todo, doneLabel], i) => ({ label: i < done ? doneLabel : todo, done: i < done }));

/** Графіка бібліотеки для банера: ассети бонусів і геймифікації; далі в списку — ілюстрації img/system-message. */
const ART: Record<string, string> = {
  'Gift 3D': assets['bonus/gift-3d'],
  'Gift (badge)': assets['badge/gift-graphic'],
  Coin: assets['gamification/coin'],
  Points: assets['gamification/points'],
  Leagues: assets['gamification/leagues'],
};
const artSrc = (name: string) => ART[name] ?? illustrationSrc(name);

type Args = { image: string; title: string; showDescription: boolean; description: string; showAction: boolean; actionLabel: string; showInfo: boolean; showButton: boolean; buttonLabel: string; buttonVariant: ButtonVariant; buttonSize: ButtonSize; showSteps: boolean; done: number; pattern: boolean };

const meta = {
  title: 'Molecules/Bonus banner',
  component: BonusBanner as unknown as ComponentType<Args>,
  args: { image: 'Gift 3D', title: TITLE, showDescription: true, description: DESCRIPTION, showAction: true, actionLabel: 'Details', showInfo: false, showButton: true, buttonLabel: 'Підтвердити', buttonVariant: 'primary', buttonSize: 'lg', showSteps: false, done: 1, pattern: true },
  argTypes: {
    image: { ...illustrationArg('Графіка ліворуч, 48×48: ассети бонусів і геймифікації', Object.keys(ART)) },
    title: { control: 'text', description: 'Заголовок із сумою' },
    showDescription: { name: 'description', control: 'boolean', description: 'Умови бонусу' },
    description: toggleArg('showDescription', 'Текст умов'),
    showAction: { name: 'action', control: 'boolean', description: 'Текстова дія в кінці опису: «Details» → модалка з деталями' },
    actionLabel: toggleArg('showAction', 'Текст дії'),
    showButton: { name: 'button', control: 'boolean', description: 'Кнопка банера (outline-orange md): праворуч від тексту, у вузькому банері — під ним' },
    buttonLabel: toggleArg('showButton', 'Текст кнопки'),
    buttonVariant: { control: 'select', options: BUTTON_VARIANTS, description: 'Вид кнопки — будь-яка бібліотечна (Button). Типово primary', if: { arg: 'showButton' } },
    buttonSize: { control: 'inline-radio', options: BUTTON_SIZES, description: 'Розмір кнопки: md-32 / lg-40 / xl-48. Типово lg', if: { arg: 'showButton' } },
    showInfo: { name: 'info', control: 'boolean', description: '«i» за заголовком: деталі в підказці на desktop, bottom sheet на mobile' },
    showSteps: { name: 'steps', control: 'boolean', description: 'Умови бонусу бейджами під описом: виконані — success з галочкою, решта — neutral' },
    done: { control: { type: 'range', min: 0, max: 3, step: 1 }, description: 'Скільки умов виконано', if: { arg: 'showSteps' } },
    pattern: { control: 'boolean', description: 'Крапковий патерн у правому верхньому куті' },
  },
  render: ({ image, title, showDescription, description, showAction, actionLabel, showInfo, showButton, buttonLabel, buttonVariant, buttonSize, showSteps, done, pattern }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 15)' }}>
      <BonusBanner
        image={artSrc(image)}
        title={title}
        description={showDescription ? description : undefined}
        action={showAction ? { label: actionLabel, opensDialog: true, onClick: () => {} } : undefined}
        info={showInfo ? INFO : undefined}
        button={showButton ? { label: buttonLabel, variant: buttonVariant, size: buttonSize, opensDialog: true, onClick: () => {} } : undefined}
        steps={showSteps ? stepsDone(done) : undefined}
        stepsLabel="Bonus conditions"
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

/** Умови бейджами: виконані — success з галочкою, решта — neutral; кнопка — наступна умова. */
export const WithSteps: Story = {
  name: 'With steps',
  args: { showSteps: true, done: 1, showAction: false, showInfo: true, description: 'Confirm your contacts and make a deposit to claim it.', buttonLabel: 'Confirm email' },
};

/** Прогрес до мети: смуга під описом і значення праворуч — накопичене до наступного рівня VIP. */
export const WithProgress: Story = {
  name: 'With progress',
  render: () => (
    <BonusBanner
      title="28 000 UAH to Gold level"
      description="Gold unlocks 15.5% cashback and a 2 000 000 UAH withdrawal limit."
      progress={{ value: 22000, max: 50000, label: '72 000 / 100 000 UAH', 'aria-label': 'Progress to Gold' }}
      button={{ label: 'See Gold benefits', variant: 'secondary' }}
    />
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
          ['button', { description: DESCRIPTION, info: INFO, button: { label: 'Підтвердити' } }],
          ['steps', { description: 'Confirm your contacts and make a deposit to claim it.', info: INFO, button: { label: 'Confirm email' }, steps: stepsDone(1), stepsLabel: 'Bonus conditions' }],
          ['progress', { description: DESCRIPTION, progress: { value: 22000, max: 50000, label: '72 000 / 100 000 UAH', 'aria-label': 'Progress' } }],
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
