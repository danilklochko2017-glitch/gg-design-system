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

  it('код країни в полі, номер за маскою, маска — підказкою; повний номер — без коду', () => {
    const onValueChange = vi.fn();
    render(<PhoneInput label="Телефон" countries={[{ value: 'ua', label: 'Україна', country: 'ukraine', hint: '+380' }]} defaultCountry="ua" onValueChange={onValueChange} />, {
      wrapper: DSProvider,
    });
    const field = screen.getByLabelText('Телефон') as HTMLInputElement;
    expect(screen.getByText('+380')).toBeInTheDocument();
    expect(field).toHaveAttribute('placeholder', '(XX) XXX-XXXX');
    fireEvent.change(field, { target: { value: '671234567' } });
    expect(field.value).toBe('(67) 123-4567');
    expect(onValueChange).toHaveBeenLastCalledWith('(67) 123-4567', '671234567');
    fireEvent.change(field, { target: { value: '+380 50 765 43 21' } });
    expect(field.value).toBe('(50) 765-4321');
    fireEvent.change(field, { target: { value: '0671234567' } });
    expect(field.value).toBe('(67) 123-4567');
    fireEvent.change(field, { target: { value: '06' } });
    expect(field.value).toBe('(06');
  });

  it('Індія: прапор і маска на 10 цифр', () => {
    render(<PhoneInput label="Телефон" countries={[{ value: 'in', label: 'India', country: 'india', hint: '+91' }]} defaultCountry="in" />, {
      wrapper: DSProvider,
    });
    const field = screen.getByLabelText('Телефон') as HTMLInputElement;
    expect(screen.getByText('+91')).toBeInTheDocument();
    expect(field).toHaveAttribute('placeholder', '(XX) XXX XXXXX');
    fireEvent.change(field, { target: { value: '9876543210' } });
    expect(field.value).toBe('(98) 765 43210');
  });

  it('Міжнародний номер (world): без коду й маски — «+» і до 15 цифр', () => {
    const onValueChange = vi.fn();
    render(
      <PhoneInput
        label="Телефон"
        countries={[{ value: 'intl', label: 'International', country: 'world' }, { value: 'ua', label: 'Україна', country: 'ukraine', hint: '+380' }]}
        defaultCountry="intl"
        onValueChange={onValueChange}
      />,
      { wrapper: DSProvider },
    );
    const field = screen.getByLabelText('Телефон') as HTMLInputElement;
    expect(screen.queryByText('+380')).not.toBeInTheDocument();
    expect(field).toHaveAttribute('placeholder', '+XXX XXXXXXXXX');
    expect(field).toHaveAttribute('autocomplete', 'tel');
    fireEvent.change(field, { target: { value: '+1 (202) 555-0123' } });
    expect(field.value).toBe('+12025550123');
    expect(onValueChange).toHaveBeenLastCalledWith('+12025550123', '12025550123');
    fireEvent.change(field, { target: { value: '+1234567890123456789' } });
    expect(field.value).toBe('+123456789012345');
  });
});
