import { render } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('декоративний і бере розміри з пропсів', () => {
    const { container } = render(<Skeleton width="10rem" height="2rem" />, { wrapper: DSProvider });
    const el = container.firstChild as HTMLElement;
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el.style.width).toBe('10rem');
    expect(el.style.height).toBe('2rem');
  });

  it('фон і смуга — з токенів bg/surface', () => {
    render(<Skeleton />, { wrapper: DSProvider });
    // jsdom не обчислює CSS-змінні, тому перевіряємо згенероване правило.
    const css = Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');
    expect(css).toContain('background:var(--bg-surface-w-base)');
    expect(css).toContain('var(--bg-surface-b-base) 50%');
  });
});
