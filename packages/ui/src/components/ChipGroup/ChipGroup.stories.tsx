import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Chip, SplitChip } from '../Chip/Chip';
import { ChipGroup } from './ChipGroup';

const SPORTS = ['Футбол', 'Теніс', 'Баскетбол', 'Хокей', 'Волейбол', 'Кіберспорт', 'Бокс', 'Формула 1', 'Гандбол', 'Крикет'];

type Type = 'short' | 'scroll' | 'fill';
type Platform = 'mobile' | 'desktop';

type Args = {
  platform: Platform;
  type: Type;
  showMore: boolean;
  onMore: () => void;
};

/** Figma: ширина компонента — mobile 280px, desktop 768px. */
const width = (platform: Platform) => (platform === 'mobile' ? 'calc(var(--size-40) * 7)' : 'calc(var(--size-40) * 19 + var(--size-8))');

/** Скільки чипів, щоб отримати потрібний type з Figma. */
const count = (type: Type, platform: Platform) => (type === 'scroll' ? SPORTS.length : type === 'fill' ? 3 : platform === 'mobile' ? 3 : 6);

function Demo({ platform, type, showMore, onMore }: Args) {
  const [picked, setPicked] = useState(['Футбол']);
  const toggle = (name: string) => setPicked((p) => (p.includes(name) ? p.filter((n) => n !== name) : [...p, name]));
  return (
    <div style={{ width: width(platform) }}>
      <ChipGroup aria-label="Види спорту" fill={type === 'fill'} onMore={showMore ? onMore : undefined}>
        {SPORTS.slice(0, count(type, platform)).map((name) => (
          <Chip key={name} label={name} selected={picked.includes(name)} onClick={() => toggle(name)} />
        ))}
      </ChipGroup>
    </div>
  );
}

const meta = {
  title: 'Components/Chip/Chip group',
  component: ChipGroup as unknown as ComponentType<Args>,
  args: { platform: 'mobile', type: 'scroll', showMore: true, onMore: fn() },
  argTypes: {
    platform: { control: 'inline-radio', options: ['mobile', 'desktop'], description: 'Figma: chipgroup/mobile (280px) або chipgroup/desktop (768px)' },
    type: {
      control: 'inline-radio',
      options: ['short', 'scroll', 'fill'],
      description:
        'Figma: type. short — усе вміщається; scroll — scroll-left / right / both визначаються самі за прокруткою; fill — чипи ділять ширину (у коді fill)',
    },
    showMore: { name: 'button-more', control: 'boolean', description: 'Figma: 👀 button-more — кнопка «усі фільтри» (у коді — коли передано onMore). Для fill немає' },
    onMore: { table: { disable: true } },
  },
  render: (args) => <Demo {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Figma: chipgroup/desktop (15151:16498), chipgroup/mobile (15151:16566). Ряд прокручується пальцем, колесом і клавіатурою (Tab); затухання 16px — з того боку, де ще є чипи. Коли ряд прокручується, кнопку «ще» відділяє лінія.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Фільтри з різних чипів: live з ефектом, split chip з датою і види спорту. */
export const Mixed: Story = {
  parameters: matrixParameters,
  render: () => (
    <div style={{ width: width('desktop') }}>
      <ChipGroup aria-label="Фільтри" onMore={() => {}}>
        <Chip label="Live" effect="live" counter={128} />
        <SplitChip label="Сьогодні" />
        {SPORTS.map((name) => (
          <Chip key={name} label={name} />
        ))}
      </ChipGroup>
    </div>
  ),
};

/** Figma: усі type для mobile і desktop. scroll-right і scroll-both — прокрутіть ряд. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['mobile', 'desktop'] as const).map((platform) =>
        (['short', 'scroll', 'fill'] as const)
          .filter((type) => platform === 'mobile' || type !== 'fill')
          .map((type) => (
            <MatrixRow key={`${platform}-${type}`} label={`chipgroup/${platform} · type=${type}`}>
              <Demo platform={platform} type={type} showMore onMore={() => {}} />
            </MatrixRow>
          )),
      )}
    </Matrix>
  ),
};
