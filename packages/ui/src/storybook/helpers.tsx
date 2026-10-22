import type { ReactNode } from 'react';
import * as libraryIcons from '../icons/icons.generated';
import * as libraryIllustrations from '../illustrations/illustrations.generated';

// Спільні помічники історій — щоб усі сторінки Storybook були влаштовані однаково.
// Стандартний набір історій компонента (у такому порядку):
//   Playground (усі Controls) → With icons / Icon only (якщо є іконки) → Long label (якщо є текст)
//   → особливі сценарії (лише де потрібні) → Matrix (усі варіанти й стани з Figma, завжди остання, без Controls).
// Булеві властивості Figma (👀 label, 👀 help-text …) — перемикачі show*, текстове поле з'являється лише коли перемикач увімкнено.
// У Controls — лише властивості з Figma, оголошені в argTypes історії (автоматичні пропси з коду вимкнено в main.ts).
// Службові пропси (підписи для скринрідера, href, type кнопки, тривалість) у Controls не виносимо: { table: { disable: true } }.

/** Заглушка іконки, як icon-template у Figma. */
export const IconTemplate = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const iconOptions = Object.keys(libraryIcons).sort();
const iconMapping: Record<string, ReactNode> = { none: undefined, IconTemplate: <IconTemplate /> };
for (const [name, Icon] of Object.entries(libraryIcons)) iconMapping[name] = <Icon />;

/**
 * Вибір іконки в Controls: бібліотека Figma «❖ System icons» (src/icons/icons.generated.ts), заглушка icon-template і «none».
 * У args пишемо назву компонента, наприклад `leadingIcon: 'WarningIcon'`, — Storybook сам підставить іконку.
 */
export function iconArg(description: string) {
  return {
    control: 'select' as const,
    options: ['none', 'IconTemplate', ...iconOptions],
    mapping: iconMapping,
    description: `${description}. Іконки з Figma «❖ System icons»`,
  };
}

/**
 * Вибір ілюстрації в Controls: бібліотека Figma img/system-message (src/illustrations/illustrations.generated.ts).
 * У args лежить назва константи, наприклад `image: 'ConnectionErrorIllustration'`; адресу картинки дає illustrationSrc.
 * `extra` — додаткові варіанти на початку списку (наприклад сіра заглушка зі слота Figma).
 */
export function illustrationArg(description: string, extra: string[] = []) {
  return {
    control: 'select' as const,
    options: [...extra, ...Object.keys(libraryIllustrations).sort()],
    description: `${description}. Ілюстрації з Figma img/system-message (див. Foundations → Illustrations)`,
  };
}

/** Адреса ілюстрації за назвою константи з illustrationArg. */
export const illustrationSrc = (name: string) => (libraryIllustrations as Record<string, string>)[name];

/** Рядок матриці: підпис варіанта і всі його стани в ряд. */
export function MatrixRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'grid', gap: 'var(--size-8)' }}>
      <p style={{ margin: 0, color: 'var(--content-usual-regular)', font: 'var(--typography-caption-10-base)' }}>{label}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--size-16)', alignItems: 'center' }}>{children}</div>
    </div>
  );
}

export function Matrix({ children }: { children: ReactNode }) {
  return <div style={{ display: 'grid', gap: 'var(--size-24)' }}>{children}</div>;
}

/** Параметри історії Matrix: у ній нічого не налаштовується, тому вкладку Controls вимкнено. */
export const matrixParameters = { controls: { disable: true }, actions: { disable: true } };

/** Перемикач «показати» для булевої властивості Figma (👀) і текстове поле, видиме лише коли перемикач увімкнено. */
export function toggleArg(toggle: string, description: string) {
  return { control: 'text' as const, description, if: { arg: toggle } };
}

/**
 * Рядок під полем залежить від статусу: без статусу — підказка (helpText), зі статусом — повідомлення (message).
 * Тому в Controls пара «перемикач + текст» підказки видна лише без статусу, а пара повідомлення — лише зі статусом.
 */
export const neutralOnly = { if: { arg: 'status', eq: 'none' } };
export const withStatusOnly = { if: { arg: 'status', neq: 'none' } };
