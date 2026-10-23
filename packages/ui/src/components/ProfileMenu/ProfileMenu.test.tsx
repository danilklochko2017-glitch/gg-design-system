import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { GamificationWidget } from '../GamificationWidget/GamificationWidget';
import { ProfileMenu } from './ProfileMenu';

describe('ProfileMenu', () => {
  it('групи пунктів: посилання, значення, недоступний пункт, вихід', () => {
    const onLogout = vi.fn();
    render(
      <ProfileMenu
        groups={[
          [
            { id: 'balance', label: 'Баланс', icon: <svg />, href: '/balance', value: '200 UAH' },
            { id: 'security', label: 'Безпека', icon: <svg />, href: '/security', disabled: true },
          ],
        ]}
        onLogout={onLogout}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('navigation', { name: 'Меню профілю' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Баланс/ })).toHaveAttribute('href', '/balance');
    expect(screen.getByText('200 UAH')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Безпека/ })).not.toBeInTheDocument();
    expect(screen.getByText('Безпека').closest('[aria-disabled]')).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Вийти' }));
    expect(onLogout).toHaveBeenCalled();
  });

  it('баланс, швидкі плитки, банер застосунку й низ з підтримкою', () => {
    const onDeposit = vi.fn();
    const onSupport = vi.fn();
    render(
      <ProfileMenu
        balance={{ amount: '200 UAH', onDeposit }}
        quickLinks={[{ id: 'bets', label: 'Історія ставок', icon: <svg />, href: '/bets' }]}
        app={{ kind: 'update-ios', href: '/app' }}
        onSupport={onSupport}
        languages={[{ value: 'uk', label: 'Українська', country: 'ukraine' }]}
        language="uk"
        onSettings={() => {}}
      />,
      { wrapper: DSProvider },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Поповнити' }));
    expect(onDeposit).toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Історія ставок' })).toHaveAttribute('href', '/bets');
    expect(screen.getByRole('link', { name: 'Оновити застосунок' })).toHaveAttribute('href', '/app');
    fireEvent.click(screen.getByRole('button', { name: 'Підтримка' }));
    expect(onSupport).toHaveBeenCalled();
    expect(screen.getByRole('combobox', { name: 'Мова' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Налаштування' })).toBeInTheDocument();
  });
});

describe('GamificationWidget', () => {
  it('без входу — банер-посилання GG Leagues', () => {
    render(<GamificationWidget href="/leagues" />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: /GG Leagues/ })).toHaveAttribute('href', '/leagues');
  });

  it('гравець: ID копіюється й на мить показує «Скопійовано»', () => {
    const onCopyId = vi.fn();
    render(<GamificationWidget login name="danylo" userId="123456" league="Майор" points="500/1 000" coins="100 000" indicator onCopyId={onCopyId} />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: 'danylo, Є нагорода' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Скопіювати ID: 123456' }));
    expect(onCopyId).toHaveBeenCalledWith('123456');
    expect(screen.getByRole('button', { name: 'Скопійовано' })).toBeInTheDocument();
    expect(screen.getByText('Майор')).toBeInTheDocument();
  });
});
