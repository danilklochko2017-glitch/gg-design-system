import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Chip, SplitChip } from '../Chip/Chip';
import { ChipGroup } from './ChipGroup';

describe('ChipGroup', () => {
  it('група з назвою і кнопкою «ще» без aria-pressed', () => {
    const onMore = vi.fn();
    render(
      <ChipGroup aria-label="Види спорту" onMore={onMore}>
        <Chip label="Футбол" />
      </ChipGroup>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('group', { name: 'Види спорту' })).toBeInTheDocument();
    const more = screen.getByRole('button', { name: 'Усі фільтри' });
    expect(more).not.toHaveAttribute('aria-pressed');
    fireEvent.click(more);
    expect(onMore).toHaveBeenCalledOnce();
  });

  it('fill — без кнопки «ще»', () => {
    render(
      <ChipGroup aria-label="Ринки" fill onMore={() => {}}>
        <Chip label="1X2" />
      </ChipGroup>,
      { wrapper: DSProvider },
    );
    expect(screen.queryByRole('button', { name: 'Усі фільтри' })).not.toBeInTheDocument();
  });
});

describe('SplitChip', () => {
  it('повідомляє стан меню через aria-expanded', () => {
    const { rerender } = render(<SplitChip label="Сьогодні" />, { wrapper: DSProvider });
    const chip = screen.getByRole('button', { name: 'Сьогодні' });
    expect(chip).toHaveAttribute('aria-expanded', 'false');
    expect(chip).toHaveAttribute('aria-haspopup', 'true');
    rerender(<SplitChip label="Сьогодні" open />);
    expect(chip).toHaveAttribute('aria-expanded', 'true');
  });
});
