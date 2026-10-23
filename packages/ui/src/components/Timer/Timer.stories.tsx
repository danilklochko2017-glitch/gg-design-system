import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { DateRange, TimerBig, TimerSmall } from './Timer';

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
          'Figma: timer/timer-big (21044:1162), timer/timer-small (22983:7158), timer/date-range (21046:1945). Зворотний відлік до endsAt щосекунди; role="timer" — скринрідер читає значення на запит. Хук useCountdown — для власних таймерів.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Малий таймер і період акції — частини тієї ж групи timer у Figma. */
export const SmallAndDateRange: Story = {
  name: 'Small and date range',
  parameters: matrixParameters,
  render: function Render() {
    const [end] = useState(in36h);
    return (
      <div style={{ display: 'grid', gap: 'var(--size-16)', justifyItems: 'start' }}>
        <TimerSmall endsAt={end} text="До кінця:" />
        <TimerSmall endsAt={end} text="До кінця:" color="dark" />
        <DateRange>20.05 – 05.08</DateRange>
        <DateRange full live>
          Період акції: 29.06.2026 – 06.07.2026
        </DateRange>
      </div>
    );
  },
};

/** Figma: timer-big color × state; timer-small white / dark × active / disable; date-range preview / full. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: function Render() {
    const [end] = useState(in36h);
    return (
      <Matrix>
        {(['gray', 'brand'] as const).map((color) => (
          <MatrixRow key={color} label={`timer-big · color=${color} · active / expired`}>
            <TimerBig endsAt={end} color={color} title="Timer title" />
            <TimerBig endsAt={0} color={color} title="Timer title" />
          </MatrixRow>
        ))}
        {(['white', 'dark'] as const).map((color) => (
          <MatrixRow key={color} label={`timer-small · color=${color} · active / disable`}>
            <TimerSmall endsAt={end} color={color} text="До кінця:" />
            <TimerSmall endsAt={0} color={color} text="До кінця:" />
          </MatrixRow>
        ))}
        <MatrixRow label="date-range · preview / full">
          <DateRange>20.05 - 05.08</DateRange>
          <DateRange full live>
            Promotion periods: 29.06.2026 - 06.07.2026
          </DateRange>
        </MatrixRow>
      </Matrix>
    );
  },
};
