import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ActionGroup } from '../ActionGroup/ActionGroup';
import { BottomSheet, Modal } from './Modal';

const renderModal = (open = true) => {
  const onClose = vi.fn();
  const utils = render(
    <Modal open={open} onClose={onClose} title="Вийти з акаунта?" actions={<ActionGroup primary={{ label: 'Вийти' }} />}>
      Текст
    </Modal>,
    { wrapper: DSProvider },
  );
  // jsdom не завжди вміє showModal, тож dialog шукаємо без перевірки видимості.
  const dialog = utils.container.ownerDocument.querySelector('dialog')!;
  return { ...utils, onClose, dialog };
};

describe('Modal', () => {
  it('названий заголовком і показує вміст та кнопки', () => {
    const { dialog } = renderModal();
    expect(dialog).toHaveAttribute('open');
    expect(dialog).toHaveAccessibleName('Вийти з акаунта?');
    expect(screen.getByText('Текст')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Вийти' })).toBeInTheDocument();
  });

  it('закритий — без вмісту', () => {
    const { dialog } = renderModal(false);
    expect(dialog).not.toHaveAttribute('open');
    expect(screen.queryByText('Текст')).not.toBeInTheDocument();
  });

  it('закривається кнопкою ✕, Escape і кліком по затемненню', () => {
    const { dialog, onClose } = renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Закрити' }));
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    fireEvent.click(dialog);
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('клік усередині вікна не закриває', () => {
    const { onClose } = renderModal();
    fireEvent.click(screen.getByText('Текст'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('поки відкрита, сторінка не прокручується', () => {
    const { rerender, onClose } = renderModal();
    expect(document.documentElement.style.overflowY).toBe('hidden');
    rerender(<Modal open={false} onClose={onClose} title="Т" />);
    expect(document.documentElement.style.overflowY).toBe('');
  });

  it('після закриття повертає власний overflow-y сторінки', () => {
    const root = document.documentElement;
    root.style.overflowY = 'scroll';
    const { rerender, onClose } = renderModal();
    expect(root.style.overflowY).toBe('hidden');
    rerender(<Modal open={false} onClose={onClose} title="Т" />);
    expect(root.style.overflowY).toBe('scroll');
    root.style.overflowY = '';
  });

  it('ширину зниклої смуги прокрутки віддає відступом праворуч — сторінка не смикається', () => {
    // jsdom не рахує ширину: зі смугою — 1009, без неї (overflow: hidden) — 1024, тобто смуга 15.
    const root = document.documentElement;
    vi.spyOn(root, 'clientWidth', 'get').mockImplementation(() => (root.style.overflowY === 'hidden' ? 1024 : 1009));
    const { rerender, onClose } = renderModal();
    expect(root.style.paddingRight).toBe('15px');
    rerender(<Modal open={false} onClose={onClose} title="Т" />);
    expect(root.style.paddingRight).toBe('');
    vi.restoreAllMocks();
  });

  it('місце під смугу зарезервовано (scrollbar-gutter: stable) — ширина не змінилась, відступу немає', () => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(1009);
    renderModal();
    expect(document.documentElement.style.paddingRight).toBe('');
    vi.restoreAllMocks();
  });
});

describe('Modal із зображенням', () => {
  const media = (mediaHug?: boolean) => {
    render(
      <Modal open onClose={() => {}} title="Bonus conditions met!" media={<img data-testid="art" alt="" />} mediaSize="large" mediaHug={mediaHug} />,
      { wrapper: DSProvider },
    );
    return getComputedStyle(screen.getByTestId('art').parentElement!);
  };

  it('large-image — слот фіксованої висоти', () => {
    expect(media().height).not.toBe('auto');
  });

  it('mediaHug — слот за висотою вмісту, з відступом зверху під ✕', () => {
    const slot = media(true);
    expect(slot.height).toBe('auto');
    expect(slot.paddingTop).not.toBe('0px');
  });
});

describe('Modal без заголовка (type=custom)', () => {
  it('без шапки, лише вміст', () => {
    render(
      <Modal open onClose={() => {}}>
        Вміст
      </Modal>,
      { wrapper: DSProvider },
    );
    expect(screen.getByText('Вміст')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Закрити' })).not.toBeInTheDocument();
  });
});

describe('BottomSheet', () => {
  it('як Modal, плюс смужка drag-handle; свайп униз закриває', () => {
    const onClose = vi.fn();
    const { container } = render(
      <BottomSheet open onClose={onClose} title="Шторка">
        Вміст
      </BottomSheet>,
      { wrapper: DSProvider },
    );
    expect(container.ownerDocument.querySelector('dialog')).toHaveAccessibleName('Шторка');
    const handle = container.ownerDocument.querySelector('dialog [aria-hidden="true"]')!;
    handle.setPointerCapture = () => {};
    fireEvent.pointerDown(handle, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientY: 200, pointerId: 1 });
    fireEvent.pointerUp(handle, { clientY: 200, pointerId: 1 });
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('ActionGroup', () => {
  it('кнопки в DOM за важливістю: primary, secondary, tertiary', () => {
    render(<ActionGroup primary={{ label: 'А' }} secondary={{ label: 'Б' }} tertiary={{ label: 'В' }} />, { wrapper: DSProvider });
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['А', 'Б', 'В']);
  });
});
