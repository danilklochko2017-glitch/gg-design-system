import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { PageHeader, SectionHeader, TitleField, TournamentTitle } from './PageHeader';

describe('PageHeader', () => {
  it('заголовок h1 і кнопка «назад»', () => {
    const onBack = vi.fn();
    render(<PageHeader title="Акції" layout="center" onBack={onBack} counter={3} />, { wrapper: DSProvider });
    expect(screen.getByRole('heading', { level: 1, name: /Акції/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Назад' }));
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('SectionHeader — h2 з описом, TournamentTitle — h1', () => {
    render(
      <>
        <SectionHeader title="Безпека" description="Опис" />
        <TournamentTitle title="Турнір" />
      </>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Безпека' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Турнір' })).toBeInTheDocument();
  });

  it('TitleField — кнопка «i» з назвою', () => {
    render(<TitleField title="Спосіб оплати" info="Підказка" />, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Докладніше' })).toBeInTheDocument();
  });
});
