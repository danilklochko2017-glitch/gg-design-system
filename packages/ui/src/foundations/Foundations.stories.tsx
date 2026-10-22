import { theme } from '@gg/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { IconGallery } from './IconGallery';
import { IllustrationGallery } from './IllustrationGallery';

// Вітрина токенів для звірки з Figma. Значення читаються з CSS-змінних у браузері,
// тому показують саме те, що бачить користувач (зокрема desktop-значення на ≥ md).

type Tree = { readonly [key: string]: string | Tree };

function flatten(node: Tree, prefix: string[] = []): { path: string[]; ref: string }[] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string' ? [{ path: [...prefix, key], ref: value }] : flatten(value, [...prefix, key]),
  );
}

function useResolved(ref: string) {
  const [value, setValue] = useState('');
  useEffect(() => {
    const name = ref.match(/^var\((--[^)]+)\)$/)?.[1];
    const read = () => setValue(name ? getComputedStyle(document.documentElement).getPropertyValue(name).trim() : ref);
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, [ref]);
  return value;
}

// overflowWrap: довгі назви токенів (border/marker/feedback/success) переносяться, а не наїжджають на сусідні.
const text: CSSProperties = { color: 'var(--content-usual-accent)', font: 'var(--typography-text-m-14-strong)', margin: 0, overflowWrap: 'anywhere' };
const muted: CSSProperties = { color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)', margin: 0 };
const grid: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(10rem, 1fr))', gap: 'var(--size-16)' };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section style={{ marginBottom: 'var(--size-40)' }}>
      <h2 style={{ ...text, font: 'var(--typography-headline-h3)', marginBottom: 'var(--size-16)' }}>{title}</h2>
      {children}
    </section>
  );
}

function Swatch({ path, refValue }: { path: string[]; refValue: string }) {
  const value = useResolved(refValue);
  return (
    <div>
      <div
        style={{
          height: 'var(--size-40)',
          borderRadius: 'var(--rounded-m)',
          // Шахівниця під кольором, щоб було видно прозорість.
          background: 'repeating-conic-gradient(#555 0 25%, #333 0 50%) 0 0 / 12px 12px',
          border: '1px solid var(--border-usual-w-base)',
        }}
      >
        <div style={{ height: '100%', borderRadius: 'inherit', background: refValue }} />
      </div>
      <p style={{ ...text, marginTop: 'var(--size-8)' }}>{path.join('/')}</p>
      <p style={muted}>{value}</p>
    </div>
  );
}

function ColorGroup({ title, node, prefix }: { title: string; node: Tree; prefix: string[] }) {
  return (
    <Section title={title}>
      <div style={grid}>
        {flatten(node, prefix).map(({ path, ref }) => (
          <Swatch key={path.join('.')} path={path} refValue={ref} />
        ))}
      </div>
    </Section>
  );
}

function Row({ label, refValue, children }: { label: string; refValue: string; children?: ReactNode }) {
  const value = useResolved(refValue);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '14rem 8rem 1fr', alignItems: 'center', gap: 'var(--size-16)', padding: 'var(--size-8) 0', borderBottom: '1px solid var(--border-usual-w-base)' }}>
      <p style={text}>{label}</p>
      <p style={muted}>{value}</p>
      <div>{children}</div>
    </div>
  );
}

const meta = { title: 'Foundations', parameters: { a11y: { test: 'off' } } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Colors: Story = {
  render: () => (
    <>
      <ColorGroup title="Палітра (primitives)" node={theme.color} prefix={['color']} />
      <ColorGroup title="Контент" node={theme.content} prefix={['content']} />
      <ColorGroup title="Фони" node={theme.bg} prefix={['bg']} />
      <ColorGroup title="Обводки" node={theme.border} prefix={['border']} />
      <ColorGroup title="Layout і оверлеї" node={{ layout: theme.layout, overlay: theme.overlay }} prefix={[]} />
    </>
  ),
};

export const Typography: Story = {
  render: () => (
    <Section title="Текстові стилі">
      {flatten(theme.typography, ['typography']).map(({ path, ref }) => (
        <Row key={path.join('.')} label={path.slice(1).join('/')} refValue={ref}>
          <p style={{ margin: 0, color: 'var(--content-usual-accent)', font: ref }}>Ставки на спорт — Sports betting 1234</p>
        </Row>
      ))}
    </Section>
  ),
};

export const SizeAndRadius: Story = {
  name: 'Size & radius',
  render: () => (
    <>
      <Section title="Шкала розмірів (size)">
        {flatten(theme.size, ['size']).map(({ path, ref }) => (
          <Row key={path.join('.')} label={path.join('/')} refValue={ref}>
            <div style={{ width: ref, height: 'var(--size-16)', background: 'var(--bg-action-brand)', borderRadius: 'var(--rounded-xs)' }} />
          </Row>
        ))}
      </Section>
      <Section title="Заокруглення (rounded)">
        {flatten(theme.rounded, ['rounded']).map(({ path, ref }) => (
          <Row key={path.join('.')} label={path.join('/')} refValue={ref}>
            <div style={{ width: 'var(--size-40)', height: 'var(--size-40)', background: 'var(--bg-action-raised-4)', borderRadius: ref }} />
          </Row>
        ))}
      </Section>
      <Section title="Відступи контейнера (spacing/box-content, адаптивні)">
        {flatten(theme.spacing, ['spacing']).map(({ path, ref }) => (
          <Row key={path.join('.')} label={path.join('/')} refValue={ref}>
            <div style={{ width: ref, height: 'var(--size-16)', background: 'var(--bg-marker-feedback-info)' }} />
          </Row>
        ))}
      </Section>
    </>
  ),
};

export const Effects: Story = {
  render: () => (
    <>
      <Section title="Тінь і blur">
        <Row label="shadow/floating" refValue={theme.shadow.floating}>
          <div style={{ width: '6rem', height: 'var(--size-40)', background: 'var(--bg-surface-raised-1)', borderRadius: 'var(--rounded-m)', boxShadow: theme.shadow.floating }} />
        </Row>
        <Row label="blur/element-on-image" refValue={theme.blur['element-on-image']} />
      </Section>
      <Section title="Градієнти">
        {flatten(theme.gradient, ['gradient']).map(({ path, ref }) => (
          <Row key={path.join('.')} label={path.slice(1).join('/')} refValue={ref}>
            <div style={{ height: 'var(--size-40)', borderRadius: 'var(--rounded-m)', background: ref }} />
          </Row>
        ))}
      </Section>
    </>
  ),
};

export const Breakpoints: Story = {
  render: () => (
    <Section title="Брейкпоінти (min-width)">
      {Object.entries(theme.breakpoint).map(([name, value]) => (
        <Row key={name} label={`${name} — ${theme.media[name as keyof typeof theme.media]}`} refValue={value} />
      ))}
      <p style={{ ...muted, marginTop: 'var(--size-16)' }}>Desktop-значення з Figma (H1–H3, відступи контейнера, categorizer) вмикаються з md.</p>
    </Section>
  ),
};

/** Бібліотека іконок з Figma «❖ System icons» (pnpm icons:sync). Пошук, групи як у Figma, клік копіює JSX. */
export const Icons: Story = {
  render: () => <IconGallery />,
};

/** Ілюстрації з Figma img/system-message (pnpm illustrations:sync): для EmptyState і зображення в Modal / BottomSheet. Клік копіює JSX. */
export const Illustrations: Story = {
  render: () => <IllustrationGallery />,
};
