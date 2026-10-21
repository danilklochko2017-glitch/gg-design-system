import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Button } from './Button';

const css = () => Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');

describe('Button', () => {
  it('типово type="button", щоб не відправляти форму', () => {
    render(<Button>Ок</Button>, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Ок' })).toHaveAttribute('type', 'button');
  });

  it('викликає onClick', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Ок</Button>, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('disabled не викликає onClick', () => {
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Ок</Button>, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading позначений aria-busy і не викликає onClick', () => {
    const onClick = vi.fn();
    render(<Button loading onClick={onClick}>Ок</Button>, { wrapper: DSProvider });
    const button = screen.getByRole('button');
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(onClick).not.toHaveBeenCalled();
  });

  it('кнопка-іконка доступна за aria-label', () => {
    render(<Button icon={<svg />} aria-label="Закрити" />, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Закрити' })).toBeInTheDocument();
  });

  it('кольори беруться з токенів', () => {
    render(<Button variant="outline-orange">Ок</Button>, { wrapper: DSProvider });
    expect(css()).toContain('box-shadow:inset 0 0 0 1px var(--border-usual-brand)');
    expect(css()).toContain('color:var(--content-usual-brand)');
  });
});
