import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { DocumentUpload } from './DocumentUpload';

const guides = [
  { value: 'deposit', label: 'Для депозиту', text: <p>Текст депозиту</p>, details: <ul><li>Назва банку</li></ul> },
  { value: 'withdraw', label: 'Для виведення', text: <p>Текст виведення</p> },
];

describe('DocumentUpload', () => {
  it('вкладки перемикають інструкцію', () => {
    render(<DocumentUpload title="Виписка" guides={guides} upload={{}} />, { wrapper: DSProvider });
    expect(screen.getByText('Текст депозиту')).toBeVisible();
    fireEvent.click(screen.getByRole('tab', { name: 'Для виведення' }));
    expect(screen.getByText('Текст виведення')).toBeVisible();
    expect(screen.queryByText('Текст депозиту')).not.toBeInTheDocument();
  });

  it('collapsible ховає подробиці під «Детальніше»', () => {
    render(<DocumentUpload title="Виписка" guides={guides} collapsible upload={{}} />, { wrapper: DSProvider });
    expect(screen.getByText('Назва банку')).not.toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Детальніше' }));
    expect(screen.getByText('Назва банку')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Згорнути' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('кнопка доступна, лише коли всі файли завантажено успішно', () => {
    const guide = { text: <p>Текст</p> };
    const front = { file: { name: 'front.jpg', status: 'success' as const } };
    const { rerender } = render(<DocumentUpload title="ID" guide={guide} upload={[front, { file: { name: 'back.jpg', status: 'loading' } }]} onSubmit={() => {}} />, {
      wrapper: DSProvider,
    });
    expect(screen.getByRole('button', { name: 'Надіслати документ' })).toBeDisabled();
    rerender(<DocumentUpload title="ID" guide={guide} upload={[front, { file: { name: 'back.jpg', status: 'success' } }]} onSubmit={() => {}} />);
    expect(screen.getByRole('button', { name: 'Надіслати документ' })).toBeEnabled();
  });
});
