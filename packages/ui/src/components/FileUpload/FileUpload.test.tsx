import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { FileUpload } from './FileUpload';

const pdf = new File(['%PDF'], 'statement.pdf', { type: 'application/pdf' });

describe('FileUpload', () => {
  it('вибір файлу кнопкою й перетягуванням передає файл', () => {
    const onSelect = vi.fn();
    const { container } = render(<FileUpload onSelect={onSelect} />, { wrapper: DSProvider });
    const input = container.querySelector('input[type=file]')!;
    expect(input).toHaveAccessibleDescription('Формати: jpg, jpeg, png, pdf. Розмір — до 5 МБ');
    fireEvent.change(input, { target: { files: [pdf] } });
    fireEvent.drop(input.closest('label')!, { dataTransfer: { files: [pdf] } });
    expect(onSelect).toHaveBeenCalledTimes(2);
    expect(onSelect).toHaveBeenCalledWith(pdf);
  });

  it('недоступне поле не приймає перетягнутий файл', () => {
    const onSelect = vi.fn();
    const { container } = render(<FileUpload disabled onSelect={onSelect} />, { wrapper: DSProvider });
    fireEvent.drop(container.querySelector('label')!, { dataTransfer: { files: [pdf] } });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('стани файлу: завантаження, успіх, помилка й видалення', () => {
    const onDelete = vi.fn();
    const { rerender } = render(<FileUpload file={{ name: 'statement.pdf', status: 'loading' }} onDelete={onDelete} />, { wrapper: DSProvider });
    expect(screen.getByText('statement.pdf').closest('[aria-busy]')).toHaveAttribute('aria-busy', 'true');
    rerender(<FileUpload file={{ name: 'statement.pdf', status: 'success' }} onDelete={onDelete} />);
    expect(screen.getByRole('status')).toHaveTextContent('Успішно завантажено');
    rerender(<FileUpload file={{ name: 'statement.pdf', status: 'error', message: 'Файл більший за 5 МБ.' }} onDelete={onDelete} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Файл більший за 5 МБ.');
    fireEvent.click(screen.getByRole('button', { name: 'Видалити файл statement.pdf' }));
    expect(onDelete).toHaveBeenCalledOnce();
  });
});
