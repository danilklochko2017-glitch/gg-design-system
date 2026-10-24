import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { PaymentMethodCard } from './PaymentMethodCard';

const base = { logo: <svg />, methodName: 'Visa', number: '1234 **** **** 5678' };

describe('PaymentMethodCard', () => {
  it('verify — кнопка «Підтвердити метод», картка названа методом', () => {
    const onVerify = vi.fn();
    render(<PaymentMethodCard {...base} onVerify={onVerify} />, { wrapper: DSProvider });
    expect(screen.getByRole('group', { name: 'Visa' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Підтвердити метод' }));
    expect(onVerify).toHaveBeenCalledOnce();
  });

  it('try-again — «Підтвердити знову»; статуси — бейдж без кнопки', () => {
    const { rerender } = render(<PaymentMethodCard {...base} status="try-again" />, { wrapper: DSProvider });
    expect(screen.getByRole('button', { name: 'Підтвердити знову' })).toBeInTheDocument();
    rerender(<PaymentMethodCard {...base} status="approved" />);
    expect(screen.getByText('Підтверджено')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('меню ⋯ лише з обробником', () => {
    const onMenuClick = vi.fn();
    const { rerender } = render(<PaymentMethodCard {...base} status="verifying" />, { wrapper: DSProvider });
    expect(screen.queryByRole('button', { name: 'Дії з методом' })).not.toBeInTheDocument();
    rerender(<PaymentMethodCard {...base} status="verifying" onMenuClick={onMenuClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Дії з методом' }));
    expect(onMenuClick).toHaveBeenCalledOnce();
  });
});

describe('PaymentMethodCard — меню', () => {
  it('menuItems — кнопка ⋯ відкриває ContextMenu з пунктами', () => {
    const onSelect = vi.fn();
    render(<PaymentMethodCard {...base} menuItems={[{ label: 'Чому ми просимо документи?', onSelect }]} />, { wrapper: DSProvider });
    fireEvent.click(screen.getByRole('button', { name: 'Дії з методом' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Чому ми просимо документи?' }));
    expect(onSelect).toHaveBeenCalledOnce();
  });
});
