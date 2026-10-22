import { useMemo, useState, type CSSProperties } from 'react';
import type { IconComponent } from '../icons/create-icon';
import * as library from '../icons/icons.generated';

// Вітрина бібліотеки іконок: пошук за назвою, групи як у Figma «❖ System icons», клік копіює JSX.

const icons = Object.values(library as Record<string, IconComponent>);

const groupOf = (icon: IconComponent) => icon.figmaKey.split('/').slice(0, -1).join('/');
const groups = [...new Set(icons.map(groupOf))].sort();

const text: CSSProperties = { color: 'var(--content-usual-accent)', font: 'var(--typography-text-s-12-base)', margin: 0, overflowWrap: 'anywhere' };
const muted: CSSProperties = { color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)', margin: 0, overflowWrap: 'anywhere' };

const sizes = ['16', '20', '24'] as const;

export function IconGallery() {
  const [query, setQuery] = useState('');
  const [size, setSize] = useState<(typeof sizes)[number]>('24');
  const [copied, setCopied] = useState('');

  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? icons.filter((icon) => icon.displayName.toLowerCase().includes(q) || icon.figmaKey.includes(q)) : icons;
  }, [query]);

  const copy = (icon: IconComponent) => {
    const code = `<Icons.${icon.displayName} />`;
    void navigator.clipboard?.writeText(code);
    setCopied(icon.displayName);
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--size-16)', marginBottom: 'var(--size-24)' }}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Пошук: close, sport/football…"
          aria-label="Пошук іконки"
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
        <div role="radiogroup" aria-label="Розмір" style={{ display: 'flex', gap: 'var(--size-8)' }}>
          {sizes.map((s) => (
            <label key={s} style={{ ...text, display: 'flex', alignItems: 'center', gap: 'var(--size-4)', cursor: 'pointer' }}>
              <input type="radio" name="icon-size" checked={size === s} onChange={() => setSize(s)} />
              {s}px
            </label>
          ))}
        </div>
        <p style={muted} aria-live="polite">
          {copied ? `Скопійовано <Icons.${copied} />` : `${found.length} з ${icons.length} · клік — скопіювати JSX`}
        </p>
      </div>

      {groups.map((group) => {
        const items = found.filter((icon) => groupOf(icon) === group);
        if (!items.length) return null;
        return (
          <section key={group} style={{ marginBottom: 'var(--size-32)' }}>
            <h2 style={{ ...text, font: 'var(--typography-text-m-14-strong)', marginBottom: 'var(--size-12)' }}>
              {group} <span style={muted}>· {items.length}</span>
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(8.5rem, 1fr))', gap: 'var(--size-8)' }}>
              {items.map((Icon) => (
                <button
                  key={Icon.displayName}
                  type="button"
                  onClick={() => copy(Icon)}
                  title={`Figma: icon/${Icon.figmaKey}`}
                  style={{
                    display: 'grid',
                    justifyItems: 'center',
                    gap: 'var(--size-8)',
                    padding: 'var(--size-12) var(--size-8)',
                    borderRadius: 'var(--rounded-m)',
                    border: '1px solid var(--border-usual-w-base)',
                    background: copied === Icon.displayName ? 'var(--bg-action-raised-3)' : 'transparent',
                    color: 'var(--content-usual-accent)',
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  <Icon style={{ width: `var(--size-${size})`, height: `var(--size-${size})` }} />
                  <span style={text}>{Icon.displayName}</span>
                  <span style={muted}>{Icon.figmaKey.split('/').at(-1)}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
      {!found.length && <p style={muted}>Нічого не знайдено.</p>}
    </div>
  );
}
