import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { MarketCell } from './MarketCell';
import { MarketGroup } from './MarketGroup';

describe('MarketCell', () => {
  it('вибраний — aria-pressed; натискання передає подію', () => {
    const onClick = vi.fn();
    render(<MarketCell label="1" odds="1.36" state="selected" onClick={onClick} />, { wrapper: DSProvider });
    const cell = screen.getByRole('button', { name: /1\s*1.36/ });
    expect(cell).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(cell);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('win / lose / disabled — лише показ: кнопка вимкнена, текст результату', () => {
    render(
      <>
        <MarketCell label="1" odds="1.36" state="win" />
        <MarketCell label="2" odds="9.12" state="lose" labels={{ lose: 'Програш' }} />
        <MarketCell label="X" odds="4.16" state="disabled" />
      </>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('button', { name: /Win/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Програш/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /X\s*-/ })).toBeDisabled();
  });
});

describe('MarketGroup', () => {
  it('усі комірки ряду й кнопка «+N»', () => {
    const onMore = vi.fn();
    render(
      <MarketGroup
        aria-label="Результат"
        markets={[
          { label: '1', odds: '1.1' },
          { label: '2', odds: '2.2' },
        ]}
        moreLabel="+23"
        moreAriaLabel="Ще 23 ринки"
        onMore={onMore}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('group', { name: 'Результат' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { pressed: false })).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Ще 23 ринки' }));
    expect(onMore).toHaveBeenCalledOnce();
  });
});
