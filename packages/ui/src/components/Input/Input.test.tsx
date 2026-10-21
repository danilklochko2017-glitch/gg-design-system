import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { DSProvider } from '../../provider';
import { Input } from './Input';

describe('Input', () => {
  it('подпись связана с полем', () => {
    render(<Input label="Пошта" />, { wrapper: DSProvider });
    expect(screen.getByLabelText('Пошта')).toBeInstanceOf(HTMLInputElement);
  });

  it('подсказка читается скринридером через aria-describedby', () => {
    render(<Input label="Пошта" helpText="Підказка" />, { wrapper: DSProvider });
    expect(screen.getByLabelText('Пошта')).toHaveAccessibleDescription('Підказка');
  });

  it('сообщение к статусу заменяет подсказку', () => {
    render(<Input label="Пошта" status="error" message="Невірний формат" helpText="Підказка" />, { wrapper: DSProvider });
    const input = screen.getByLabelText('Пошта');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Невірний формат');
    expect(screen.getByRole('alert')).toHaveTextContent('Невірний формат');
    expect(screen.queryByText('Підказка')).toBeNull();
  });

  it('у success зелёная обводка и сообщение', () => {
    render(<Input label="Пошта" status="success" message="Готово" />, { wrapper: DSProvider });
    const css = Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');
    expect(css).toContain('--stroke:var(--border-marker-feedback-success)');
    expect(css).toContain('color:var(--content-marker-feedback-success)');
  });

  it('кнопка очистки появляется после ввода и очищает неуправляемое поле', () => {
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

  it('очистка в управляемом режиме идёт через onChange', () => {
    function Controlled() {
      const [value, setValue] = useState('abc');
      return <Input label="Пошта" value={value} onChange={(e) => setValue(e.target.value)} />;
    }
    render(<Controlled />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button', { name: 'Очистити' }));
    expect(screen.getByLabelText('Пошта')).toHaveValue('');
  });

  it('у disabled нет кнопки очистки', () => {
    render(<Input label="Пошта" defaultValue="abc" disabled />, { wrapper: DSProvider });
    expect(screen.getByLabelText('Пошта')).toBeDisabled();
    expect(screen.queryByRole('button')).toBeNull();
  });
});
