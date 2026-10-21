import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Divider } from './Divider';

describe('Divider', () => {
  it('типово горизонтальний', () => {
    render(<Divider />, { wrapper: DSProvider });
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'horizontal');
  });

  it('бере колір з токена, а не з літерала', () => {
    render(<Divider orientation="vertical" />, { wrapper: DSProvider });
    const line = screen.getByRole('separator');
    expect(line).toHaveAttribute('aria-orientation', 'vertical');
    // jsdom не обчислює CSS-змінні, тому перевіряємо згенероване правило.
    const css = Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');
    expect(css).toContain(`.${line.classList[1]}{flex-shrink:0;background:var(--border-usual-w-base);`);
  });
});
