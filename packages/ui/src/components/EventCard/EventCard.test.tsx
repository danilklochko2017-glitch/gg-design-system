import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { EventCard } from './EventCard';

const home = { name: 'Chelsea', score: 2 };
const away = { name: 'Fulham', score: 1 };

describe('EventCard', () => {
  it('передматч — час по центру; live — рахунок', () => {
    const { rerender } = render(<EventCard home={home} away={away} time="18:00" date="Today" />, { wrapper: DSProvider });
    expect(screen.getByRole('article', { name: 'Chelsea — Fulham' })).toHaveTextContent('18:00');
    rerender(<EventCard home={home} away={away} live />);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('смуга турніру й ринки з назвами, як у продукті', () => {
    render(
      <EventCard
        home={home}
        away={away}
        league={{ name: 'England. Premier League', href: '#pl' }}
        marketGroups={[
          { title: '1x2', markets: [{ label: '1', odds: '1.41' }, { label: 'X', odds: '5' }, { label: '2', odds: '8.2' }] },
          { title: 'Фора', markets: [{ label: '-1.5', odds: '2.15' }] },
        ]}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('link', { name: 'England. Premier League' })).toHaveAttribute('href', '#pl');
    expect(screen.getByRole('group', { name: '1x2' }).querySelectorAll('button')).toHaveLength(3);
    expect(screen.getByRole('group', { name: 'Фора' })).toBeInTheDocument();
  });

  it('обране — aria-pressed і новий стан у колбеку', () => {
    const onFavoriteChange = vi.fn();
    render(<EventCard home={home} away={away} favorite={false} onFavoriteChange={onFavoriteChange} favoriteLabel="В обране" />, { wrapper: DSProvider });
    const button = screen.getByRole('button', { name: 'В обране' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(button);
    expect(onFavoriteChange).toHaveBeenCalledWith(true, expect.anything());
  });
});
