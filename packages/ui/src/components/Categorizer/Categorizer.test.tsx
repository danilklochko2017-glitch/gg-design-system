import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Categorizer } from './Categorizer';

describe('Categorizer', () => {
  it('навігація з вибраною категорією, «Усі» викликає onShowAll', () => {
    const onChange = vi.fn();
    const onShowAll = vi.fn();
    render(
      <Categorizer
        aria-label="Види спорту"
        items={[
          { id: 'f', label: 'Футбол', icon: <svg /> },
          { id: 't', label: 'Теніс', icon: <svg />, live: true },
        ]}
        value="f"
        onChange={onChange}
        onShowAll={onShowAll}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('navigation', { name: 'Види спорту' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Футбол' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /Теніс/ }));
    expect(onChange).toHaveBeenCalledWith('t');
    fireEvent.click(screen.getByRole('button', { name: 'Усі' }));
    expect(onShowAll).toHaveBeenCalledOnce();
  });
});
