'use client';

import { Chip } from '@gg/ui';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { screens } from '@/core/screens';

// Панель прототипу поверх екрана: назад до індексу, перемикач станів, посилання на Figma. Сам екран — на весь розмір.
export function ScreenView({ slug, state }: { slug: string; state?: string }) {
  const router = useRouter();
  const screen = screens.find((s) => s.slug === slug)!;
  const current = screen.states.find((s) => s.id === state) ?? screen.states[0]!;
  const View = current.Component;
  const content = <View key={current.id} />;

  return (
    <>
      {screen.wrap ? screen.wrap(content) : content}
      <nav
        aria-label="Prototype"
        style={{
          position: 'fixed',
          right: 'var(--size-16)',
          bottom: 'var(--size-16)',
          zIndex: 1000,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 'var(--size-8)',
          maxWidth: 'calc(100vw - var(--size-32))',
          padding: 'var(--size-8)',
          borderRadius: 'var(--rounded-m)',
          background: 'var(--bg-surface-raised-2)',
          boxShadow: 'var(--shadow-floating)',
          font: 'var(--typography-text-s-12-base)',
          color: 'var(--content-usual-regular)',
        }}
      >
        <Link href="/core" style={{ color: 'var(--content-usual-accent)' }}>
          ← Core
        </Link>
        {screen.states.map((s) => (
          <Chip key={s.id} size="sm" label={s.label} selected={s.id === current.id} onClick={() => router.replace(`/core/${slug}?state=${s.id}`, { scroll: false })} />
        ))}
        <a href={screen.figma} target="_blank" rel="noreferrer" style={{ color: 'var(--content-usual-brand)' }}>
          Figma ↗
        </a>
      </nav>
    </>
  );
}
