import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Footer } from './Footer';

describe('Footer', () => {
  it('блоки з’являються лише з даними', () => {
    render(<Footer links={[{ title: 'Інформація', links: [{ label: 'Про нас', href: '/about' }] }]} />, { wrapper: DSProvider });
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Інформація' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Про нас' })).toHaveAttribute('href', '/about');
    expect(screen.queryByRole('link', { name: 'GGBET — на головну' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Читати більше' })).not.toBeInTheDocument();
  });

  it('SEO-текст розгортається кнопкою з aria-expanded', () => {
    render(<Footer showLogo about={<p>Текст про GGBET</p>} />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: 'GGBET — на головну' })).toBeInTheDocument();
    const toggle = screen.getByRole('button', { name: 'Читати більше' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(screen.getByRole('button', { name: 'Згорнути' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('підтримка: пошта й кожен телефон — посилання, застосунки, партнери', () => {
    render(
      <Footer support={{ email: 'support@ggbet.ua', phones: ['+380 44 000-00-01', '+380 44 000-00-02'], appStore: '#ios', googlePlay: '#android', partnersEmail: 'pr@ggbet.ua' }} />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('link', { name: 'support@ggbet.ua' })).toHaveAttribute('href', 'mailto:support@ggbet.ua');
    expect(screen.getByRole('link', { name: '+380 44 000-00-01' })).toHaveAttribute('href', 'tel:+380440000001');
    expect(screen.getByRole('link', { name: '+380 44 000-00-02' })).toHaveAttribute('href', 'tel:+380440000002');
    expect(screen.getAllByRole('link', { name: /App Store|Google Play/ })).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'pr@ggbet.ua' })).toHaveAttribute('href', 'mailto:pr@ggbet.ua');
  });

  it('телефон із дужками — чистий номер у tel:, логотипи — з назвами', () => {
    render(<Footer support={{ phones: ['+380 (44) 000-00-01'] }} payments={[{ src: 'visa.svg', alt: 'Visa' }]} />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: '+380 (44) 000-00-01' })).toHaveAttribute('href', 'tel:+380440000001');
    expect(screen.getByRole('list', { name: 'Способи оплати' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Visa' })).toBeInTheDocument();
  });
});
