'use client';

import { Divider } from '@gg/ui';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Prototype } from '@/mocks/handlers';

type State =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; items: Prototype[] };

// Тимчасовий індекс прототипів: перевіряє, що токени, компоненти і моки MSW працюють разом.
// Текст і верстка без компонентів з packages/ui заміняться на етапі 4.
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
      <h1 style={{ font: 'var(--typography-headline-h1)', color: 'var(--content-usual-accent)' }}>Прототипи</h1>
      <Divider />
      {state.status === 'loading' && <p>Завантаження…</p>}
      {state.status === 'error' && <p>Не вдалося завантажити список прототипів.</p>}
      {state.status === 'ready' && state.items.length === 0 && <p>Прототипів поки немає.</p>}
      {state.status === 'ready' && state.items.length > 0 && (
        <ul>
          {state.items.map((item) => (
            <li key={item.slug}>
              <Link href={`/${item.slug}`} style={{ color: 'var(--content-usual-brand)' }}>
                {item.title}
              </Link>{' '}
              · екранів: {item.screens} · оновлено {item.updatedAt}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
