import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { matrixParameters } from '../../storybook/helpers';
import { Pagination } from './Pagination';

const PAGE = 10;
const TOTAL = 34;

const meta = {
  title: 'Molecules/Pagination',
  parameters: {
    docs: { description: { component: 'Figma: «Депозит / Каса / S2P» → pagination-wrapper (9194:5127). Стрілки — Button tertiary md (у макеті 24px, приведено до бібліотеки).' } },
  },
  render: function Render() {
    const [page, setPage] = useState(0);
    const from = page * PAGE + 1;
    const to = Math.min(TOTAL, from + PAGE - 1);
    return (
      <Pagination
        label={`${from}–${to} of ${TOTAL}`}
        hasPrev={page > 0}
        hasNext={to < TOTAL}
        onPrev={() => setPage(page - 1)}
        onNext={() => setPage(page + 1)}
        prevLabel="Previous page"
        nextLabel="Next page"
      />
    );
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Перша, середня й остання сторінки. */
export const AllStates: Story = {
  name: 'Matrix',
  parameters: matrixParameters,
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--size-16)', maxWidth: 400 }}>
      <Pagination label="1–10" hasPrev={false} />
      <Pagination label="11–20" />
      <Pagination label="31–34" hasNext={false} />
    </div>
  ),
};
