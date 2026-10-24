import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Header } from './Header';

const items = [
  { id: 'home', label: 'Головна', icon: <svg />, href: '/' },
  { id: 'casino', label: 'Казино', icon: <svg />, href: '/casino' },
  { id: 'promo', label: 'Акції', icon: <svg />, href: '/promo' },
];

describe('Header', () => {
  it('desktop: лого, розділи з поточним, мова й вхід', () => {
    const onSelect = vi.fn();
    const onLanguageClick = vi.fn();
    render(<Header items={items} value="casino" onSelect={onSelect} languageLabel="Мова: українська" onLanguageClick={onLanguageClick} />, { wrapper: DSProvider });
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'GGBET — на головну' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Казино' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('link', { name: 'Акції' }));
    expect(onSelect).toHaveBeenCalledWith('promo', expect.anything());
    fireEvent.click(screen.getByRole('button', { name: 'Мова: українська' }));
    expect(onLanguageClick).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Увійти' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Реєстрація' })).toBeInTheDocument();
  });

  it('перемикачі прибирають кнопки', () => {
    render(<Header login showLanguage={false} showGetApp={false} showNotifications={false} showUser={false} userName="Danylo" />, { wrapper: DSProvider });
    expect(screen.queryByRole('button', { name: 'Мова' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Застосунок' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Сповіщення' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Danylo' })).not.toBeInTheDocument();
  });

  // jsdom не рахує розміри й відступи: задаємо ширину шапки, кожен елемент — 100px, «Застосунок» — 200px.
  // Без входу: лого 100 + мова, Увійти, Реєстрація 300 = 400; три вкладки — 300, «…» — 100.
  const mockSizes = (header: number) => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(header);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
      return this.tagName === 'BUTTON' && this.textContent === 'Застосунок' ? 200 : 100;
    });
  };
  afterEach(() => vi.restoreAllMocks());

  it('тісно — спершу «Застосунок» іде в меню «…», вкладки лишаються', () => {
    mockSizes(850);
    const onGetApp = vi.fn();
    render(<Header items={items} onGetApp={onGetApp} />, { wrapper: DSProvider });
    expect(screen.getAllByRole('link', { name: /Головна|Казино|Акції/ })).toHaveLength(3);
    expect(screen.queryByRole('button', { name: 'Застосунок' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ще' }));
    fireEvent.click(screen.getByRole('menuitem', { name: /Застосунок/ }));
    expect(onGetApp).toHaveBeenCalled();
  });

  it('ще тісніше — вкладки з кінця йдуть у меню після «Застосунку»', () => {
    mockSizes(650);
    const onSelect = vi.fn();
    render(<Header items={items} value="promo" onSelect={onSelect} />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: 'Головна' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Казино' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ще' }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Застосунок', 'Акції', 'Казино']);
    fireEvent.click(screen.getByRole('menuitem', { name: /Казино/ }));
    expect(onSelect).toHaveBeenCalledWith('casino');
  });

  it('login: баланс і поповнення; друга кнопка (іконка для вузької шапки) прихована від скринрідера', () => {
    const onDeposit = vi.fn();
    render(<Header login items={items} balance="10 USD" onDeposit={onDeposit} />, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: '10 USD' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Поповнити' }));
    expect(onDeposit).toHaveBeenCalledTimes(1);
  });

  it('вікно балансу: шеврон, aria-expanded, Escape закриває й повертає фокус', () => {
    render(<Header login items={items} balance="10 USD" balanceIcon={<svg />} balanceMenu={<p>Реальний баланс 10 USD</p>} balanceMenuLabel="Рахунки" />, { wrapper: DSProvider });
    const button = screen.getByRole('button', { name: '10 USD' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'Рахунки' })).toHaveTextContent('Реальний баланс 10 USD');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('region', { name: 'Рахунки' })).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });
});
