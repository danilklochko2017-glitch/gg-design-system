import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ProviderCard } from '../ProviderCard/ProviderCard';
import { ExpressCard } from './ExpressCard';

const selections = ['A', 'B', 'C', 'D'].map((t) => ({ title: `Pick ${t}`, odds: '1.10', event: 'X vs Y', date: 'Today' }));

describe('ExpressCard', () => {
  it('логотип турніру — лише в type=cross; mono без логотипів', () => {
    const withLogo = selections.slice(0, 2).map((s) => ({ ...s, logo: <img src="x.png" alt="" data-testid="logo" /> }));
    const { rerender } = render(<ExpressCard type="cross" title="Football" selections={withLogo} total="2.00" />, { wrapper: DSProvider });
    expect(screen.getAllByTestId('logo')).toHaveLength(2);
    rerender(<ExpressCard type="mono" title="Football" selections={withLogo} total="2.00" />);
    expect(screen.queryByTestId('logo')).not.toBeInTheDocument();
  });

  it('понад видимі — «Show more» розгортає, «Add to coupon» з коефіцієнтом', () => {
    const onAdd = vi.fn();
    render(<ExpressCard title="Football" selections={selections} visible={2} total="3.51" onAdd={onAdd} />, { wrapper: DSProvider });
    expect(screen.queryByText('Pick C')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getByText('Pick D')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Hide' })).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(screen.getByRole('button', { name: /Add to coupon - 3.51/ }));
    expect(onAdd).toHaveBeenCalledOnce();
  });
});

describe('ExpressCard буст', () => {
  it('без тексту кнопки — назва з addAriaLabel, старий коефіцієнт закреслено', () => {
    render(<ExpressCard title="Football" selections={selections.slice(0, 1)} oldTotal="4.22" total="4.64" addLabel={null} addAriaLabel="Add to betslip, odds 4.64" />, {
      wrapper: DSProvider,
    });
    const button = screen.getByRole('button', { name: 'Add to betslip, odds 4.64' });
    expect(button.querySelector('s')).toHaveTextContent('4.22');
  });
});

describe('ProviderCard', () => {
  it('посилання з назвою; selected — aria-current; disabled — без href', () => {
    render(
      <>
        <ProviderCard href="/p/evo" logo="evo.png" name="Evolution" selected />
        <ProviderCard href="/p/ezugi" logo="ezugi.png" name="Ezugi" disabled />
      </>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('link', { name: 'Evolution' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByLabelText('Ezugi')).not.toHaveAttribute('href');
  });
});
