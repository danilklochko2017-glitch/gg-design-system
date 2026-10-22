import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { AmountInput } from './AmountInput';
import { PasswordInput } from './PasswordInput';
import { PhoneInput } from './PhoneInput';
import { PromocodeInput } from './PromocodeInput';
import { SearchInput } from './SearchInput';

describe('PasswordInput', () => {
  it('«око» показує пароль і перемикає aria-pressed', () => {
    render(<PasswordInput label="Пароль" defaultValue="secret1" />, { wrapper: DSProvider });
    const input = screen.getByLabelText('Пароль');
    const eye = screen.getByRole('button', { name: 'Показати пароль' });
    expect(input).toHaveAttribute('type', 'password');
    fireEvent.click(eye);
    expect(input).toHaveAttribute('type', 'text');
    expect(eye).toHaveAttribute('aria-pressed', 'true');
  });

  it('правила видно у фокусі й зачитуються разом із полем', () => {
    render(<PasswordInput label="Пароль" rules={[{ label: '6 символів', met: false }]} />, { wrapper: DSProvider });
    const input = screen.getByLabelText('Пароль');
    expect(screen.queryByText('6 символів')).toBeNull();
    fireEvent.focus(input);
    expect(input).toHaveAccessibleDescription(/6 символів — не виконано/);
  });
});

describe('SearchInput', () => {
  it('роль searchbox', () => {
    render(<SearchInput label="Пошук" />, { wrapper: DSProvider });
    expect(screen.getByRole('searchbox', { name: 'Пошук' })).toBeInTheDocument();
  });
});

describe('PromocodeInput', () => {
  it('позначка optional і «Застосувати» з кодом без пробілів', () => {
    const onApply = vi.fn();
    render(<PromocodeInput label="Промокод" defaultValue=" SK-1 " onApply={onApply} />, { wrapper: DSProvider });
    expect(screen.getByText('Необов’язково')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Застосувати' }));
    expect(onApply).toHaveBeenCalledWith('SK-1');
  });

  it('у success кнопки «Застосувати» немає', () => {
    render(<PromocodeInput label="Промокод" defaultValue="SK-1" status="success" />, { wrapper: DSProvider });
    expect(screen.queryByRole('button', { name: 'Застосувати' })).toBeNull();
  });
});

describe('AmountInput', () => {
  it('валюта праворуч і без кнопки очищення', () => {
    render(<AmountInput label="Сума" defaultValue="100" currency="UAH" />, { wrapper: DSProvider });
    expect(screen.getByText('UAH')).toBeInTheDocument();
    expect(screen.getByLabelText('Сума')).toHaveAttribute('inputmode', 'decimal');
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('PhoneInput', () => {
  it('вибір країни ліворуч і поле tel', () => {
    render(<PhoneInput label="Телефон" countries={[{ value: 'ua', label: 'Україна', country: 'ukraine', hint: '+380' }]} defaultCountry="ua" />, {
      wrapper: DSProvider,
    });
    expect(screen.getByLabelText('Телефон')).toHaveAttribute('type', 'tel');
    expect(screen.getByRole('combobox', { name: /Країна/ })).toBeInTheDocument();
  });
});
