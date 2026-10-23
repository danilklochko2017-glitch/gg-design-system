import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ScrollArea } from './ScrollArea';

describe('ScrollArea', () => {
  it('без переповнення — без стрілок', () => {
    render(
      <ScrollArea arrows>
        <span>Вміст</span>
      </ScrollArea>,
      { wrapper: DSProvider },
    );
    expect(screen.getByText('Вміст')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
