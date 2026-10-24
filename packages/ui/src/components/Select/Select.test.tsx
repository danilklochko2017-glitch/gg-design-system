import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Select, type SelectOption } from './Select';

const options: SelectOption[] = [
  { value: 'uah', label: 'Гривня' },
  { value: 'usd', label: 'Долар' },
  { value: 'pln', label: 'Злотий', disabled: true },
  { value: 'eur', label: 'Євро' },
];

const setup = (props: Partial<Parameters<typeof Select>[0]> = {}) => {
  const onChange = vi.fn();
  render(<Select label="Валюта" placeholder="Оберіть" options={options} onChange={onChange} {...props} />, { wrapper: DSProvider });
  return { combobox: screen.getByRole('combobox', { name: 'Валюта' }), onChange };
};

describe('Select', () => {
  it('типово закритий і показує placeholder', () => {
    const { combobox } = setup();
    expect(combobox).toHaveAttribute('aria-expanded', 'false');
    expect(combobox).toHaveTextContent('Оберіть');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('іконка варіанта — у рядку списку й у полі для вибраного', () => {
    const withIcons: SelectOption[] = [
      { value: 'eur', label: 'EUR', icon: <svg data-testid="icon-eur" /> },
      { value: 'uah', label: 'UAH', icon: <svg data-testid="icon-uah" /> },
    ];
    const { combobox } = setup({ options: withIcons, defaultValue: 'eur' });
    expect(screen.getByTestId('icon-eur')).toBeInTheDocument();
    fireEvent.click(combobox);
    expect(screen.getByRole('option', { name: 'UAH' })).toContainElement(screen.getByTestId('icon-uah'));
  });

  it('вибір мишею', () => {
    const { combobox, onChange } = setup();
    fireEvent.click(combobox);
    fireEvent.click(screen.getByRole('option', { name: 'Долар' }));
    expect(onChange).toHaveBeenCalledWith('usd');
    expect(combobox).toHaveTextContent('Долар');
    expect(screen.queryByRole('listbox')).toBeNull();
  });

  it('клавіатура: стрілки пропускають disabled, Enter вибирає', () => {
    const { combobox, onChange } = setup({ defaultValue: 'usd' });
    fireEvent.keyDown(combobox, { key: 'ArrowDown' });
    expect(combobox).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('option', { name: 'Долар' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(combobox, { key: 'ArrowDown' });
    expect(combobox.getAttribute('aria-activedescendant')).toBe(screen.getByRole('option', { name: 'Євро' }).id);
    fireEvent.keyDown(combobox, { key: 'Enter' });
    expect(onChange).toHaveBeenCalledWith('eur');
  });

  it('Escape закриває без вибору', () => {
    const { combobox, onChange } = setup();
    fireEvent.keyDown(combobox, { key: 'Enter' });
    fireEvent.keyDown(combobox, { key: 'ArrowDown' });
    fireEvent.keyDown(combobox, { key: 'Escape' });
    expect(combobox).toHaveAttribute('aria-expanded', 'false');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('пошук за першими літерами', () => {
    const { combobox } = setup();
    fireEvent.keyDown(combobox, { key: 'є' });
    expect(combobox.getAttribute('aria-activedescendant')).toBe(screen.getByRole('option', { name: 'Євро' }).id);
  });

  it('клік по disabled-опції нічого не вибирає', () => {
    const { combobox, onChange } = setup();
    fireEvent.click(combobox);
    fireEvent.click(screen.getByRole('option', { name: 'Злотий' }));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disabled не відкривається і не в порядку Tab', () => {
    const { combobox } = setup({ disabled: true });
    fireEvent.click(combobox);
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(combobox).toHaveAttribute('tabindex', '-1');
  });

  it('помилка: aria-invalid і повідомлення замість підказки', () => {
    const { combobox } = setup({ status: 'error', message: 'Оберіть валюту', helpText: 'Підказка' });
    expect(combobox).toHaveAttribute('aria-invalid', 'true');
    expect(combobox).toHaveAccessibleDescription('Оберіть валюту');
    expect(screen.queryByText('Підказка')).toBeNull();
  });

  it('статус без message фарбує підказку в колір статусу', () => {
    const { combobox } = setup({ status: 'warning', helpText: 'Підказка' });
    expect(combobox).toHaveAccessibleDescription('Підказка');
    const css = Array.from(document.querySelectorAll('style'), (s) => s.textContent).join('');
    expect(css).toContain('color:var(--content-marker-feedback-warning)');
  });

  it('значення йде у форму через прихований input', () => {
    const { container } = render(<Select options={options} name="currency" defaultValue="eur" />, { wrapper: DSProvider });
    expect(container.querySelector('input[name="currency"]')).toHaveValue('eur');
  });
});
