import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { TimerSmall } from './Timer';

const in36h = () => Date.now() + (36 * 60 + 59) * 60 * 1000;

type Args = { color: 'white' | 'dark'; state: 'active' | 'disable'; showText: boolean; text: string; days: boolean; hours: boolean; minutes: boolean; seconds: boolean };

const meta = {
  title: 'Components/Timer/Timer small',
  component: TimerSmall as unknown as ComponentType<Args>,
  args: { color: 'white', state: 'active', showText: true, text: 'До кінця:', days: true, hours: true, minutes: true, seconds: true },
  argTypes: {
    color: { control: 'inline-radio', options: ['white', 'dark'], description: 'Figma: color — dark для картинок' },
    state: { control: 'inline-radio', options: ['active', 'disable'], description: 'Figma: state — disable показує нулі (у коді — коли endsAt минув)' },
    showText: { name: 'text', control: 'boolean', description: 'Figma: 👀 text — підпис перед часом' },
    text: { ...toggleArg('showText', 'Текст підпису'), name: 'text value' },
    days: { control: 'boolean', description: 'Figma: 👀 days' },
    hours: { control: 'boolean', description: 'Figma: 👀 hours' },
    minutes: { control: 'boolean', description: 'Figma: 👀 minutes' },
    seconds: { control: 'boolean', description: 'Figma: 👀 seconds' },
  },
  render: function Render({ color, state, showText, text, ...flags }) {
    const [end] = useState(in36h);
    const units = (['days', 'hours', 'minutes', 'seconds'] as const).filter((u) => flags[u]);
    return <TimerSmall endsAt={state === 'disable' ? 0 : end} color={color} text={showText ? text : undefined} units={units} />;
  },
  parameters: { docs: { description: { component: 'Figma: timer/timer-small (22983:7158). «До кінця: 01d 23h 59m 59s» на картці; role="timer".' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: color white / dark × state active / disable. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: function Render() {
    const [end] = useState(in36h);
    return (
      <Matrix>
        {(['white', 'dark'] as const).map((color) => (
          <MatrixRow key={color} label={`color=${color} · active / disable`}>
            <TimerSmall endsAt={end} color={color} text="До кінця:" />
            <TimerSmall endsAt={0} color={color} text="До кінця:" />
          </MatrixRow>
        ))}
      </Matrix>
    );
  },
};
