import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../provider';
import { ProfileMenu } from '../components/ProfileMenu/ProfileMenu';
import { AuthLayout } from './AuthLayout';
import { CabinetLayout } from './CabinetLayout';

describe('AuthLayout', () => {
  it('лого веде на головну, ✕ закриває шар', () => {
    const onClose = vi.fn();
    render(
      <AuthLayout onClose={onClose} closeLabel="Закрити">
        <h1>Вхід</h1>
      </AuthLayout>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('link', { name: 'GGBET — на головну' })).toHaveAttribute('href', '/');
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('CabinetLayout', () => {
  it('сторінка в main, поточний розділ меню — aria-current', () => {
    render(
      <CabinetLayout
        header={<header>Шапка</header>}
        menu={<ProfileMenu aria-label="Кабінет" groups={[[{ id: 'a', label: 'Безпека', icon: <svg />, href: '#a', selected: true }]]} />}
      >
        <h1>Безпека</h1>
      </CabinetLayout>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Безпека' }));
    expect(screen.getByRole('link', { name: 'Безпека' })).toHaveAttribute('aria-current', 'page');
  });
});
