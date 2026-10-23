import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ProgressBar, ProgressWidget } from './Progress';

describe('Progress', () => {
  it('ProgressBar — progressbar зі значенням у межах 0…max', () => {
    render(<ProgressBar value={140} aria-label="Завантаження" />, { wrapper: DSProvider });
    expect(screen.getByRole('progressbar', { name: 'Завантаження' })).toHaveAttribute('aria-valuenow', '100');
  });

  it('ProgressWidget — смуга названа заголовком і описана описом', () => {
    render(<ProgressWidget value={75} title="Відіграш бонусу" trailingValue="750 / 1000 ₴" description="Залишилося 3 дні" />, { wrapper: DSProvider });
    const bar = screen.getByRole('progressbar', { name: 'Відіграш бонусу' });
    expect(bar).toHaveAttribute('aria-valuetext', '750 / 1000 ₴');
    expect(bar).toHaveAccessibleDescription('Залишилося 3 дні');
  });
});
