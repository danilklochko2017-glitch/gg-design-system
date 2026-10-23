import { Fragment, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Chip } from '../components/Chip/Chip';
import { SearchInput } from '../components/Input/SearchInput';
import { DSProvider } from '../provider';

// Таблиця CHANGELOG.md з пошуком і фільтрами для сторінки Changelog у Storybook. Джерело — сам файл, тут лише показ.

type Entry = { date: string; version: string; type: string; change: string; scope: string; jira: string; author: string };
const TYPES = ['MAJOR', 'MINOR', 'PATCH'] as const;

/** Рядки таблиці з markdown: після рядка-роздільника `| --- |`, комірки через ` | `. */
export function parseChangelog(markdown: string): { intro: string; entries: Entry[] } {
  const lines = markdown.split(/\r?\n/);
  const head = lines.findIndex((line) => line.startsWith('| Дата'));
  const rows = lines.slice(head + 2).filter((line) => line.startsWith('|'));
  const entries = rows.map((line) => {
    const [date = '', version = '', type = '', change = '', scope = '', jira = '', author = ''] = line
      .slice(1, -1)
      .split(' | ')
      .map((cell) => cell.trim());
    return { date, version, type, change, scope, jira, author };
  });
  return { intro: lines.slice(0, head < 0 ? undefined : head).join('\n'), entries };
}

/** `код` у тексті запису → <code>. */
const withCode = (text: string): ReactNode =>
  text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>));

const bar: CSSProperties = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--size-8)', margin: 'var(--size-16) 0' };
const count: CSSProperties = { color: 'var(--content-usual-regular)', font: 'var(--typography-text-s-12-base)', margin: 0 };

export function ChangelogTable({ markdown }: { markdown: string }) {
  const { entries } = useMemo(() => parseChangelog(markdown), [markdown]);
  const [query, setQuery] = useState('');
  const [types, setTypes] = useState<string[]>([]);
  const [breaking, setBreaking] = useState(false);

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter(
      (e) =>
        (!types.length || types.includes(e.type)) &&
        (!breaking || e.type === 'MAJOR' || e.change.includes('⚠')) &&
        (!q || Object.values(e).some((value) => value.toLowerCase().includes(q))),
    );
  }, [entries, query, types, breaking]);

  const toggle = (type: string) => setTypes((list) => (list.includes(type) ? list.filter((t) => t !== type) : [...list, type]));

  return (
    <DSProvider>
      <div style={{ maxWidth: 'calc(var(--size-40) * 9)' }}>
        <SearchInput
          aria-label="Пошук у журналі змін"
          placeholder="Компонент, версія, слово…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          clearable
          onClear={() => setQuery('')}
        />
      </div>
      <div style={bar} role="group" aria-label="Фільтр за типом зміни">
        {TYPES.map((type) => (
          <Chip key={type} label={type} size="sm" selected={types.includes(type)} onClick={() => toggle(type)} />
        ))}
        <Chip label="⚠ несумісні" size="sm" selected={breaking} onClick={() => setBreaking(!breaking)} />
        <p style={count} aria-live="polite">
          Знайдено {found.length} з {entries.length}
        </p>
      </div>
      <table>
        <thead>
          <tr>
            <th>Дата</th>
            <th>Версія</th>
            <th>Тип</th>
            <th>Що змінилось</th>
            <th>Зачіпає</th>
            <th>Jira</th>
            <th>Хто</th>
          </tr>
        </thead>
        <tbody>
          {found.map((e) => (
            <tr key={e.version + e.change}>
              <td style={{ whiteSpace: 'nowrap' }}>{e.date}</td>
              <td>{e.version}</td>
              <td>{e.type}</td>
              <td>{withCode(e.change)}</td>
              <td>{e.scope}</td>
              <td>{e.jira}</td>
              <td>{e.author}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {found.length === 0 && <p style={count}>Нічого не знайдено — змініть запит або фільтри.</p>}
    </DSProvider>
  );
}
