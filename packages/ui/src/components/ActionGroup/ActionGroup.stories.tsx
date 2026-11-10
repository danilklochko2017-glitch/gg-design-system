import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { ActionGroup, type ActionGroupAlign, type ActionGroupProps } from './ActionGroup';

type MainButton = 'primary' | 'secondary';

type Args = {
  mainButton: MainButton;
  align: ActionGroupAlign;
  onlyMainButton: boolean;
  showTertiaryButton: boolean;
  divider: boolean;
  onClick: () => void;
};

/** Figma → пропси: main-button=primary — primary + secondary (+ tertiary окремо); main-button=secondary — secondary + tertiary. */
const actionsOf = ({ mainButton, onlyMainButton, showTertiaryButton, onClick }: Pick<Args, 'mainButton' | 'onlyMainButton' | 'showTertiaryButton' | 'onClick'>): ActionGroupProps =>
  mainButton === 'primary'
    ? {
        primary: { label: 'Підтвердити', onClick },
        secondary: onlyMainButton ? undefined : { label: 'Скасувати', onClick },
        tertiary: !onlyMainButton && showTertiaryButton ? { label: 'Пізніше', onClick } : undefined,
      }
    : {
        secondary: { label: 'Зрозуміло', onClick },
        tertiary: onlyMainButton ? undefined : { label: 'Пізніше', onClick },
      };

const meta = {
  title: 'Molecules/Action group',
  component: ActionGroup as unknown as ComponentType<Args>,
  args: { mainButton: 'primary', align: 'auto', onlyMainButton: false, showTertiaryButton: true, divider: true, onClick: fn() },
  argTypes: {
    mainButton: { control: 'inline-radio', options: ['primary', 'secondary'], description: 'Figma: main-button — головна кнопка primary (з secondary поруч) або secondary (з tertiary поруч)' },
    align: {
      control: 'inline-radio',
      options: ['auto', 'vertical-centred', 'horizontal-centred', 'horizontal-trailed'],
      description: 'Figma: align. auto — за шириною групи: до 640px vertical, 640–767 horizontal-centred, від 768 horizontal-trailed',
    },
    onlyMainButton: { control: 'boolean', description: 'Figma: only-main-button — лише головна кнопка' },
    showTertiaryButton: { control: 'boolean', name: '👀 tertiary-button', description: 'Окрема tertiary ліворуч (horizontal-trailed, main-button=primary)', if: { arg: 'mainButton', eq: 'primary' } },
    divider: { control: 'boolean', description: 'Figma: 👀 divider' },
    onClick: { table: { disable: true } },
  },
  render: ({ align, divider, ...args }) => <ActionGroup align={align} divider={divider} {...actionsOf(args)} />,
  parameters: {
    docs: {
      description: {
        component:
          'Figma: action-group (26644:43020). align задає розкладку явно; auto (типово) обирає її за шириною самої групи. Без primary головною стає secondary, а tertiary — другою кнопкою поруч.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** align=auto: та сама група у вузькому, середньому й широкому контейнері. */
export const Auto: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Matrix>
      {(
        [
        ['до 640px → vertical-centred', 'calc(var(--size-40) * 9)'],
        ['640–767 → horizontal-centred', 'calc(var(--size-40) * 17.5)'],
        ['від 768 → horizontal-trailed', 'calc(var(--size-40) * 22.5)'],
        ] as const
      ).map(([label, width]) => (
        <MatrixRow key={label} label={label}>
          <div style={{ width, maxWidth: '100%', background: 'var(--bg-surface-sunken-2)' }}>
            <ActionGroup primary={{ label: 'Підтвердити' }} secondary={{ label: 'Скасувати' }} tertiary={{ label: 'Пізніше' }} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};

/** Дія з грошима (депозит, виведення) — `finance` у дії: зелена кнопка на тому ж місці. */
export const Finance: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Matrix>
      <MatrixRow label="primary finance">
        <ActionGroup primary={{ label: 'Поповнити', finance: true }} />
      </MatrixRow>
      <MatrixRow label="primary finance + secondary">
        <ActionGroup primary={{ label: 'Поповнити', finance: true }} secondary={{ label: 'Пізніше' }} />
      </MatrixRow>
    </Matrix>
  ),
};

/** Figma: main-button × align × only-main-button (ширина 836px, як у Figma); окрема tertiary — лише в horizontal-trailed. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {(['primary', 'secondary'] as const).flatMap((mainButton) =>
        (['vertical-centred', 'horizontal-centred', 'horizontal-trailed'] as const).flatMap((align) =>
          [false, true].map((onlyMainButton) => (
            <MatrixRow key={`${mainButton}-${align}-${onlyMainButton}`} label={`main-button=${mainButton} · ${align}${onlyMainButton ? ' · only-main-button' : ''}`}>
              <div style={{ width: 'calc(var(--size-40) * 21 - var(--size-4))', maxWidth: '100%', background: 'var(--bg-surface-sunken-2)' }}>
                <ActionGroup align={align} {...actionsOf({ mainButton, onlyMainButton, showTertiaryButton: align === 'horizontal-trailed', onClick: () => {} })} />
              </div>
            </MatrixRow>
          )),
        ),
      )}
    </Matrix>
  ),
};
