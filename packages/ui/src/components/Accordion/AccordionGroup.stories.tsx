import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState, type ComponentType } from 'react';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Badge } from '../Badge/Badge';
import { Accordion, AccordionCell, AccordionGroup } from './Accordion';

const TEXT = 'Щоб почати гру, увійдіть в акаунт, поповніть рахунок і виберіть слот.';

type Args = { count: number };

const meta = {
  title: 'Components/Accordion/Accordion widget',
  component: AccordionGroup as unknown as ComponentType<Args>,
  args: { count: 3 },
  argTypes: {
    count: { name: 'slot', control: { type: 'range', min: 1, max: 6 }, description: 'Figma: slot — кількість блоків' },
  },
  render: ({ count }) => (
    <div style={{ maxWidth: 'calc(var(--size-40) * 11 + var(--size-8))' }}>
      <AccordionGroup>
        {Array.from({ length: count }, (_, i) => (
          <Accordion key={i} title={`Питання ${i + 1}`} icon={<IconTemplate />} counter={999}>
            {TEXT}
          </Accordion>
        ))}
      </AccordionGroup>
    </div>
  ),
  parameters: { docs: { description: { component: 'Figma: accordion-widget (19434:5689). Блоки Accordion з просвітом 1px і спільним заокругленням 2px.' } } },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Приклад: дерево видів спорту з рядками Accordion cell усередині. */
export const SportsTree: Story = {
  name: 'Sports tree',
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

/** Figma: три згорнуті блоки. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="slot × 3">
        <div style={{ width: 'calc(var(--size-40) * 11 + var(--size-8))' }}>
          <AccordionGroup>
            {[0, 1, 2].map((i) => (
              <Accordion key={i} title="Label" icon={<IconTemplate />} badge={<Badge variant="error" leadingIcon={<IconTemplate />}>Label</Badge>} counter={999}>
                {TEXT}
              </Accordion>
            ))}
          </AccordionGroup>
        </div>
      </MatrixRow>
    </Matrix>
  ),
};
