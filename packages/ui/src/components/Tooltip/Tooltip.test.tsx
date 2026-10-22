import { act, fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Tooltip } from './Tooltip';

const renderTooltip = () =>
  render(
    <Tooltip content="Скопійовано">
      <button type="button">Копіювати</button>
    </Tooltip>,
    { wrapper: DSProvider },
  );

describe('Tooltip', () => {
  it('з’являється при фокусі й описує елемент через aria-describedby', () => {
    renderTooltip();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    act(() => screen.getByRole('button').focus());
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Скопійовано');
    expect(screen.getByRole('button', { name: 'Копіювати' })).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('закривається Escape', () => {
    renderTooltip();
    act(() => screen.getByRole('button').focus());
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('не зникає, поки курсор переходить з елемента на підказку', () => {
    vi.useFakeTimers();
    renderTooltip();
    const trigger = screen.getByRole('button').parentElement!;
    fireEvent.pointerEnter(trigger);
    const tooltip = screen.getByRole('tooltip');
    fireEvent.pointerLeave(trigger);
    fireEvent.pointerEnter(tooltip);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.pointerLeave(tooltip);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});
