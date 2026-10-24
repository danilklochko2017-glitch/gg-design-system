import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { TeamLogo } from '../TeamLogo/TeamLogo';
import { Tag } from './Tag';

describe('Tag', () => {
  it('частини тексту через «•», значок без тексту — з aria-label', () => {
    render(
      <>
        <Tag>{['Tomorrow', '22:00']}</Tag>
        <Tag icon={<svg />} aria-label="Трансляція" />
      </>,
      { wrapper: DSProvider },
    );
    expect(screen.getByText('Tomorrow').parentElement).toHaveTextContent('Tomorrow• 22:00');
    expect(screen.getByLabelText('Трансляція')).toBeInTheDocument();
  });
});

describe('TeamLogo', () => {
  it('без логотипа — перша літера; не декоративний — img з назвою', () => {
    render(<TeamLogo name="kolos" decorative={false} />, { wrapper: DSProvider });
    expect(screen.getByRole('img', { name: 'kolos' })).toHaveTextContent('K');
  });
});
