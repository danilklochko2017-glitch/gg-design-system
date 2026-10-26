import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { Radio, RadioCard } from '../Radio/Radio';
import { Switch } from '../Switch/Switch';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('це справжній checkbox з підписом', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Згоден" onChange={onChange} />, { wrapper: DSProvider });
    const box = screen.getByRole('checkbox', { name: 'Згоден' });
    fireEvent.click(screen.getByText('Згоден'));
    expect(box).toBeChecked();
    expect(onChange).toHaveBeenCalledOnce();
  });

  it('опис зачитується скринрідером', () => {
    render(<Checkbox label="Згоден" description="Підтвердимо пізніше" />, { wrapper: DSProvider });
    expect(screen.getByRole('checkbox', { name: 'Згоден' })).toHaveAccessibleDescription('Підтвердимо пізніше');
  });

  it('error ставить aria-invalid, disabled блокує', () => {
    render(
      <>
        <Checkbox label="Помилка" error />
        <Checkbox label="Вимкнено" disabled />
      </>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('checkbox', { name: 'Помилка' })).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('checkbox', { name: 'Вимкнено' })).toBeDisabled();
  });
});

describe('Radio', () => {
  it('у групі вибирається лише один варіант', () => {
    render(
      <>
        <Radio name="g" label="Ординар" defaultChecked />
        <Radio name="g" label="Експрес" />
      </>,
      { wrapper: DSProvider },
    );
    fireEvent.click(screen.getByText('Експрес'));
    expect(screen.getByRole('radio', { name: 'Експрес' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Ординар' })).not.toBeChecked();
  });

  it('радіо-картка — це radio з підписом', () => {
    render(<RadioCard name="c" label="Система" />, { wrapper: DSProvider });
    fireEvent.click(screen.getByText('Система'));
    expect(screen.getByRole('radio', { name: 'Система' })).toBeChecked();
  });

  it('радіо-картка — підпис ліворуч, радіо праворуч (як у Figma)', () => {
    render(<RadioCard name="c" label="Male" />, { wrapper: DSProvider });
    const label = screen.getByText('Male');
    expect(label.nextElementSibling).toHaveAttribute('aria-hidden');
  });
});

describe('Switch', () => {
  it('має роль switch і перемикається', () => {
    render(<Switch label="Сповіщення" />, { wrapper: DSProvider });
    const sw = screen.getByRole('switch', { name: 'Сповіщення' });
    fireEvent.click(sw);
    expect(sw).toBeChecked();
  });
});
