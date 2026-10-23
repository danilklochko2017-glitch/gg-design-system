import { act, fireEvent, render, screen } from '@testing-library/react';
import { useEffect, type ReactNode } from 'react';
import { DSProvider } from '../../provider';
import { ToastProvider, useToast, type ToastApi } from './ToastProvider';

// Дістаємо API черги з контексту, щоб керувати нею з тесту.
let api: ToastApi;
function Grab() {
  const toast = useToast();
  useEffect(() => {
    api = toast;
  }, [toast]);
  return null;
}

const setup = (max?: number) =>
  render(
    <ToastProvider max={max}>
      <Grab />
    </ToastProvider>,
    { wrapper: ({ children }: { children: ReactNode }) => <DSProvider>{children}</DSProvider> },
  );

describe('ToastProvider', () => {
  it('видно не більше max, решта чекає й з’являється, коли звільниться місце', () => {
    setup(2);
    act(() => {
      ['Перший', 'Другий', 'Третій'].forEach((title) => api.show({ title, duration: 0 }));
    });
    expect(screen.getByText('Перший')).toBeInTheDocument();
    expect(screen.getByText('Другий')).toBeInTheDocument();
    expect(screen.queryByText('Третій')).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Закрити' })[0]!);
    expect(screen.getByText('Третій')).toBeInTheDocument();
  });

  it('той самий id оновлює тост замість нового; onClose — один раз', () => {
    setup();
    const onClose = vi.fn();
    act(() => {
      api.show({ id: 'balance', title: 'Баланс: 100 UAH', duration: 0 });
      api.show({ id: 'balance', title: 'Баланс: 200 UAH', duration: 0, onClose });
    });
    expect(screen.queryByText('Баланс: 100 UAH')).not.toBeInTheDocument();
    expect(screen.getByText('Баланс: 200 UAH')).toBeInTheDocument();
    act(() => api.close('balance'));
    expect(screen.queryByText('Баланс: 200 UAH')).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('закривається сам за duration і показує наступний з черги', () => {
    vi.useFakeTimers();
    setup(1);
    act(() => {
      api.show({ title: 'Ставку прийнято', duration: 3000 });
      api.show({ title: 'Баланс поповнено', duration: 0 });
    });
    expect(screen.queryByText('Баланс поповнено')).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.queryByText('Ставку прийнято')).not.toBeInTheDocument();
    expect(screen.getByText('Баланс поповнено')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('clear закриває все; useToast без провайдера — зрозуміла помилка', () => {
    setup();
    act(() => {
      api.show({ title: 'А', duration: 0 });
      api.show({ title: 'Б', duration: 0 });
      api.clear();
    });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Grab />)).toThrow('ToastProvider');
    vi.restoreAllMocks();
  });
});
