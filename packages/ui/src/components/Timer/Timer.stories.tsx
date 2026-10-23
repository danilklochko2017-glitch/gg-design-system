import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { TimerBig } from './Timer';

const HOUR = 3600 * 1000;
const in36h = () => Date.now() + 36 * HOUR + 59 * 60 * 1000;

type Args = {
  color: 'gray' | 'brand';
  state: 'active' | 'expired';
  showTitle: boolean;
  title: string;
  days: boolean;
  hours: boolean;
  minutes: boolean;
  seconds: boolean;
  subtitles: boolean;
};

const meta = {
  title: 'Components/Timer/Timer big',
  component: TimerBig as unknown as ComponentType<Args>,
  args: { color: 'gray', state: 'active', showTitle: true, title: 'До кінця турніру', days: true, hours: true, minutes: true, seconds: true, subtitles: true },
  argTypes: {
    color: { control: 'inline-radio', options: ['gray', 'brand'], description: 'Figma: color' },
    state: { control: 'inline-radio', options: ['active', 'expired'], description: 'Figma: state — expired показує нулі (у коді — коли endsAt минув)' },
    showTitle: { name: 'title', control: 'boolean', description: 'Figma: 👀 title' },
    title: { ...toggleArg('showTitle', 'Текст підпису'), name: 'title text' },
    days: { control: 'boolean', description: 'Figma: 👀 days' },
    hours: { control: 'boolean', description: 'Figma: 👀 hours' },
    minutes: { control: 'boolean', description: 'Figma: 👀 minutes' },
    seconds: { control: 'boolean', description: 'Figma: 👀 seconds' },
    subtitles: { control: 'boolean', description: 'Figma: 👀 subtitles — підписи під комірками' },
  },
  render: function Render({ color, state, showTitle, title, subtitles, ...flags }) {
    const [end] = useState(in36h);
    const units = (['days', 'hours', 'minutes', 'seconds'] as const).filter((u) => flags[u]);
    return <TimerBig endsAt={state === 'expired' ? 0 : end} color={color} title={showTitle ? title : undefined} units={units} subtitles={subtitles} />;
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: timer/timer-big (21044:1162). Зворотний відлік до endsAt щосекунди; role="timer" — скринрідер читає значення на запит. Хук useCountdown — для власних таймерів.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: color gray / brand × state active / expired. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: function Render() {
    const [end] = useState(in36h);
    return (
      <Matrix>
        {(['gray', 'brand'] as const).map((color) => (
          <MatrixRow key={color} label={`color=${color} · active / expired`}>
            <TimerBig endsAt={end} color={color} title="Timer title" />
            <TimerBig endsAt={0} color={color} title="Timer title" />
          </MatrixRow>
        ))}
      </Matrix>
    );
  },
};
