import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { BonusBanner } from './BonusBanner';

/** jsdom не вміє matchMedia: desktop — ширина від md, mobile — вужче. */
const viewport = (desktop: boolean) =>
  vi.stubGlobal('matchMedia', () => ({ matches: desktop, addEventListener: () => {}, removeEventListener: () => {} }));

describe('BonusBanner', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('показує заголовок і опис, графіка декоративна', () => {
    render(<BonusBanner title="Get 5.00 EUR bonus" description="Confirm your contacts." />, { wrapper: DSProvider });
    expect(screen.getByText('Get 5.00 EUR bonus')).toBeInTheDocument();
    expect(screen.getByText('Confirm your contacts.')).toBeInTheDocument();
    expect(screen.getByRole('presentation')).toHaveAttribute('alt', '');
  });

  it('дія без href — кнопка, що відкриває діалог', () => {
    const onClick = vi.fn();
    render(<BonusBanner title="T" description="D" action={{ label: 'Details', onClick, opensDialog: true }} />, { wrapper: DSProvider });
    const button = screen.getByRole('button', { name: 'Details' });
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('дія з href — посилання', () => {
    render(<BonusBanner title="T" action={{ label: 'Rules', href: '#rules' }} />, { wrapper: DSProvider });
    expect(screen.getByRole('link', { name: 'Rules' })).toHaveAttribute('href', '#rules');
  });

  it('desktop: «i» показує деталі в підказці при фокусі', () => {
    viewport(true);
    render(<BonusBanner title="T" info="Make a deposit to claim it." infoTitle="Bonus details" />, { wrapper: DSProvider });
    const button = screen.getByRole('button', { name: 'Bonus details' });
    expect(screen.queryByText('Make a deposit to claim it.')).not.toBeInTheDocument();
    fireEvent.focus(button);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Make a deposit to claim it.');
  });

  it('mobile: «i» відкриває bottom sheet із заголовком і «Закрити»', () => {
    viewport(false);
    const { container } = render(<BonusBanner title="T" info="Make a deposit to claim it." infoTitle="Bonus details" />, { wrapper: DSProvider });
    const dialog = container.ownerDocument.querySelector('dialog')!;
    expect(dialog).not.toHaveAttribute('open');
    fireEvent.click(screen.getByRole('button', { name: 'Bonus details' }));
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveAccessibleName('Bonus details');
    expect(screen.getByText('Make a deposit to claim it.')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Закрити' }).at(-1)!);
    expect(dialog).not.toHaveAttribute('open');
  });
});
