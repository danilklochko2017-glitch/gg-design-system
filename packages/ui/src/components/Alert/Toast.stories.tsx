import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { fn } from 'storybook/test';
import { iconArg, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Button } from '../Button/Button';
import { Toast, type ToastProps } from './Alert';
import { alertVariants } from './variants';

const TITLE = 'Ставку прийнято';
const DESCRIPTION = 'Купон №48213 — у розділі «Мої ставки».';

type Args = Omit<ToastProps, 'description' | 'actionLabel'> & {
  showDescription: boolean;
  description: string;
  showActionButton: boolean;
  actionLabel: string;
};

const meta = {
  title: 'Components/Alert/Toast',
  component: Toast as unknown as ComponentType<Args>,
  args: {
    variant: 'success',
    icon: 'none',
    title: TITLE,
    showDescription: true,
    description: DESCRIPTION,
    showActionButton: true,
    actionLabel: 'Скасувати',
    duration: 0,
    onAction: fn(),
    onClose: fn(),
  },
  argTypes: {
    variant: { control: 'select', options: alertVariants, description: 'Figma: type у leading-icon-type' },
    icon: iconArg('Своя іконка замість типової; none — типова'),
    title: { control: 'text', description: 'Figma: title' },
    showDescription: { control: 'boolean', description: 'Figma: 👀 description' },
    description: toggleArg('showDescription', 'Figma: description'),
    showActionButton: { control: 'boolean', description: 'Figma: 👀 action-button' },
    actionLabel: toggleArg('showActionButton', 'Текст кнопки дії'),
    duration: { control: { type: 'number', step: 1000 }, description: 'Час показу, мс; 0 — не закривається сам (тут 0, щоб тост не зникав)' },
    closeLabel: { control: 'text', description: 'Назва кнопки закриття для скринрідера' },
    onAction: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },
  render: ({ showDescription, description, showActionButton, actionLabel, ...args }) => (
    <Toast {...args} description={showDescription ? description : undefined} actionLabel={showActionButton ? actionLabel : undefined} />
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: alert/toast (23135:13946). Закривається сам через duration, смужка внизу показує залишок часу; поки курсор або фокус на тості — таймер стоїть. Escape закриває.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Як у застосунку: кнопка показує тост, він зникає через 5 секунд. Наведіть курсор — таймер зупиниться. */
export const AutoDismiss: Story = {
  name: 'Auto dismiss',
  render: function Render({ showDescription, description, showActionButton, actionLabel, ...args }) {
    const [shown, setShown] = useState(0);
    return (
      <div style={{ display: 'grid', gap: 'var(--size-16)', justifyItems: 'start' }}>
        <Button onClick={() => setShown((n) => n + 1)}>Показати тост</Button>
        <div aria-live="polite">
          {shown > 0 && (
            <Toast
              key={shown}
              {...args}
              duration={5000}
              description={showDescription ? description : undefined}
              actionLabel={showActionButton ? actionLabel : undefined}
              onClose={() => setShown(0)}
            />
          )}
        </div>
      </div>
    );
  },
};

/** Усі типи з описом і кнопкою дії. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {alertVariants.map((variant) => (
        <MatrixRow key={variant} label={variant}>
          <Toast variant={variant} title={TITLE} description={DESCRIPTION} actionLabel="Дія" duration={0} onClose={() => {}} />
          <Toast variant={variant} title={TITLE} duration={0} onClose={() => {}} />
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
