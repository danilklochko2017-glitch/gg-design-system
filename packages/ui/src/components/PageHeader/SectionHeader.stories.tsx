import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import * as Icons from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { SectionHeader } from './PageHeader';

type Args = { title: string; showCounter: boolean; showDescription: boolean; description: string; showSlot: boolean };

const meta = {
  title: 'Components/Page header/Section header',
  component: SectionHeader as unknown as ComponentType<Args>,
  args: { title: 'Акції', showCounter: true, showDescription: true, description: 'Захистіть акаунт і кошти додатковим рівнем безпеки.', showSlot: true },
  argTypes: {
    title: { control: 'text', description: 'Figma: h2' },
    showCounter: { name: 'counter', control: 'boolean', description: 'Figma: 👀 counter' },
    showDescription: { name: 'description', control: 'boolean', description: 'Figma: 👀 description' },
    description: { ...toggleArg('showDescription', 'Текст опису'), name: 'description text' },
    showSlot: { name: 'slot', control: 'boolean', description: 'Figma: slot праворуч' },
  },
  render: ({ title, showCounter, showDescription, description, showSlot }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 11 + var(--size-2))' }}>
      <SectionHeader
        title={title}
        counter={showCounter ? 999 : undefined}
        description={showDescription ? description : undefined}
        action={showSlot ? <Icons.CalendarIcon width={24} height={24} aria-hidden /> : undefined}
      />
    </div>
  ),
  parameters: { docs: { description: { component: 'Figma: layout/header-area-sub-desktop (21723:1042). Заголовок підрозділу — h2 (рівень змінює `as`).' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий опис переноситься, слот праворуч лишається на місці. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { description: 'Увімкніть двоетапну перевірку: під час входу з нового пристрою ми надішлемо код у SMS або в застосунок-автентифікатор.' },
};

/** Figma: з лічильником, описом і слотом та без них. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="counter · description · slot">
        <div style={{ width: 'calc(var(--size-40) * 11 + var(--size-2))' }}>
          <SectionHeader title="Promotions" counter={999} description="Protect your account and funds with an extra layer of security." action={<Icons.CalendarIcon width={24} height={24} aria-hidden />} />
        </div>
      </MatrixRow>
      <MatrixRow label="лише заголовок">
        <div style={{ width: 'calc(var(--size-40) * 11 + var(--size-2))' }}>
          <SectionHeader title="Promotions" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
