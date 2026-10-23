import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { SideMenu } from './SideMenu';

const sections = [
  {
    title: 'Категорії',
    items: [
      { id: 'popular', label: 'Популярні', icon: <svg />, href: '/popular', counter: 999 },
      { id: 'shows', label: 'Ігрові шоу', icon: <svg />, href: '/shows', live: true },
    ],
  },
];
const tabs = [
  { value: 'casino', label: 'Казино', icon: <svg /> },
  { value: 'live', label: 'Live', icon: <svg /> },
];

describe('SideMenu', () => {
  it('розгорнуте: пошук, групи з поточним пунктом, лічильник і onSelect', () => {
    const onSelect = vi.fn();
    const onSearchChange = vi.fn();
    render(<SideMenu sections={sections} value="popular" onSelect={onSelect} onSearchChange={onSearchChange} />, { wrapper: DSProvider });
    expect(screen.getByRole('navigation', { name: 'Бічне меню' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Пошук' }), { target: { value: 'рулетка' } });
    expect(onSearchChange).toHaveBeenCalledWith('рулетка', expect.anything());
    expect(screen.getByRole('region', { name: 'Категорії' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Популярні/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('999')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /Ігрові шоу/ }));
    expect(onSelect).toHaveBeenCalledWith('shows', expect.anything());
  });

  it('кнопка згортання й лупа в згорнутому меню розгортають його', () => {
    const onCollapsedChange = vi.fn();
    const { rerender } = render(<SideMenu sections={sections} onCollapsedChange={onCollapsedChange} />, { wrapper: DSProvider });
    const toggle = screen.getByRole('button', { name: 'Згорнути меню' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggle);
    expect(onCollapsedChange).toHaveBeenLastCalledWith(true);

    rerender(<SideMenu collapsed sections={sections} onCollapsedChange={onCollapsedChange} />);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Пошук' }));
    expect(onCollapsedChange).toHaveBeenLastCalledWith(false);
    // Без лічильників, але з повною назвою пункту.
    expect(screen.queryByText('999')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Популярні/ })).toBeInTheDocument();
  });

  it('таби: горизонтальні в розгорнутому, вертикальні (стрілки ↑/↓) у згорнутому', () => {
    const onTabChange = vi.fn();
    const { rerender } = render(<SideMenu tabs={tabs} tab="casino" onTabChange={onTabChange} />, { wrapper: DSProvider });
    expect(screen.getByRole('tablist')).not.toHaveAttribute('aria-orientation');
    rerender(<SideMenu collapsed tabs={tabs} tab="casino" onTabChange={onTabChange} />);
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Казино' }), { key: 'ArrowDown' });
    expect(onTabChange).toHaveBeenCalledWith('live');
  });

  it('слоти ставок — лише в розгорнутому меню', () => {
    const { rerender } = render(<SideMenu slotTop={<p>Купони</p>} slotBottom={<p>Спорти</p>} />, { wrapper: DSProvider });
    expect(screen.getByText('Купони')).toBeInTheDocument();
    expect(screen.getByText('Спорти')).toBeInTheDocument();
    rerender(<SideMenu collapsed slotTop={<p>Купони</p>} slotBottom={<p>Спорти</p>} />);
    expect(screen.queryByText('Купони')).not.toBeInTheDocument();
  });
});
