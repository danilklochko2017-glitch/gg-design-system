import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ButtonGroup } from './ButtonGroup';

describe('ButtonGroup', () => {
  it('група з назвою, кнопки названі за label', () => {
    const onClick = vi.fn();
    render(
      <ButtonGroup
        aria-label="Вигляд"
        items={[
          { icon: <svg />, label: 'Сіткою', onClick },
          { icon: <svg />, label: 'Списком', disabled: true },
        ]}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('group', { name: 'Вигляд' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Сіткою' }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Списком' })).toBeDisabled();
  });
});
