import type { SVGProps } from 'react';

export type IconComponent = ((props: SVGProps<SVGSVGElement>) => React.JSX.Element) & {
  displayName: string;
  /** Шлях у бібліотеці Figma: «група/назва», наприклад core/controls/close-icon. */
  figmaKey: string;
};

/**
 * Компонент іконки з бібліотеки Figma. Вміст SVG — з власного вивантаження (scripts/build-icons.mjs перевіряє,
 * що в ньому немає скриптів), тому вставляємо його як розмітку. Розмір задає батьківський елемент.
 */
export function createIcon(name: string, figmaKey: string, viewBox: string, body: string): IconComponent {
  const Icon = (props: SVGProps<SVGSVGElement>) => (
    <svg viewBox={viewBox} fill="none" aria-hidden {...props} dangerouslySetInnerHTML={{ __html: body }} />
  );
  return Object.assign(Icon, { displayName: name, figmaKey });
}
