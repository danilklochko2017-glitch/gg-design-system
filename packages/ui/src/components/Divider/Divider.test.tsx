import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Divider } from './Divider';

describe('Divider', () => {
  it('по умолчанию горизонтальный', () => {
    render(<Divider />, { wrapper: DSProvider });
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('берёт цвет из токена, а не из литерала', () => {
    render(<Divider orientation="vertical" />, { wrapper: DSProvider });
    const line = screen.getByRole('separator');
    expect(line).toHaveAttribute('aria-orientation', 'vertical');
    // jsdom не вычисляет CSS-переменные, поэтому проверяем сгенерированное правило.
    const css = Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');
    expect(css).toContain(`.${line.classList[1]}{flex-shrink:0;background:var(--border-usual-w-base);`);
  });
});
