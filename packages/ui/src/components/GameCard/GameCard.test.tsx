import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { GameCard } from './GameCard';

describe('GameCard', () => {
  it('назва — посилання на гру; обкладинка не дублює її для скринрідера', () => {
    render(<GameCard href="/game/1" image="a.jpg" title="Cash Patrol" provider="Habanero" />, { wrapper: DSProvider });
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Cash Patrol' })).toHaveAttribute('href', '/game/1');
  });

  it('обране, «Play now» і скелетон', () => {
    const onFavoriteChange = vi.fn();
    const onPlay = vi.fn();
    const { rerender } = render(
      <GameCard href="#" image="a.jpg" title="Cash Patrol" onFavoriteChange={onFavoriteChange} onPlay={onPlay} favoriteLabel="В обране" />,
      { wrapper: DSProvider },
    );
    fireEvent.click(screen.getByRole('button', { name: 'В обране' }));
    expect(onFavoriteChange).toHaveBeenCalledWith(true, expect.anything());
    fireEvent.click(screen.getByRole('button', { name: 'Play now' }));
    expect(onPlay).toHaveBeenCalledOnce();
    rerender(<GameCard href="#" image="a.jpg" title="Cash Patrol" loading />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
