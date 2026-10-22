import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Chip } from './Chip';

describe('Chip', () => {
  it('кнопка-перемикач: selected → aria-pressed', () => {
    const onClick = vi.fn();
    render(<Chip label="Футбол" selected onClick={onClick} />, { wrapper: DSProvider });
    const chip = screen.getByRole('button', { name: 'Футбол' });
    expect(chip).toHaveAttribute('aria-pressed', 'true');
    expect(chip).toHaveAttribute('type', 'button');
    fireEvent.click(chip);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('icon-only — назва з aria-label, лічильник не показується', () => {
    render(<Chip aria-label="Обране" icon={<svg />} counter={3} />, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Обране' })).toBeInTheDocument();
    expect(screen.queryByText('3')).not.toBeInTheDocument();
  });

  it('вимкнений не клікається і не показує ефект', () => {
    const onClick = vi.fn();
    const { container } = render(<Chip label="Live" effect="live" disabled onClick={onClick} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
    expect(container.querySelectorAll('button > span[aria-hidden]')).toHaveLength(0);
  });
});
