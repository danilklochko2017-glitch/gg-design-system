import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ActionGroup } from '../ActionGroup/ActionGroup';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('large: ілюстрація декоративна, текст і кнопки', () => {
    const { container } = render(
      <EmptyState image="data:image/png;base64,AA==" title="Немає ставок" subtitle="Зробіть першу" actions={<ActionGroup divider={false} primary={{ label: 'До подій' }} />} />,
      { wrapper: DSProvider },
    );
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
    expect(screen.getByText('Немає ставок')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'До подій' })).toBeInTheDocument();
  });

  it('small: лише текст, без ілюстрації й кнопок', () => {
    const { container } = render(
      <EmptyState size="small" image="data:image/png;base64,AA==" title="Нічого не знайдено" actions={<button type="button">Х</button>} />,
      { wrapper: DSProvider },
    );
    expect(screen.getByText('Нічого не знайдено')).toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
