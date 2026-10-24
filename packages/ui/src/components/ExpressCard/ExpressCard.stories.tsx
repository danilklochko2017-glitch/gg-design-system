import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { BetbuilderIconIcon, BettingESportFootballIcon } from '../../icons/icons.generated';
import { Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { tournamentLogos } from '../../storybook/mock/events';
import { CustomBadge } from '../Badge/CustomBadge';
import { ExpressCard, type ExpressCardType, type ExpressSelection } from './ExpressCard';

type Args = { type: ExpressCardType; title: string; showBadge: boolean; live: boolean; showIcon: boolean; count: number; boost: boolean; showLabel: boolean; onAdd: () => void };

const express: ExpressSelection[] = [
  { title: 'Chelsea (+2.5)', odds: '1.18', event: 'Chelsea vs Manchester City', date: 'Today 21:45' },
  { title: '1st Half - Liverpool FC', odds: '1.17', event: 'Liverpool FC vs Southampton FC', date: 'Tomorrow 22:00' },
  { title: 'Fulham FC', odds: '1.16', event: 'Fulham FC vs Cambridge United', date: 'Oct 9 21:45' },
  { title: 'Club Brugge', odds: '1.21', event: 'Club Brugge vs PSG', date: 'Oct 10 20:00' },
];

/** type=cross — вибори з різних турнірів, біля кожного логотип турніру. */
const LOGOS = [tournamentLogos.championsLeague, tournamentLogos.europaLeague];
const cross: ExpressSelection[] = express.map((s, i) => ({ ...s, logo: <img src={LOGOS[i % 2]} alt="" /> }));

const betbuilder: ExpressSelection[] = [
  { title: 'Chelsea', market: 'Win' },
  { title: 'Chelsea', market: '1st half - 1X2' },
  { title: 'Total', market: 'Over 2.5' },
];

const meta = {
  title: 'Molecules/Express card',
  component: ExpressCard as unknown as ComponentType<Args>,
  args: { type: 'mono', title: 'Football', showBadge: true, live: true, showIcon: true, count: 4, boost: false, showLabel: true, onAdd: fn() },
  argTypes: {
    type: {
      control: 'inline-radio',
      options: ['mono', 'cross', 'betbuilder'],
      description: 'Figma: type — mono: усі вибори з одного турніру; cross: з різних турнірів (логотип турніру біля вибору); betbuilder: ринки однієї події',
    },
    title: { name: 'card name', control: 'text', description: 'Figma: card name' },
    showBadge: { name: 'badge', control: 'boolean', description: 'Figma: badge' },
    live: { control: 'boolean', description: 'Figma: live — плашка LIVE' },
    showIcon: { name: 'title-icon', control: 'boolean', description: 'Figma: title-icon' },
    count: { name: 'selections', control: { type: 'range', min: 1, max: 4 }, description: 'Кількість виборів; понад 3 — «Show more»', if: { arg: 'type', neq: 'betbuilder' } },
    boost: { control: 'boolean', description: 'Буст коефіцієнта: старий закреслений, блискавка й новий (як на головній ggbet.ua)' },
    showLabel: { name: 'button text', control: 'boolean', description: '«Add to coupon -» на кнопці; без тексту — лише коефіцієнти, як на головній' },
    onAdd: { table: { disable: true } },
  },
  render: ({ type, title, showBadge, live, showIcon, count, boost, showLabel, onAdd }) => (
    <div style={{ width: 296 }}>
      <ExpressCard
        type={type}
        title={type === 'betbuilder' ? 'Chelsea vs Manchester City' : title}
        subtitle={type === 'betbuilder' ? '30/10/2026 17:00' : undefined}
        icon={showIcon ? type === 'betbuilder' ? <BetbuilderIconIcon /> : <BettingESportFootballIcon /> : undefined}
        badge={showBadge ? <CustomBadge variant="hot">Top</CustomBadge> : undefined}
        live={live && type !== 'betbuilder' ? 'Live' : undefined}
        selections={type === 'betbuilder' ? betbuilder : (type === 'cross' ? cross : express).slice(0, count)}
        oldTotal={boost ? '3.19' : undefined}
        total="3.51"
        trend="up"
        addLabel={showLabel ? 'Add to coupon' : null}
        addAriaLabel="Add to coupon, odds 3.51"
        onAdd={onAdd}
      />
    </div>
  ),
  parameters: {
    docs: {
      description: {
        component:
          'Figma: «🧩 Components» → 🎴 Cards → Express → card-2 (13305:7608). Готовий експрес чи бетбілдер: вибори з коефіцієнтами, «Show more / Hide» понад видимі, одна кнопка «Add to coupon» із загальним коефіцієнтом і стрілкою зміни.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: type mono · cross · betbuilder; буст без тексту на кнопці — як на головній. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="type mono · cross · betbuilder">
        <div style={{ width: 296 }}>
          <ExpressCard type="mono" title="Football" icon={<BettingESportFootballIcon />} live="Live" selections={express.slice(0, 3)} total="3.51" trend="up" addLabel="Add to coupon" />
        </div>
        <div style={{ width: 296 }}>
          <ExpressCard type="cross" title="Football" icon={<BettingESportFootballIcon />} live="Live" selections={cross.slice(0, 3)} total="3.51" trend="up" addLabel="Add to coupon" />
        </div>
        <div style={{ width: 296 }}>
          <ExpressCard type="betbuilder" title="Chelsea vs Manchester City" subtitle="30/10/2026 17:00" icon={<BetbuilderIconIcon />} selections={betbuilder} total="3.51" trend="up" addLabel="Add to coupon" />
        </div>
      </MatrixRow>
      <MatrixRow label="boost · без тексту на кнопці (головна)">
        <div style={{ width: 264 }}>
          <ExpressCard type="cross" title="Football" icon={<BettingESportFootballIcon />} selections={cross.slice(0, 3)} oldTotal="4.22" total="4.64" addLabel={null} addAriaLabel="Add to coupon, odds 4.64" />
        </div>
        <div style={{ width: 264 }}>
          <ExpressCard type="betbuilder" title="PSG vs Club Brugge" subtitle="Tomorrow 01:00" icon={<BetbuilderIconIcon />} selections={betbuilder} oldTotal="2.59" total="2.84" addLabel={null} addAriaLabel="Add to coupon, odds 2.84" />
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
