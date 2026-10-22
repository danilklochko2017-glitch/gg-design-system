import { useMemo, useState, type CSSProperties } from 'react';
import * as library from '../illustrations/illustrations.generated';

// Вітрина ілюстрацій Figma img/system-message: пошук за назвою, клік копіює JSX.
// Використовуються в EmptyState і у великому зображенні Modal / BottomSheet (type=image, large-image).

const illustrations = Object.entries(library as Record<string, string>).sort(([a], [b]) => a.localeCompare(b));

const text: CSSProperties = { color: 'var(--content-usual-accent)', font: 'var(--typography-text-s-12-base)', margin: 0, overflowWrap: 'anywhere' };
const muted: CSSProperties = { color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)', margin: 0, overflowWrap: 'anywhere' };

export function IllustrationGallery() {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState('');

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? illustrations.filter(([name]) => name.toLowerCase().includes(q)) : illustrations;
  }, [query]);

  const copy = (name: string) => {
    void navigator.clipboard?.writeText(`<img src={${name}} alt="" />`);
    setCopied(name);
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--size-16)', marginBottom: 'var(--size-24)' }}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Пошук: error, bonus, maintenance…"
          aria-label="Пошук ілюстрації"
          style={{
            flex: '1 1 16rem',
            height: 'var(--size-40)',
            padding: '0 var(--size-12)',
            borderRadius: 'var(--rounded-s)',
            border: '1px solid var(--border-usual-w-base)',
            background: 'var(--bg-action-base)',
            color: 'var(--content-usual-accent)',
            font: 'var(--typography-text-m-14-base)',
          }}
        />
        <p style={muted} aria-live="polite">
          {copied ? `Скопійовано <img src={${copied}} alt="" />` : `${found.length} з ${illustrations.length} · 120px · клік — скопіювати JSX`}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(10rem, 1fr))', gap: 'var(--size-8)' }}>
        {found.map(([name, src]) => (
          <button
            key={name}
            type="button"
            onClick={() => copy(name)}
            title={`import { ${name} } from '@gg/ui'`}
            style={{
              display: 'grid',
              justifyItems: 'center',
              gap: 'var(--size-8)',
              padding: 'var(--size-16) var(--size-8)',
              borderRadius: 'var(--rounded-m)',
              border: '1px solid var(--border-usual-w-base)',
              background: copied === name ? 'var(--bg-action-raised-3)' : 'transparent',
              cursor: 'pointer',
              textAlign: 'center',
            }}
          >
            <img src={src} alt="" style={{ width: 'calc(var(--size-40) * 3)', height: 'calc(var(--size-40) * 3)' }} />
            <span style={text}>{name.replace(/Illustration$/, '')}</span>
          </button>
        ))}
      </div>
      {!found.length && <p style={muted}>Нічого не знайдено.</p>}
    </div>
  );
}
