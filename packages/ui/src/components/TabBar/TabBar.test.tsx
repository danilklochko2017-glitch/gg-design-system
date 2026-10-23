import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { TabBar } from './TabBar';

describe('TabBar', () => {
  it('навігація з поточним розділом і onSelect', () => {
    const onSelect = vi.fn();
    render(
      <TabBar
        value="home"
        onSelect={onSelect}
        items={[
          { id: 'home', label: 'Головна', icon: <svg />, href: '/' },
          { id: 'promo', label: 'Акції', icon: <svg />, href: '/promo', indicator: true, indicatorLabel: 'Є нові акції' },
        ]}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('navigation', { name: 'Головна навігація' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Головна' })).toHaveAttribute('aria-current', 'page');
    const promo = screen.getByRole('link', { name: /Акції/ });
    expect(promo).toHaveAccessibleName('Акції, Є нові акції');
    fireEvent.click(promo);
    expect(onSelect).toHaveBeenCalledWith('promo', expect.anything());
  });
});
