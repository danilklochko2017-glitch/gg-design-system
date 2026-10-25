import { act, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { TimeBar } from './TimeBar';

describe('TimeBar', () => {
  it('показує фіксований час у форматі ГГ:ХХ:СС', () => {
    render(<TimeBar time={new Date(2026, 9, 25, 9, 5, 7)} />, { wrapper: DSProvider });
    expect(screen.getByText('09:05:07').tagName).toBe('TIME');
  });

  it('без time — поточний час, що оновлюється щосекунди', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 9, 25, 19, 41, 50));
    render(<TimeBar />, { wrapper: DSProvider });
    act(() => {
      vi.advanceTimersByTime(0);
    });
    expect(screen.getByText('19:41:50')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText('19:41:51')).toBeInTheDocument();
    vi.useRealTimers();
  });
});
