import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Badge } from './Badge';

// jsdom не обчислює CSS-змінні, тому перевіряємо згенероване правило.
const cssOf = (el: HTMLElement) => {
  const css = Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');
  return css.match(new RegExp(`\\.${el.classList[1]}\\{[^}]*\\}`))?.[0] ?? '';
};

describe('Badge', () => {
  it('показує текст і ховає іконку від скринрідера', () => {
    render(<Badge leadingIcon={<svg data-testid="icon" />}>Нове</Badge>, { wrapper: DSProvider });
    expect(screen.getByText('Нове')).toBeInTheDocument();
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('low-contrast бере приглушений фон і колір типу', () => {
    render(<Badge variant="success" lowContrast>Виграш</Badge>, { wrapper: DSProvider });
    const rule = cssOf(screen.getByText('Виграш'));
    expect(rule).toContain('background:var(--bg-marker-feedback-success-subtle)');
    expect(rule).toContain('color:var(--content-marker-feedback-success)');
  });

  it('dark завжди приглушений, навіть без lowContrast', () => {
    render(<Badge variant="dark">Темний</Badge>, { wrapper: DSProvider });
    expect(cssOf(screen.getByText('Темний'))).toContain('background:var(--bg-surface-b-raised)');
  });
});
