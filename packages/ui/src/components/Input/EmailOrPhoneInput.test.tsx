import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { EmailOrPhoneInput, emailOrPhoneMode } from './EmailOrPhoneInput';

const countries = [{ value: 'ua', label: 'Україна', country: 'ukraine' as const, hint: '+380' }];

describe('EmailOrPhoneInput', () => {
  it('режим за першим символом: цифра чи «+» — телефон, інакше пошта', () => {
    expect(emailOrPhoneMode('')).toBe('email');
    expect(emailOrPhoneMode('anna@mail.com')).toBe('email');
    expect(emailOrPhoneMode('0661234567')).toBe('phone');
    expect(emailOrPhoneMode('+380')).toBe('phone');
  });

  it('спочатку текст під пошту; цифра — телефон з кодом країни; стерли — знову текст, фокус лишається', () => {
    const onValueChange = vi.fn();
    render(<EmailOrPhoneInput label="Пошта / Телефон" countries={countries} countryLabel="Код країни" onValueChange={onValueChange} />, { wrapper: DSProvider });
    const field = () => screen.getByLabelText('Пошта / Телефон') as HTMLInputElement;

    expect(field()).toHaveAttribute('type', 'text');
    expect(screen.queryByRole('combobox', { name: 'Код країни' })).not.toBeInTheDocument();

    field().focus();
    fireEvent.change(field(), { target: { value: '0' } });
    expect(onValueChange).toHaveBeenLastCalledWith('0', 'phone');
    expect(field()).toHaveAttribute('type', 'tel');
    expect(screen.getByRole('combobox', { name: 'Код країни' })).toBeInTheDocument();
    expect(field()).toHaveFocus();

    fireEvent.change(field(), { target: { value: '' } });
    expect(field()).toHaveAttribute('type', 'text');
    expect(field()).toHaveFocus();
  });
});
