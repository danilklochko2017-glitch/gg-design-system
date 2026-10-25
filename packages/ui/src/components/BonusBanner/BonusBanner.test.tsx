import { fireEvent, render, screen, within } from '@testing-library/react';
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

describe('BonusBanner — кнопка банера', () => {
  it('кнопка відкриває діалог і викликає onClick', () => {
    const onClick = vi.fn();
    render(<BonusBanner title="T" button={{ label: 'Підтвердити', opensDialog: true, onClick }} />, { wrapper: DSProvider });
    const button = screen.getByRole('button', { name: 'Підтвердити' });
    expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('вид і розмір кнопки — з пропсів, типово primary lg', () => {
    const { rerender } = render(<BonusBanner title="T" button={{ label: 'Підтвердити' }} />, { wrapper: DSProvider });
    const primaryLg = screen.getByRole('button', { name: 'Підтвердити' }).className;
    rerender(<BonusBanner title="T" button={{ label: 'Підтвердити', variant: 'outline-orange', size: 'md' }} />);
    expect(screen.getByRole('button', { name: 'Підтвердити' }).className).not.toBe(primaryLg);
  });

  it('умови — список бейджів під описом, по порядку, з назвою для скринрідера', () => {
    render(
      <BonusBanner
        title="Get 5.00 EUR bonus"
        description="Confirm your contacts and make a deposit to claim it."
        stepsLabel="Bonus conditions"
        steps={[
          { label: 'Phone confirmed', done: true },
          { label: 'Email', done: false },
          { label: 'Deposit', done: false },
        ]}
      />,
      { wrapper: DSProvider },
    );
    const list = screen.getByRole('list', { name: 'Bonus conditions' });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((li) => li.textContent)).toEqual(['Phone confirmed', 'Email', 'Deposit']);
    const description = screen.getByText('Confirm your contacts and make a deposit to claim it.');
    expect(description.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('на mobile кнопка банера — md на всю ширину, на desktop — заданий розмір', () => {
    viewport(false);
    const { unmount } = render(<BonusBanner title="T" button={{ label: 'Confirm phone', size: 'xl' }} />, { wrapper: DSProvider });
    const mobile = getComputedStyle(screen.getByRole('button', { name: 'Confirm phone' }));
    expect(mobile.height).toBe('var(--size-32)');
    expect(mobile.width).toBe('100%');
    unmount();
    viewport(true);
    render(<BonusBanner title="T" button={{ label: 'Confirm email', size: 'xl' }} />, { wrapper: DSProvider });
    const desktop = getComputedStyle(screen.getByRole('button', { name: 'Confirm email' }));
    expect(desktop.height).not.toBe('var(--size-32)');
    expect(desktop.width).not.toBe('100%');
  });
});
