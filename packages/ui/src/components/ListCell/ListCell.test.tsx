import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ListCell } from './ListCell';
import { ListCellSupport } from './ListCellSupport';
import { ListCellVertical } from './ListCellVertical';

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

describe('ListCellSupport', () => {
  it('external — нова вкладка, і скринрідер про це чує', () => {
    render(<ListCellSupport href="https://t.me/x" title="Telegram" subtitle="@ggbet" />, { wrapper: DSProvider });
    const link = screen.getByRole('link', { name: /Telegram.*нова вкладка|Telegram.*новій вкладці/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});

describe('ListCellVertical', () => {
  it('selected — aria-current="page"', () => {
    render(<ListCellVertical href="/football" icon={<svg />} label="Футбол" selected live />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: /Футбол/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Live')).toBeInTheDocument();
  });
});
