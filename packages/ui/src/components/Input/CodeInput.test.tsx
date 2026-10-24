import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { CodeInput } from './CodeInput';

const digits = () => screen.getAllByRole('textbox');

describe('CodeInput', () => {
  it('цифра переводить фокус далі, повний код — onComplete', () => {
    const onComplete = vi.fn();
    render(<CodeInput length={4} aria-label="Код" onComplete={onComplete} />, { wrapper: DSProvider });
    expect(screen.getByRole('group', { name: 'Код' })).toBeInTheDocument();
    ['1', '2', '3'].forEach((d, i) => fireEvent.change(digits()[i]!, { target: { value: d } }));
    expect(digits()[3]).toHaveFocus();
    fireEvent.change(digits()[3]!, { target: { value: '4' } });
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('вставка розкладає код по клітинках, літери відкидаються', () => {
    const onChange = vi.fn();
    render(<CodeInput aria-label="Код" onChange={onChange} />, { wrapper: DSProvider });
    fireEvent.paste(digits()[0]!, { clipboardData: { getData: () => '12-34 56' } });
    expect(onChange).toHaveBeenLastCalledWith('123456');
    expect(digits().map((d) => (d as HTMLInputElement).value).join('')).toBe('123456');
  });

  it('Backspace у порожній клітинці стирає попередню цифру', () => {
    render(<CodeInput length={4} defaultValue="12" aria-label="Код" />, { wrapper: DSProvider });
    fireEvent.keyDown(digits()[2]!, { key: 'Backspace' });
    expect((digits()[1] as HTMLInputElement).value).toBe('');
    expect(digits()[1]).toHaveFocus();
  });

  it('помилка — aria-invalid і повідомлення', () => {
    render(<CodeInput length={4} aria-label="Код" status="error" message="Невірний код" />, { wrapper: DSProvider });
    expect(digits()[0]).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('group')).toHaveAccessibleDescription('Невірний код');
  });
});
