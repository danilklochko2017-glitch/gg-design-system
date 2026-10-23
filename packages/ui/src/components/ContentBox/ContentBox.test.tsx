import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ContentBox } from './ContentBox';

describe('ContentBox', () => {
  it('секція названа заголовком, «Усі» викликає onShowAll', () => {
    const onShowAll = vi.fn();
    render(
      <ContentBox title="Популярні ігри" onShowAll={onShowAll}>
        <a href="#1">Гра 1</a>
      </ContentBox>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('region', { name: 'Популярні ігри' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Популярні ігри' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Усі' }));
    expect(onShowAll).toHaveBeenCalledOnce();
  });

  it('без переповнення пагінації немає', () => {
    render(
      <ContentBox title="Ігри">
        <a href="#1">Гра 1</a>
      </ContentBox>,
      { wrapper: DSProvider },
    );
    expect(screen.queryByRole('button', { name: 'Наступні' })).toBeNull();
  });
});
