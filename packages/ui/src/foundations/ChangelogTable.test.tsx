import { fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import pkg from '../../package.json';
import { ChangelogTable, parseChangelog } from './ChangelogTable';

const semver = (v: string) => v.split('.').map(Number);
const newer = (a: string, b: string) => {
  const [x, y] = [semver(a), semver(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! > y[i]!;
  return false;
};

// Справжній журнал з кореня репозиторію — тест стежить, щоб формат не зламався. Тести запускаються з packages/ui.
const changelog = readFileSync(resolve(process.cwd(), '../../CHANGELOG.md'), 'utf8');

describe('CHANGELOG.md', () => {
  const { entries } = parseChangelog(changelog);

  it('кожен рядок: дата, версія semver, тип і хто', () => {
    expect(entries.length).toBeGreaterThan(0);
    for (const e of entries) {
      expect(e.date).toMatch(/^\d{2}\.\d{2}\.\d{4}$/);
      expect(e.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(['MAJOR', 'MINOR', 'PATCH']).toContain(e.type);
      expect(e.change).not.toBe('');
      expect(e.author).toMatch(/^@/);
    }
  });

  it('новий запис згори: версії строго спадають, верхня — у package.json', () => {
    entries.slice(1).forEach((e, i) => expect(newer(entries[i]!.version, e.version)).toBe(true));
    expect(entries[0]!.version).toBe(pkg.version);
  });
});

describe('ChangelogTable', () => {
  const md = [
    '| Дата | Версія | Тип | Що змінилось | Зачіпає | Jira | Хто |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    '| 23.10.2026 | 0.3.0 | MINOR | ⚠ Прибрано `SliderDots`. | Slider | — | @a |',
    '| 22.10.2026 | 0.2.1 | PATCH | Виправлено Switch. | Selection controls | — | @a |',
    '| 21.10.2026 | 0.2.0 | MINOR | Новий Button. | Buttons | — | @a |',
  ].join('\n');

  it('пошук і фільтри звужують таблицю', () => {
    render(<ChangelogTable markdown={md} />);
    expect(screen.getByText('Знайдено 3 з 3')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox', { name: 'Пошук у журналі змін' }), { target: { value: 'switch' } });
    expect(screen.getByText('Знайдено 1 з 3')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'MINOR' }));
    expect(screen.getByText('Знайдено 2 з 3')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '⚠ несумісні' }));
    expect(screen.getByText('Знайдено 1 з 3')).toBeInTheDocument();
    expect(screen.getByText('SliderDots').tagName).toBe('CODE');
  });
});
