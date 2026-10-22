import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { iconArg, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { InlineAlert, type InlineAlertProps } from './Alert';
import { alertVariants } from './variants';

const TITLE = 'Верифікацію не завершено';
const DESCRIPTION = 'Підтвердіть особу, щоб виводити кошти без обмежень.';

type Args = Omit<InlineAlertProps, 'description' | 'onClose'> & {
  showDescription: boolean;
  description: string;
  showCloseButton: boolean;
  onClose: () => void;
};

const meta = {
  title: 'Components/Alert/Inline',
  component: InlineAlert as unknown as ComponentType<Args>,
  args: { variant: 'info', icon: 'none', title: TITLE, showDescription: true, description: DESCRIPTION, showCloseButton: true, onClose: fn() },
  argTypes: {
    variant: { control: 'select', options: alertVariants, description: 'Figma: type у leading-icon-type' },
    icon: iconArg('Своя іконка замість типової (для brand і neutral у Figma — icon-template); none — типова'),
    title: { name: 'title', control: 'text', description: 'Figma: title' },
    showDescription: { control: 'boolean', description: 'З описом — layout=detailed, без — simple' },
    description: toggleArg('showDescription', 'Figma: description'),
    showCloseButton: { control: 'boolean', description: 'Figma: 👀 close-button (у коді — коли передано onClose)' },
    onClose: { table: { disable: true } },
    closeLabel: { control: 'text', description: 'Назва кнопки закриття для скринрідера' },
  },
  render: ({ showDescription, description, showCloseButton, onClose, ...args }) => (
    <InlineAlert {...args} description={showDescription ? <>{description} <a href="#verify">Пройти верифікацію</a></> : undefined} onClose={showCloseButton ? onClose : undefined} />
  ),
  parameters: { docs: { description: { component: 'Figma: alert/inline (23148:1037). Повідомлення в потоці сторінки; помилки й попередження скринрідер зачитує одразу (role="alert").' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий заголовок переноситься, кнопка закриття лишається на місці. */
export const LongText: Story = {
  name: 'Long text',
  args: { title: 'Через технічні роботи виведення коштів на картки тимчасово недоступне. Спробуйте пізніше або оберіть інший спосіб.', showDescription: false },
};

/** Усі типи × layout simple / detailed. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {alertVariants.map((variant) => (
        <MatrixRow key={variant} label={variant}>
          <div style={{ display: 'grid', gap: 'var(--size-8)', width: 'calc(var(--size-40) * 10)' }}>
            <InlineAlert variant={variant} title={TITLE} onClose={() => {}} />
            <InlineAlert variant={variant} title={TITLE} description={<>{DESCRIPTION} <a href="#verify">Link</a></>} onClose={() => {}} />
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
