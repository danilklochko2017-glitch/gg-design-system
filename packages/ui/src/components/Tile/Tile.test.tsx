import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { NavTile, QuickNavTile } from './Tile';

describe('Tile', () => {
  it('NavTile — посилання з назвою; QuickNavTile disabled — без href', () => {
    render(
      <>
        <NavTile href="/sport" icon={<svg />} label="Спорт" />
        <QuickNavTile href="/bets" icon={<svg />} label="Історія ставок" disabled />
      </>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('link', { name: 'Спорт' })).toHaveAttribute('href', '/sport');
    expect(screen.getByText('Історія ставок').closest('a')).not.toHaveAttribute('href');
  });
});
