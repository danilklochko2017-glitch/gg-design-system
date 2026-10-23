import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType, type ReactNode } from 'react';
import { iconArg, IconTemplate, Matrix, MatrixRow, matrixParameters, toggleArg } from '../../storybook/helpers';
import { Badge } from '../Badge/Badge';
import { Accordion, AccordionCell, AccordionGroup } from './Accordion';

const TEXT =
  'Щоб почати гру, увійдіть в акаунт, поповніть рахунок і виберіть слот. Перед стартом прочитайте правила, задайте ставку й натисніть кнопку обертання — зазвичай вона посередині екрана.';

type Args = {
  title: string;
  icon: ReactNode;
  showBadge: boolean;
  badge: string;
  showCounter: boolean;
  ghost: boolean;
  open: boolean;
};

const meta = {
  title: 'Components/Accordion/Accordion',
  component: Accordion as unknown as ComponentType<Args>,
  args: { title: 'Як почати гру?', icon: 'IconTemplate', showBadge: false, badge: 'Нове', showCounter: false, ghost: false, open: false },
  argTypes: {
    title: { name: 'label', control: 'text', description: 'Figma: label' },
    icon: iconArg('Figma: icon — 24px'),
    showBadge: { name: 'badge', control: 'boolean', description: 'Figma: badge' },
    badge: { ...toggleArg('showBadge', 'Текст бейджа'), name: 'badge text' },
    showCounter: { name: 'counter', control: 'boolean', description: 'Figma: counter' },
    ghost: { name: 'background ghost', control: 'boolean', description: 'Figma: background=ghost — без фону й бічних відступів' },
    open: { name: 'content', control: 'boolean', description: 'Figma: content=on — розгорнуто (клік по заголовку теж перемикає)' },
  },
  render: function Render({ title, icon, showBadge, badge, showCounter, ghost, open }) {
    const [isOpen, setOpen] = useState(open);
    const [prev, setPrev] = useState(open);
    // Controls змінюють стан, клік по заголовку — теж.
    if (prev !== open) {
      setPrev(open);
      setOpen(open);
    }
    return (
      <div style={{ maxWidth: 'calc(var(--size-40) * 12 + var(--size-12))' }}>
        <Accordion
          title={title}
          icon={icon}
          badge={showBadge ? <Badge variant="error">{badge}</Badge> : undefined}
          counter={showCounter ? 12 : undefined}
          ghost={ghost}
          open={isOpen}
          onOpenChange={setOpen}
        >
          {TEXT}
        </Accordion>
      </div>
    );
  },
  parameters: {
    docs: {
      description: {
        component:
          'Figma: accordion-box (16328:94847), група — accordion-widget (19434:5689), рядки дерева — list-cell/accordion (16358:259). Заголовок — кнопка з aria-expanded; вміст прихований, коли згорнуто.',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Довгий заголовок обрізається трикрапкою, стрілка лишається на місці. */
export const LongLabel: Story = {
  name: 'Long label',
  args: { title: 'Як вивести виграш на картку, якщо рахунок поповнювали через електронний гаманець?' },
};

/** Figma: accordion-widget — кілька блоків із просвітом 1px; усередині — дерево list-cell/accordion. */
export const Widget: Story = {
  parameters: matrixParameters,
  render: function Render() {
    const [league, setLeague] = useState('upl');
    return (
      <div style={{ width: 'calc(var(--size-40) * 11 + var(--size-8))' }}>
        <AccordionGroup>
          <Accordion title="Футбол" icon={<IconTemplate />} counter={128} defaultOpen>
            <div style={{ display: 'grid', gap: '1px', margin: 'calc(var(--size-12) * -1)' }}>
              <AccordionCell level={1} label="Україна" icon={<IconTemplate />} counter={12} expanded />
              {[
                ['upl', 'Прем’єр-ліга'],
                ['first', 'Перша ліга'],
              ].map(([id, name]) => (
                <AccordionCell key={id} level={2} label={name} counter={6} selected={league === id} onClick={() => setLeague(id!)} />
              ))}
            </div>
          </Accordion>
          <Accordion title="Теніс" icon={<IconTemplate />} counter={54}>
            {TEXT}
          </Accordion>
          <Accordion title="Кіберспорт" icon={<IconTemplate />} badge={<Badge variant="error">Live</Badge>} counter={9}>
            {TEXT}
          </Accordion>
        </AccordionGroup>
      </div>
    );
  },
};

/** Figma: content off / on × background default / ghost; list-cell/accordion — default, selected, disabled. Hover — наведенням. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      {[false, true].map((ghost) => (
        <MatrixRow key={String(ghost)} label={`background=${ghost ? 'ghost' : 'default'} · content off / on`}>
          {[false, true].map((open) => (
            <div key={String(open)} style={{ width: 'calc(var(--size-40) * 12 + var(--size-12))' }}>
              <Accordion title="Label" icon={<IconTemplate />} badge={<Badge variant="error" leadingIcon={<IconTemplate />}>Label</Badge>} counter={999} ghost={ghost} defaultOpen={open}>
                {TEXT}
              </Accordion>
            </div>
          ))}
        </MatrixRow>
      ))}
      <MatrixRow label="list-cell/accordion · state default / selected / disabled">
        <div style={{ display: 'grid', gap: 'var(--size-16)', width: 'calc(var(--size-40) * 9 + var(--size-24) + 1px)' }}>
          {(['default', 'selected', 'disabled'] as const).map((state) => (
            <AccordionCell
              key={state}
              level={2}
              label="Label"
              icon={<IconTemplate />}
              indicator
              badge={<Badge variant="error" leadingIcon={<IconTemplate />}>Label</Badge>}
              counter={999}
              selected={state === 'selected'}
              disabled={state === 'disabled'}
              expanded={false}
            />
          ))}
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
