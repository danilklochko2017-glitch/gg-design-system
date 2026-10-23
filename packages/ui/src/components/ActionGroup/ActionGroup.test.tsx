import { render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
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
});
