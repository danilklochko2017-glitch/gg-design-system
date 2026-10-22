import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { iconArg, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Callout, CalloutMini, type CalloutProps } from './Alert';
import { alertVariants } from './variants';

const TITLE = 'Бонус діє 7 днів';
const DESCRIPTION = 'Відіграйте його ставками з коефіцієнтом від 1.5.';

type Args = Omit<CalloutProps, 'description'> & { showDescription: boolean; description: string };

const meta = {
  title: 'Components/Alert/Callout',
  component: Callout as unknown as ComponentType<Args>,
  args: { variant: 'info', icon: 'none', title: TITLE, showDescription: true, description: DESCRIPTION },
  argTypes: {
    variant: { control: 'select', options: alertVariants, description: 'Figma: type у leading-icon-type' },
    icon: iconArg('Своя іконка замість типової; none — типова'),
    title: { control: 'text', description: 'Figma: title' },
    showDescription: { control: 'boolean', description: 'З описом — layout=detailed, без — simple' },
    description: toggleArg('showDescription', 'Figma: description'),
  },
  render: ({ showDescription, description, ...args }) => (
    <Callout {...args} description={showDescription ? <>{description} <a href="#rules">Правила</a></> : undefined} />
  ),
  parameters: { docs: { description: { component: 'Figma: alert/callout (23202:2273) — постійна підказка без закриття; alert/callout-mini (23135:14170) — однорядкова.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: alert/callout-mini — один рядок у колір типу. */
export const Mini: Story = {
  name: 'Mini',
  render: ({ variant, icon, title }) => (
    <CalloutMini variant={variant} icon={icon}>
      {title}
    </CalloutMini>
  ),
  argTypes: { showDescription: { table: { disable: true } }, description: { table: { disable: true } } },
};

/** Усі типи: callout simple / detailed і callout-mini. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {alertVariants.map((variant) => (
        <MatrixRow key={variant} label={variant}>
          <div style={{ display: 'grid', gap: 'var(--size-8)', width: 'calc(var(--size-40) * 10)' }}>
            <Callout variant={variant} title={TITLE} />
            <Callout variant={variant} title={TITLE} description={<>{DESCRIPTION} <a href="#rules">Link</a></>} />
            <CalloutMini variant={variant}>{TITLE}</CalloutMini>
          </div>
        </MatrixRow>
      ))}
    </Matrix>
  ),
};
