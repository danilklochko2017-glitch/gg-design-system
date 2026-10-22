import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Loader } from './Loader';

describe('Loader', () => {
  it('з label — role="status" з назвою', () => {
    render(<Loader label="Завантаження" />, { wrapper: DSProvider });
    expect(screen.getByRole('status', { name: 'Завантаження' })).toBeInTheDocument();
  });

  it('без label — декоративний', () => {
    const { container } = render(<Loader />, { wrapper: DSProvider });
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});
