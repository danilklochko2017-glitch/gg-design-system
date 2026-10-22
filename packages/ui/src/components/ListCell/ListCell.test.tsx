import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ListCell } from './ListCell';

describe('ListCell', () => {
  it('з onClick — кнопка з назвою з заголовка', () => {
    const onClick = vi.fn();
    render(<ListCell title="Мої ставки" counter={3} chevron onClick={onClick} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button', { name: /Мої ставки/ }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('з href — посилання; вимкнене — без href', () => {
    const { rerender } = render(<ListCell title="Бонуси" href="/bonus" />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: 'Бонуси' })).toHaveAttribute('href', '/bonus');
    rerender(<ListCell title="Бонуси" href="/bonus" disabled />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('з checked — чекбокс, клік по рядку перемикає', () => {
    const onCheckedChange = vi.fn();
    render(<ListCell title="Футбол" checked={false} onCheckedChange={onCheckedChange} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByText('Футбол'));
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole('checkbox', { name: 'Футбол' })).toBeInTheDocument();
  });

  it('з switchChecked — перемикач названий заголовком, клік по рядку перемикає', () => {
    const onSwitchChange = vi.fn();
    render(<ListCell title="Push-сповіщення" switchChecked onSwitchChange={onSwitchChange} />, { wrapper: DSProvider });
    expect(screen.getByRole('switch', { name: 'Push-сповіщення' })).toBeChecked();
    fireEvent.click(screen.getByText('Push-сповіщення'));
    expect(onSwitchChange).toHaveBeenCalledWith(false);
  });
});
