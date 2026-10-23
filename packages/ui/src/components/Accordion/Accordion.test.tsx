import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Accordion, AccordionCell } from './Accordion';

describe('Accordion', () => {
  it('заголовок розгортає й згортає вміст', () => {
    render(<Accordion title="Як почати гру?">Відповідь</Accordion>, { wrapper: DSProvider });
    const header = screen.getByRole('button', { name: 'Як почати гру?' });
    expect(header).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('Відповідь')).not.toBeVisible();
    fireEvent.click(header);
    expect(header).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region')).toHaveTextContent('Відповідь');
    expect(header).toHaveAttribute('aria-controls', screen.getByRole('region').id);
  });
});

describe('AccordionCell', () => {
  it('selected — aria-current, зі стрілкою — aria-expanded', () => {
    render(<AccordionCell label="Прем’єр-ліга" selected expanded={false} />, { wrapper: DSProvider });
    const cell = screen.getByRole('button', { name: /Прем’єр-ліга/ });
    expect(cell).toHaveAttribute('aria-current', 'true');
    expect(cell).toHaveAttribute('aria-expanded', 'false');
  });
});
