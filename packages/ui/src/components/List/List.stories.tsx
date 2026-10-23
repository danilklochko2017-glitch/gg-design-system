import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { IconTemplate, Matrix, MatrixRow, matrixParameters } from '../../storybook/helpers';
import { Badge } from '../Badge/Badge';
import { ListCell } from '../ListCell/ListCell';
import { ListCellSupport } from '../ListCell/ListCellSupport';
import { ListCellVertical } from '../ListCell/ListCellVertical';
import { List } from './List';

type Args = { type: 'common' | 'vertical' | 'support'; count: number };

function Demo({ type, count }: Args) {
  const rows = Array.from({ length: count }, (_, i) => i);
  if (type === 'vertical')
    return (
      <div style={{ width: 'calc(var(--size-40) * 2 + var(--size-2))' }}>
        <List aria-label="Види спорту">
          {rows.map((i) => (
            <ListCellVertical key={i} href="#" icon={<IconTemplate />} label="Text" selected={i === 0} />
          ))}
        </List>
      </div>
    );
  return (
    <div style={{ width: 'calc(var(--size-40) * 8 + var(--size-28))' }}>
      <List aria-label="Список">
        {rows.map((i) =>
          type === 'support' ? (
            <ListCellSupport key={i} href="#" icon={<IconTemplate />} title="Title" subtitle="Title" />
          ) : (
            <ListCell
              key={i}
              title="Title"
              icon={<IconTemplate />}
              indicator
              badge={<Badge variant="info">Label</Badge>}
              counter={999}
              label="Label"
              chevron
              onClick={() => {}}
            />
          ),
        )}
      </List>
    </div>
  );
}

const meta = {
  title: 'Components/List cell/List',
  component: List as unknown as ComponentType<Args>,
  args: { type: 'common', count: 3 },
  argTypes: {
    type: { control: 'inline-radio', options: ['common', 'vertical', 'support'], description: 'Figma: list/common, list/vertical, list/support — які рядки в slot' },
    count: { name: 'slot', control: { type: 'range', min: 1, max: 8 }, description: 'Figma: slot — кількість рядків' },
  },
  render: (args) => <Demo {...args} />,
  parameters: {
    docs: {
      description: {
        component:
          'Figma: list/common (15465:1147), list/vertical (16245:579), list/support (16428:5361). Рядки з просвітом 1px — роздільник дає фон списку. Скринрідер чує «список, N пунктів».',
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Figma: list/common, list/vertical і list/support. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <Matrix>
      <MatrixRow label="list/common">
        <Demo type="common" count={3} />
      </MatrixRow>
      <MatrixRow label="list/vertical">
        <Demo type="vertical" count={5} />
      </MatrixRow>
      <MatrixRow label="list/support">
        <Demo type="support" count={3} />
      </MatrixRow>
    </Matrix>
  ),
};
