import { act, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { DateRange, TimerBig, TimerSmall } from './Timer';

describe('Timer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-10-23T10:00:00Z'));
  });
  afterEach(() => vi.useRealTimers());

  it('TimerBig рахує назад і викликає onExpire, коли час вийшов', () => {
    const onExpire = vi.fn();
    render(<TimerBig endsAt={Date.now() + 2000} units={['minutes', 'seconds']} onExpire={onExpire} />, { wrapper: DSProvider });
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Хвилин: 0, секунд: 2');
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('timer')).toHaveAttribute('aria-label', 'Хвилин: 0, секунд: 0');
    expect(onExpire).toHaveBeenCalledOnce();
  });

  it('TimerSmall — «01d 23h 59m 59s»', () => {
    render(<TimerSmall endsAt={Date.now() + ((24 + 23) * 3600 + 59 * 60 + 59) * 1000} text="До кінця:" />, { wrapper: DSProvider });
    expect(screen.getByRole('timer')).toHaveTextContent('До кінця:01d 23h 59m 59s');
  });

  it('DateRange — LIVE лише в повному вигляді', () => {
    const { rerender } = render(<DateRange live>20.05 – 05.08</DateRange>, { wrapper: DSProvider });
    expect(screen.queryByText('LIVE')).toBeNull();
    rerender(
      <DateRange full live>
        20.05 – 05.08
      </DateRange>,
    );
    expect(screen.getByText('LIVE')).toBeInTheDocument();
  });
});
