import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Slider } from './Slider';

describe('Slider', () => {
  it('карусель зі слайдами «N з M» і стрілками', () => {
    render(
      <Slider aria-label="Акції">
        <a href="#1">Банер 1</a>
        <a href="#2">Банер 2</a>
      </Slider>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('region', { name: 'Акції' })).toHaveAttribute('aria-roledescription', 'карусель');
    expect(screen.getByRole('group', { name: '2 з 2' })).toBeInTheDocument();
    // Стрілки видно з md; у jsdom медіазапити не спрацьовують і прихована кнопка не має доступної назви — шукаємо за aria-label.
    expect(screen.getByLabelText('Наступний слайд')).toHaveAttribute('type', 'button');
  });

  it('один слайд — без стрілок', () => {
    render(
      <Slider aria-label="Акції">
        <a href="#1">Банер 1</a>
      </Slider>,
      { wrapper: DSProvider },
    );
    expect(screen.queryByRole('button')).toBeNull();
  });
});
