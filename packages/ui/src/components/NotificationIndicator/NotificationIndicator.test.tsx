import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { IconNotification, NotificationIndicator } from './NotificationIndicator';

describe('NotificationIndicator', () => {
  it('без label — декоративна, з label — зачитується', () => {
    const { container, rerender } = render(<NotificationIndicator />, { wrapper: DSProvider });
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    rerender(<NotificationIndicator label="Є нові сповіщення" />);
    expect(screen.getByText('Є нові сповіщення')).toBeInTheDocument();
  });

  it('icon-notification показує крапку лише з indicator', () => {
    const { container, rerender } = render(<IconNotification icon={<svg />} />, { wrapper: DSProvider });
    expect(container.querySelector('[data-dot]')).not.toBeNull();
    rerender(<IconNotification icon={<svg />} indicator={false} />);
    expect(container.querySelector('[data-dot]')).toBeNull();
  });
});
