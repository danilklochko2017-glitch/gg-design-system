import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { DSProvider } from '../../provider';
import { Input } from './Input';

describe('Input', () => {
  it('підпис пов\'язаний з полем', () => {
    render(<Input label="Пошта" />, { wrapper: DSProvider });
    expect(screen.getByLabelText('Пошта')).toBeInstanceOf(HTMLInputElement);
  });

  it('підказку зачитує скринрідер через aria-describedby', () => {
    render(<Input label="Пошта" helpText="Підказка" />, { wrapper: DSProvider });
    expect(screen.getByLabelText('Пошта')).toHaveAccessibleDescription('Підказка');
  });

  it('повідомлення до статусу замінює підказку', () => {
    render(<Input label="Пошта" status="error" message="Невірний формат" helpText="Підказка" />, { wrapper: DSProvider });
    const input = screen.getByLabelText('Пошта');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Невірний формат');
    expect(screen.getByRole('alert')).toHaveTextContent('Невірний формат');
    expect(screen.queryByText('Підказка')).toBeNull();
  });

  it('без статусу показується підказка, а message ігнорується', () => {
    render(<Input label="Пошта" message="Повідомлення" helpText="Підказка" />, { wrapper: DSProvider });
    expect(screen.getByLabelText('Пошта')).toHaveAccessibleDescription('Підказка');
    expect(screen.queryByText('Повідомлення')).toBeNull();
  });

  it('у success обводка звичайна, зелене лише повідомлення', () => {
    render(<Input label="Пошта" status="success" message="Готово" />, { wrapper: DSProvider });
    const css = Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');
    expect(css).not.toContain('--stroke:var(--border-marker-feedback-success)');
    expect(css).toContain('color:var(--content-marker-feedback-success)');
  });

  it('кнопка очищення з\'являється після введення і очищає некероване поле', () => {
    const onChange = vi.fn();
    render(<Input label="Пошта" onChange={onChange} />, { wrapper: DSProvider });
    const input = screen.getByLabelText('Пошта') as HTMLInputElement;
    expect(screen.queryByRole('button', { name: 'Очистити' })).toBeNull();

    fireEvent.change(input, { target: { value: 'abc' } });
    fireEvent.click(screen.getByRole('button', { name: 'Очистити' }));

    expect(input.value).toBe('');
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ target: input }));
    expect(screen.queryByRole('button', { name: 'Очистити' })).toBeNull();
  });

  it('очищення в керованому режимі йде через onChange', () => {
    function Controlled() {
      const [value, setValue] = useState('abc');
      return <Input label="Пошта" value={value} onChange={(e) => setValue(e.target.value)} />;
    }
    render(<Controlled />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button', { name: 'Очистити' }));
    expect(screen.getByLabelText('Пошта')).toHaveValue('');
  });

  it('copyable: кнопка копіювання лише в заблокованому заповненому полі', () => {
    const onCopyValue = vi.fn();
    const { rerender } = render(<Input label="ID" defaultValue="GG-1024" copyable onCopyValue={onCopyValue} />, { wrapper: DSProvider });
    expect(screen.queryByRole('button', { name: 'Копіювати' })).toBeNull();

    rerender(<Input label="ID" defaultValue="GG-1024" copyable onCopyValue={onCopyValue} disabled />);
    fireEvent.click(screen.getByRole('button', { name: 'Копіювати' }));
    expect(onCopyValue).toHaveBeenCalledWith('GG-1024');
  });

  it('у disabled немає кнопки очищення', () => {
    render(<Input label="Пошта" defaultValue="abc" disabled />, { wrapper: DSProvider });
    expect(screen.getByLabelText('Пошта')).toBeDisabled();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Input з дією (action)', () => {
  it('кнопка активна й у заблокованому полі, клік не фокусує поле', () => {
    const onClick = vi.fn();
    render(<Input label="Пошта" defaultValue="a@b.c" disabled action={{ label: 'Підтвердити', ariaLabel: 'Підтвердити пошту', opensDialog: true, onClick }} />, {
      wrapper: DSProvider,
    });
    const button = screen.getByRole('button', { name: 'Підтвердити пошту' });
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('без action кнопки дії немає', () => {
    render(<Input label="Пошта" defaultValue="a@b.c" disabled />, { wrapper: DSProvider });
    expect(screen.queryByRole('button', { name: /Підтвердити/ })).toBeNull();
  });
});
