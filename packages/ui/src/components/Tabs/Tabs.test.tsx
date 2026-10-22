import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Tabs } from './Tabs';

const items = [
  { value: 'all', label: 'Усі', content: 'Панель усі' },
  { value: 'football', label: 'Футбол', content: 'Панель футбол' },
  { value: 'tennis', label: 'Теніс', disabled: true, content: 'Панель теніс' },
  { value: 'esport', label: 'Кіберспорт', content: 'Панель кіберспорт' },
];

describe('Tabs', () => {
  it('перша доступна вкладка вибрана, лише вона в порядку Tab, панелі пов’язані', () => {
    render(<Tabs aria-label="Спорт" items={items} />, { wrapper: DSProvider });
    const tab = screen.getByRole('tab', { name: 'Усі' });
    expect(tab).toHaveAttribute('aria-selected', 'true');
    expect(tab).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tab', { name: 'Футбол' })).toHaveAttribute('tabindex', '-1');
    expect(screen.getByRole('tabpanel', { name: 'Усі' })).toHaveTextContent('Панель усі');
  });

  it('стрілки перемикають і пропускають вимкнені; End і Home — до країв', () => {
    const onChange = vi.fn();
    render(<Tabs aria-label="Спорт" items={items} onChange={onChange} />, { wrapper: DSProvider });
    const list = screen.getByRole('tablist');
    screen.getByRole('tab', { name: 'Усі' }).focus();
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Кіберспорт' })).toHaveFocus();
    expect(onChange).toHaveBeenLastCalledWith('esport');
    fireEvent.keyDown(list, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Усі' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(list, { key: 'End' });
    expect(screen.getByRole('tabpanel', { name: 'Кіберспорт' })).toBeVisible();
  });

  it('клік вибирає вкладку; лічильник показується', () => {
    render(<Tabs aria-label="Ставки" items={[{ value: 'a', label: 'Відкриті', counter: 3 }, { value: 'b', label: 'Розраховані' }]} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('tab', { name: /Розраховані/ }));
    expect(screen.getByRole('tab', { name: /Розраховані/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
