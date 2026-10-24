'use client';

import { Divider } from '@gg/ui';
import Link from 'next/link';
import { flows } from '@/core/flows';

// Індекс прототипів: команди й посилання на їхні індекси. Список — з реєстрів флоу, а не з API:
// на Netlify моки MSW вимкнені, тож запит /api/prototypes там отримував 404 і сторінка показувала помилку.
const teams = [
  {
    slug: 'core',
    title: 'Core — реєстрація, вхід, кабінет, каса',
    flows: flows.filter((f) => !f.task).length,
    tasks: flows.filter((f) => f.task).length,
  },
];

export default function Home() {
  return (
    <main style={{ padding: 'var(--spacing-box-content-left-right)', maxWidth: '40rem' }}>
      <h1 style={{ font: 'var(--typography-headline-h1)', color: 'var(--content-usual-accent)' }}>Прототипи</h1>
      <Divider />
      <ul>
        {teams.map((team) => (
          <li key={team.slug}>
            <Link href={`/${team.slug}`} style={{ color: 'var(--content-usual-brand)' }}>
              {team.title}
            </Link>{' '}
            · флоу: {team.flows} · задач: {team.tasks}
          </li>
        ))}
      </ul>
    </main>
  );
}
