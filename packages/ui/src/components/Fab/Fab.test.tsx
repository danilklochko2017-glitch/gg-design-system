import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { RoundedButton } from '../RoundedButton/RoundedButton';
import { StoreBadge } from '../StoreBadge/StoreBadge';
import { ChatFab, ScrollToTopFab, TournamentFab } from './Fab';

describe('FAB', () => {
  it('«Нагору» прокручує сторінку на початок', () => {
    const scrollTo = vi.fn();
    window.scrollTo = scrollTo as typeof window.scrollTo;
    window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia;
    render(<ScrollToTopFab />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button', { name: 'Нагору' }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('чат змінює назву і aria-expanded', () => {
    const { rerender } = render(<ChatFab />, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Відкрити чат підтримки' })).toHaveAttribute('aria-expanded', 'false');
    rerender(<ChatFab open />);
    expect(screen.getByRole('button', { name: 'Закрити чат' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('у турнірів без підпису є назва для скринрідера', () => {
    render(<TournamentFab href="/tournaments" />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: 'Турніри' })).toHaveAttribute('href', '/tournaments');
  });
});

describe('RoundedButton', () => {
  it('selected = aria-pressed', () => {
    render(<RoundedButton selected>Live</RoundedButton>, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Live' })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('StoreBadge', () => {
  it('це посилання з назвою мовою бейджа', () => {
    render(<StoreBadge market="android" locale="uk" href="https://play.google.com" />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: 'Отримати в Google Play' })).toHaveAttribute('href', 'https://play.google.com');
  });
});
