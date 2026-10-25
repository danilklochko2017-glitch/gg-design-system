import { act, fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../provider';
import { ProfileMenu } from '../components/ProfileMenu/ProfileMenu';
import { AuthLayout } from './AuthLayout';
import { CabinetLayout } from './CabinetLayout';
import { HomeLayout } from './HomeLayout';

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

describe('HomeLayout', () => {
  it('шапка й підвал поза main, секції — у main', () => {
    render(
      <HomeLayout header={<header>Шапка</header>} footer={<footer>Підвал</footer>}>
        <h2>Слоти</h2>
      </HomeLayout>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Слоти' }));
    expect(screen.getByRole('main')).not.toContainElement(screen.getByRole('banner'));
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Підвал');
  });

  it('timeBar — годинник для mobile й desktop поза main', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 9, 25, 19, 41, 50));
    render(
      <HomeLayout header={<header>Шапка</header>} timeBar>
        <h2>Слоти</h2>
      </HomeLayout>,
      { wrapper: DSProvider },
    );
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(screen.getAllByText('19:41:50')).toHaveLength(2);
    expect(screen.getByRole('main').querySelector('time')).toBeNull();
    vi.useRealTimers();
  });

  it('Tab bar — поза main, після підвалу', () => {
    render(
      <HomeLayout header={<header>Шапка</header>} tabBar={<nav aria-label="Main navigation">Tab bar</nav>}>
        <h2>Слоти</h2>
      </HomeLayout>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument();
    expect(screen.getByRole('main')).not.toContainElement(screen.getByRole('navigation', { name: 'Main navigation' }));
  });
});
