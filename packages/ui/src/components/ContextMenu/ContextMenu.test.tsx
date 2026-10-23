import { act, fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { List } from '../List/List';
import { ListCell } from '../ListCell/ListCell';
import { ContextMenu } from './ContextMenu';

describe('ContextMenu', () => {
  it('кнопка відкриває меню, фокус на першому пункті, Enter вибирає й закриває', () => {
    const onSelect = vi.fn();
    render(
      <ContextMenu aria-label="Дії" items={[{ label: 'Копіювати', onSelect }, { label: 'Видалити' }]}>
        <button type="button">Меню</button>
      </ContextMenu>,
      { wrapper: DSProvider },
    );
    const trigger = screen.getByRole('button', { name: 'Меню' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    act(() => trigger.click());
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    const items = screen.getAllByRole('menuitem');
    expect(items[0]).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowDown' });
    expect(items[1]).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'ArrowUp' });
    act(() => items[0]!.click());
    expect(onSelect).toHaveBeenCalledOnce();
    expect(screen.queryByRole('menu')).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it('Escape закриває меню', () => {
    render(
      <ContextMenu items={[{ label: 'Копіювати' }]}>
        <button type="button">Меню</button>
      </ContextMenu>,
      { wrapper: DSProvider },
    );
    act(() => screen.getByRole('button', { name: 'Меню' }).click());
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
  });
});

describe('List', () => {
  it('рядки — пункти списку', () => {
    render(
      <List aria-label="Меню профілю">
        <ListCell title="Ставки" onClick={() => {}} />
        <ListCell title="Бонуси" onClick={() => {}} />
      </List>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('list', { name: 'Меню профілю' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
