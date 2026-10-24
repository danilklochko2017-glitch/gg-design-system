'use client';

import { List, ListCell, PageHeader, SectionHeader } from '@gg/ui';
import { screens } from '@/core/screens';

// Індекс прототипів команди Core: екрани за групами, у кожного — стани.
export default function CoreIndex() {
  const groups = [...new Set(screens.map((s) => s.group))];
  return (
    <main style={{ display: 'grid', gap: 'var(--size-24)', maxWidth: '40rem', padding: 'var(--size-32) var(--size-16)', margin: '0 auto' }}>
      <PageHeader title="Core — prototypes" layout="desktop" />
      {groups.map((group) => (
        <section key={group} style={{ display: 'grid', gap: 'var(--size-12)' }}>
          <SectionHeader title={group} />
          <List>
            {screens
              .filter((s) => s.group === group)
              .map((s) => (
                <ListCell key={s.slug} title={s.title} label={`${s.states.length} states`} chevron href={`/core/${s.slug}`} />
              ))}
          </List>
        </section>
      ))}
    </main>
  );
}
