import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { iconArg, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { GlobalAlert, type GlobalAlertProps } from './Alert';
import { alertVariants } from './variants';

const TITLE = 'Виведення коштів тимчасово недоступне';

type Args = Omit<GlobalAlertProps, 'actionLabel' | 'onClose'> & {
  showActionButton: boolean;
  actionLabel: string;
  showCloseButton: boolean;
  onClose: () => void;
};

const meta = {
  title: 'Molecules/Alert/Inline global',
  component: GlobalAlert as unknown as ComponentType<Args>,
  args: { device: 'desktop', variant: 'info', icon: 'none', title: TITLE, showActionButton: true, actionLabel: 'Детальніше', showCloseButton: true, onAction: fn(), onClose: fn() },
  argTypes: {
    device: { control: 'inline-radio', options: ['mobile', 'desktop'], description: 'Figma: device' },
    variant: { control: 'select', options: alertVariants, description: 'Figma: type' },
    icon: iconArg('Своя іконка замість типової (для brand і neutral у Figma — icon-template); none — типова'),
    title: { name: 'title', control: 'text', description: 'Figma: title' },
    showActionButton: { control: 'boolean', description: 'Figma: 👀 action-button (у коді — коли передано actionLabel)' },
    actionLabel: toggleArg('showActionButton', 'Figma: текст кнопки (desktop) чи link (mobile)'),
    showCloseButton: { control: 'boolean', description: 'Figma: 👀 close-button (у коді — коли передано onClose)' },
    onAction: { table: { disable: true } },
    onClose: { table: { disable: true } },
    closeLabel: { table: { disable: true } },
  },
  render: ({ showActionButton, actionLabel, showCloseButton, onClose, ...args }) => (
    <GlobalAlert {...args} actionLabel={showActionButton ? actionLabel : undefined} onClose={showCloseButton ? onClose : undefined} />
  ),
  parameters: { docs: { description: { component: 'Figma: alert/global-inline (24573:51145). Смуга на всю ширину сторінки з однією дією; помилки й попередження скринрідер зачитує одразу (role="alert").' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Cookies: довгий текст із посиланням переноситься, дія лишається праворуч. */
export const Cookies: Story = {
  args: {
    title: (
      <>
        Файли cookie допомагають нам надавати послуги. Користуючись ними, ви погоджуєтесь на використання cookie. <a href="#cookies">Дізнатись більше</a>
      </>
    ),
    actionLabel: 'OK',
    showCloseButton: false,
  },
  argTypes: { title: { control: false } },
};

/** Усі типи × mobile / desktop. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {alertVariants.map((variant) => (
        <MatrixRow key={variant} label={variant}>
          <div style={{ display: 'grid', gap: 'var(--size-8)', width: 'calc(var(--size-40) * 14)' }}>
            <GlobalAlert device="mobile" variant={variant} title={TITLE} actionLabel="Детальніше" onClose={() => {}} />
            <GlobalAlert device="desktop" variant={variant} title={TITLE} actionLabel="Детальніше" onClose={() => {}} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
