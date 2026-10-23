import { act, fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Categorizer } from './Categorizer';

describe('Categorizer', () => {
  it('навігація з вибраною категорією, «Усі» викликає onShowAll', () => {
    const onChange = vi.fn();
    const onShowAll = vi.fn();
    render(
      <Categorizer
        aria-label="Види спорту"
        items={[
          { id: 'f', label: 'Футбол', icon: <svg /> },
          { id: 't', label: 'Теніс', icon: <svg />, live: true },
        ]}
        value="f"
        onChange={onChange}
        onShowAll={onShowAll}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('navigation', { name: 'Види спорту' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Футбол' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /Теніс/ }));
    expect(onChange).toHaveBeenCalledWith('t');
    fireEvent.click(screen.getByRole('button', { name: 'Усі' }));
    expect(onShowAll).toHaveBeenCalledOnce();
  });

  it('категорія, вибрана поза рядом, закріплюється біля «Усі»', () => {
    render(
      <Categorizer aria-label="Спорт" items={[{ id: 'f', label: 'Футбол', icon: <svg /> }]} value="d" selectedItem={{ id: 'd', label: 'Дартс', icon: <svg />, href: '/darts' }} onShowAll={() => {}} />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('link', { name: 'Дартс' })).toHaveAttribute('aria-current', 'page');
  });

  it('вибрана категорія за краєм прокрутки закріплюється, клік повертає ряд до неї', () => {
    // jsdom не має IntersectionObserver: підміняємо й самі кажемо, що пункт вийшов за край.
    let report: (ratio: number) => void = () => {};
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (entries: { intersectionRatio: number }[]) => void) {
          report = (ratio) => cb([{ intersectionRatio: ratio }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<Categorizer aria-label="Спорт" items={[{ id: 'f', label: 'Футбол', icon: <svg /> }, { id: 't', label: 'Теніс', icon: <svg /> }]} value="t" />, { wrapper: DSProvider });
    expect(screen.queryByRole('button', { name: /показати в ряду/ })).not.toBeInTheDocument();
    act(() => report(0));
    fireEvent.click(screen.getByRole('button', { name: 'Теніс: показати в ряду' }));
    expect(scrollIntoView).toHaveBeenCalled();
    act(() => report(1));
    expect(screen.queryByRole('button', { name: /показати в ряду/ })).not.toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
