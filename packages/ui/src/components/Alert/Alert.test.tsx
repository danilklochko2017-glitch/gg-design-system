import { act, fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { CalloutMini, GlobalAlert, InlineAlert, Toast } from './Alert';

describe('InlineAlert', () => {
  it('помилку скринрідер зачитує одразу (role="alert"), інформацію — ввічливо', () => {
    const { rerender } = render(<InlineAlert variant="error" title="Помилка" />, { wrapper: DSProvider });
    expect(screen.getByRole('alert')).toHaveTextContent('Помилка');
    rerender(<InlineAlert variant="info" title="Інфо" />);
    expect(screen.getByRole('status')).toHaveTextContent('Інфо');
  });

  it('кнопка закриття є лише з onClose', () => {
    const onClose = vi.fn();
    const { rerender } = render(<InlineAlert title="Т" />, { wrapper: DSProvider });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(<InlineAlert title="Т" onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('GlobalAlert', () => {
  it.each(['mobile', 'desktop'] as const)('%s: дія й закриття — кнопки з назвами', (device) => {
    const onAction = vi.fn();
    const onClose = vi.fn();
    render(<GlobalAlert device={device} title="Cookies" actionLabel="OK" onAction={onAction} onClose={onClose} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('без дії й закриття кнопок немає; помилка — role="alert"', () => {
    render(<GlobalAlert variant="error" title="Помилка" />, { wrapper: DSProvider });
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Помилка');
  });
});

describe('CalloutMini', () => {
  it('показує текст', () => {
    render(<CalloutMini variant="warning">Мінімальна сума — 10 ₴</CalloutMini>, { wrapper: DSProvider });
    expect(screen.getByText('Мінімальна сума — 10 ₴')).toBeInTheDocument();
  });
});

describe('Toast', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('закривається сам після duration', () => {
    const onClose = vi.fn();
    render(<Toast title="Готово" duration={3000} onClose={onClose} />, { wrapper: DSProvider });
    act(() => vi.advanceTimersByTime(2999));
    expect(onClose).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('поки курсор на тості, таймер стоїть і продовжується з місця зупинки', () => {
    const onClose = vi.fn();
    render(<Toast title="Готово" duration={3000} onClose={onClose} />, { wrapper: DSProvider });
    act(() => vi.advanceTimersByTime(2000));
    fireEvent.pointerEnter(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(10000));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.pointerLeave(screen.getByRole('status'));
    act(() => vi.advanceTimersByTime(1000));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('Escape закриває тост', () => {
    const onClose = vi.fn();
    render(<Toast title="Ставку прийнято" duration={0} onClose={onClose} />, { wrapper: DSProvider });
    fireEvent.keyDown(screen.getByRole('status'), { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('кнопка дії виконує дію й закриває тост — фокус на ній не тримає тост після переходу', () => {
    const onClose = vi.fn();
    const onAction = vi.fn();
    render(<Toast title="Ставку прийнято" actionLabel="Скасувати" onAction={onAction} onClose={onClose} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button', { name: 'Скасувати' }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
