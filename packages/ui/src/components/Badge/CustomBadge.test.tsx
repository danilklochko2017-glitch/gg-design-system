import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { CustomBadge } from './CustomBadge';

describe('CustomBadge', () => {
  it('показує текст та іконку, прихованим від скринрідера', () => {
    const { container } = render(<CustomBadge variant="hot">Hot</CustomBadge>, { wrapper: DSProvider });
    expect(screen.getByText('Hot')).toBeInTheDocument();
    expect(container.querySelector('[aria-hidden] svg')).toBeInTheDocument();
  });

  it('showIcon=false прибирає іконку', () => {
    const { container } = render(
      <CustomBadge variant="new" showIcon={false}>
        New
      </CustomBadge>,
      { wrapper: DSProvider },
    );
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('live-casino показує ціну і кількість місць через роздільник', () => {
    render(
      <CustomBadge variant="live-casino" seats="5">
        від 5 ₴
      </CustomBadge>,
      { wrapper: DSProvider },
    );
    expect(screen.getByText('від 5 ₴')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });
});
