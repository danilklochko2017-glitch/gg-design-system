'use client';

import { Divider } from '@gg/ui';
import { useEffect, useState } from 'react';
import type { Prototype } from '@/mocks/handlers';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; items: Prototype[] };

// Временный индекс прототипов: проверяет, что токены, компоненты и моки MSW работают вместе.
// Текст и вёрстка без компонентов из packages/ui заменятся на этапе 4.
export default function Home() {
  const [state, setState] = useState<State>({ status: 'loading' });

  useEffect(() => {
    fetch('/api/prototypes')
      .then((res) => (res.ok ? res.json() : Promise.reject(res)))
      .then((items: Prototype[]) => setState({ status: 'ready', items }))
      .catch(() => setState({ status: 'error' }));
  }, []);

  return (
    <main style={{ padding: 'var(--spacing-box-content-left-right)', maxWidth: '40rem' }}>
      <h1 style={{ font: 'var(--typography-headline-h1)', color: 'var(--content-usual-accent)' }}>Прототипы</h1>
      <Divider />
      {state.status === 'loading' && <p>Загрузка…</p>}
      {state.status === 'error' && <p>Не удалось загрузить список прототипов.</p>}
      {state.status === 'ready' && state.items.length === 0 && <p>Прототипов пока нет.</p>}
      {state.status === 'ready' && state.items.length > 0 && (
        <ul>
          {state.items.map((item) => (
            <li key={item.slug}>
              {item.title} · экранов: {item.screens} · обновлён {item.updatedAt}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
