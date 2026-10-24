import { act, fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Modal } from '../Modal/Modal';
import { Tooltip } from './Tooltip';

const renderTooltip = () =>
  render(
    <Tooltip content="Скопійовано">
      <button type="button">Копіювати</button>
    </Tooltip>,
    { wrapper: DSProvider },
  );

describe('Tooltip', () => {
  it('з’являється при фокусі й описує елемент через aria-describedby', () => {
    renderTooltip();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    act(() => screen.getByRole('button').focus());
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Скопійовано');
    expect(screen.getByRole('button', { name: 'Копіювати' })).toHaveAttribute('aria-describedby', tooltip.id);
  });

  it('закривається Escape', () => {
    renderTooltip();
    act(() => screen.getByRole('button').focus());
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('не зникає, поки курсор переходить з елемента на підказку', () => {
    vi.useFakeTimers();
    renderTooltip();
    const trigger = screen.getByRole('button').parentElement!;
    fireEvent.pointerEnter(trigger);
    const tooltip = screen.getByRole('tooltip');
    fireEvent.pointerLeave(trigger);
    fireEvent.pointerEnter(tooltip);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    fireEvent.pointerLeave(tooltip);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe('Tooltip на mobile (вужче md)', () => {
  beforeEach(() => vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} })));
  afterEach(() => vi.unstubAllGlobals());

  it('тап відкриває bottom sheet із тим самим текстом; «Закрити» закриває', () => {
    render(
      <Tooltip content="Податок утримується з виграшу.">
        <button type="button" aria-label="Як рахується податок">i</button>
      </Tooltip>,
      { wrapper: DSProvider },
    );
    const dialog = document.querySelector('dialog')!;
    expect(dialog).not.toHaveAttribute('open');
    const trigger = screen.getByRole('button', { name: 'Як рахується податок' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    fireEvent.click(trigger);
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveAccessibleName('Як рахується податок');
    expect(screen.getByText('Податок утримується з виграшу.')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Закрити' }).at(-1)!);
    expect(dialog).not.toHaveAttribute('open');
  });

  it('у елемента своя дія — тап виконує її, bottom sheet немає', () => {
    const onClick = vi.fn();
    render(
      <Tooltip content="Що буде, якщо не підтвердити">
        <button type="button" aria-label="Що буде, якщо не підтвердити" onClick={onClick}>
          i
        </button>
      </Tooltip>,
      { wrapper: DSProvider },
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
    expect(document.querySelector('dialog')).toBeNull();
  });

  it('усередині модалки — вкладений екран того ж вікна з «назад», а не друга модалка', () => {
    render(
      <Modal open onClose={() => {}} title="Умови виведення" closeLabel="Закрити" backLabel="Назад">
        Текст умов
        <Tooltip content="Податок утримується з виграшу.">
          <button type="button" aria-label="Як рахується податок">i</button>
        </Tooltip>
      </Modal>,
      { wrapper: DSProvider },
    );
    expect(document.querySelectorAll('dialog')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Як рахується податок' }));
    const dialog = document.querySelector('dialog')!;
    expect(dialog).toHaveAccessibleName('Як рахується податок');
    expect(screen.getByText('Податок утримується з виграшу.')).toBeInTheDocument();
    expect(screen.queryByText('Текст умов')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Назад' }));
    expect(dialog).toHaveAccessibleName('Умови виведення');
    expect(screen.getByText('Текст умов')).toBeInTheDocument();
  });
});
