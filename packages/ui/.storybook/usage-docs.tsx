import { Controls, Description, Markdown, Primary, Title, useOf } from '@storybook/addon-docs/blocks';
import usage from '../USAGE.md?raw';

/**
 * Розділ з USAGE.md для компонента: ключ — title історії без рівня («Atoms/Button/Button» → «Button/Button»).
 * USAGE.md — єдине джерело: його ж читає Claude перед збиранням екранів.
 */
export function usageSection(title: string): string | undefined {
  const key = title.split('/').slice(1).join('/');
  const lines = usage.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${key}`);
  if (start < 0) return undefined;
  const end = lines.findIndex((line, i) => i > start && /^#{1,2} /.test(line));
  return lines
    .slice(start + 1, end < 0 ? undefined : end)
    .join('\n')
    .trim();
}

function Usage() {
  const { preparedMeta } = useOf('meta');
  const section = usageSection(preparedMeta.title);
  if (!section) return null;
  return (
    <>
      <h2>Як використовувати</h2>
      <Markdown>{section}</Markdown>
    </>
  );
}

/** Сторінка Docs кожного компонента: назва, посилання на Figma, як використовувати, Playground і Controls. Matrix — у своїй історії. */
export function UsageDocsPage() {
  return (
    <>
      <Title />
      <Description />
      <Usage />
      <h2>Playground</h2>
      <Primary />
      <Controls />
    </>
  );
}
