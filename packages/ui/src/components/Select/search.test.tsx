import { act, fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { MultiSelect } from './MultiSelect';
import { Select } from './Select';

const options = [
  { value: 'ua', label: 'Україна' },
  { value: 'pl', label: 'Польща' },
  { value: 'de', label: 'Німеччина' },
];

describe('пошук у списку Select', () => {
  it('фільтрує рядки, а Enter вибирає перший знайдений', () => {
    const onChange = vi.fn();
    render(<Select label="Країна" options={options} searchable onChange={onChange} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('combobox', { name: 'Країна' }));
    const search = screen.getByRole('combobox', { name: 'Пошук у списку' });
    fireEvent.change(search, { target: { value: 'поль' } });
    expect(screen.getAllByRole('option')).toHaveLength(1);
    fireEvent.keyDown(search, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('pl');
  });

  it('порожній стан, коли нічого не знайдено', () => {
    render(<Select label="Країна" options={options} searchable />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('combobox', { name: 'Країна' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Пошук у списку' }), { target: { value: 'xyz' } });
    expect(screen.queryAllByRole('option')).toHaveLength(0);
    expect(screen.getByRole('status')).toHaveTextContent('Нічого не знайдено');
  });

  it('MultiSelect: підпис під пошуком і позначки серед знайденого', () => {
    const onChange = vi.fn();
    render(<MultiSelect label="Країни" options={options} searchable hint="Виберіть до 3 країн" onChange={onChange} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('combobox', { name: 'Країни' }));
    expect(screen.getByText('Виберіть до 3 країн')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Пошук у списку' }), { target: { value: 'нім' } });
    fireEvent.click(screen.getByRole('option', { name: 'Німеччина' }));
    act(() => screen.getByRole('button', { name: 'Застосувати' }).click());
    expect(onChange).toHaveBeenCalledWith(['de']);
  });
});
