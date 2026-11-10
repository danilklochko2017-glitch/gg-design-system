import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Button } from '../Button/Button';
import { ActionGroup } from './ActionGroup';

const names = () => screen.getAllByRole('button').map((b) => b.textContent);

describe('ActionGroup', () => {
  it('main-button=primary: порядок за важливістю — primary, secondary, окрема tertiary', () => {
    render(<ActionGroup primary={{ label: 'Так' }} secondary={{ label: 'Ні' }} tertiary={{ label: 'Пізніше' }} />, { wrapper: DSProvider });
    expect(names()).toEqual(['Так', 'Ні', 'Пізніше']);
    // Окрема tertiary — у своїй групі (ліворуч у horizontal-trailed).
    expect(screen.getByRole('button', { name: 'Пізніше' }).closest('[data-slot]')).toHaveAttribute('data-slot', 'start');
  });

  it('main-button=secondary: головна secondary, tertiary — друга кнопка поруч', () => {
    render(<ActionGroup secondary={{ label: 'Зрозуміло' }} tertiary={{ label: 'Пізніше' }} align="horizontal-trailed" />, { wrapper: DSProvider });
    expect(names()).toEqual(['Зрозуміло', 'Пізніше']);
    expect(screen.getByRole('button', { name: 'Пізніше' }).closest('[data-slot]')).toHaveAttribute('data-slot', 'end');
  });

  it('finance: дія з грошима — зелена кнопка на своєму місці в групі', () => {
    render(
      <>
        <ActionGroup primary={{ label: 'Підтвердити' }} secondary={{ label: 'Поповнити', finance: true }} />
        <Button variant="finance" size="xl">
          Еталон
        </Button>
      </>,
      { wrapper: DSProvider },
    );
    expect(names()).toEqual(['Підтвердити', 'Поповнити', 'Еталон']);
    // Той самий вигляд, що й у Button finance того ж розміру.
    expect(screen.getByRole('button', { name: 'Поповнити' }).className).toBe(screen.getByRole('button', { name: 'Еталон' }).className);
  });
});
