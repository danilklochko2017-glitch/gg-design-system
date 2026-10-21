import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import type { ListOption } from './listbox';
import { MultiSelect } from './MultiSelect';

const options: ListOption[] = [
  { value: 'a', label: 'Футбол' },
  { value: 'b', label: 'Теніс' },
  { value: 'c', label: 'MMA', disabled: true },
  { value: 'd', label: 'Хокей' },
];

const setup = (props: Partial<Parameters<typeof MultiSelect>[0]> = {}) => {
  const onChange = vi.fn();
  render(<MultiSelect label="Спорт" placeholder="Оберіть" options={options} onChange={onChange} {...props} />, { wrapper: DSProvider });
  return { combobox: screen.getByRole('combobox', { name: 'Спорт' }), onChange };
};

describe('MultiSelect', () => {
  it('позначки зберігаються лише кнопкою «Застосувати», у порядку списку', () => {
    const { combobox, onChange } = setup();
    fireEvent.click(combobox);
    expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
    fireEvent.click(screen.getByRole('option', { name: 'Хокей' }));
    fireEvent.click(screen.getByRole('option', { name: 'Футбол' }));
    expect(screen.getByRole('option', { name: 'Футбол' })).toHaveAttribute('aria-selected', 'true');
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Застосувати' }));
    expect(onChange).toHaveBeenCalledWith(['a', 'd']);
    expect(combobox).toHaveTextContent('2Футбол, Хокей');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('Escape скасовує чернетку', () => {
    const { combobox, onChange } = setup({ defaultValue: ['a'] });
    fireEvent.click(combobox);
    fireEvent.click(screen.getByRole('option', { name: 'Теніс' }));
    fireEvent.keyDown(combobox, { key: 'Escape' });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(combobox);
    expect(screen.getByRole('option', { name: 'Теніс' })).toHaveAttribute('aria-selected', 'false');
  });

  it('Space позначає з клавіатури і не закриває список', () => {
    const { combobox } = setup();
    fireEvent.keyDown(combobox, { key: 'ArrowDown' });
    fireEvent.keyDown(combobox, { key: ' ' });
    expect(screen.getByRole('option', { name: 'Футбол' })).toHaveAttribute('aria-selected', 'true');
    expect(combobox).toHaveAttribute('aria-expanded', 'true');
  });

  it('«Скинути» знімає всі позначки', () => {
    const { combobox, onChange } = setup({ defaultValue: ['a', 'b'] });
    fireEvent.click(combobox);
    fireEvent.click(screen.getByRole('button', { name: 'Скинути' }));
    fireEvent.click(screen.getByRole('button', { name: 'Застосувати' }));
    expect(onChange).toHaveBeenCalledWith([]);
    expect(combobox).toHaveTextContent('Оберіть');
  });

  it('disabled-опцію не можна позначити', () => {
    const { combobox } = setup();
    fireEvent.click(combobox);
    fireEvent.click(screen.getByRole('option', { name: 'MMA' }));
    expect(screen.getByRole('option', { name: 'MMA' })).toHaveAttribute('aria-selected', 'false');
  });
});
