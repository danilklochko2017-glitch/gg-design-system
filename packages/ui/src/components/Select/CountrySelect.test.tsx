import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { CountrySelect, type CountryOption } from './CountrySelect';

const options: CountryOption[] = [
  { value: 'uk', label: 'Українська', country: 'ukraine', hint: 'UA' },
  { value: 'en', label: 'English', country: 'greatbritain', hint: 'EN' },
];

describe('CountrySelect', () => {
  it('скринрідер чує назву поля і вибране значення, хоча на екрані лише прапор', () => {
    render(<CountrySelect aria-label="Мова" options={options} defaultValue="uk" />, { wrapper: DSProvider });
    const combobox = screen.getByRole('combobox', { name: 'Мова' });
    expect(combobox).toHaveTextContent('Українська');
    expect(combobox.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('вибір мови', () => {
    const onChange = vi.fn();
    render(<CountrySelect aria-label="Мова" options={options} defaultValue="uk" onChange={onChange} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('option', { name: /English/ })).toHaveTextContent('EN');
    fireEvent.click(screen.getByRole('option', { name: /English/ }));
    expect(onChange).toHaveBeenCalledWith('en');
    expect(screen.getByRole('combobox')).toHaveTextContent('English');
  });
});
