# GG Design System

Токени, компоненти і прототипи екранів в одному репозиторії. Усе, що йде в розробку, робиться тут, а не у Figma.

Стек збігається з продом: **React 19 · Next.js 16 · TypeScript · styled-components**, моки — **MSW**, вітрина компонентів — **Storybook**.

Мова репозиторію — **українська**: коментарі, документація, тексти в Storybook і повідомлення комітів.

## Структура

```
/
├─ packages/tokens/     tokens/*.json → CSS-змінні + тема styled-components
├─ packages/ui/         компоненти + stories + тести
├─ apps/prototypes/     екрани фіч на Next.js, дані з моків MSW
└─ .github/CODEOWNERS   tokens і ui рев'юїть owner дизайн-системи
```

## Запуск

Потрібні Node.js 24+ і pnpm (`npm install -g pnpm`).

```bash
pnpm install      # ставить залежності і збирає токени
pnpm dev          # прототипи → http://localhost:3000
pnpm storybook    # компоненти → http://localhost:6006
```

## Перевірки

```bash
pnpm lint         # ESLint на весь репозиторій
pnpm typecheck    # TypeScript у всіх пакетах
pnpm test         # тести компонентів (Vitest)
pnpm build        # збирання Storybook і прототипів
```

## Деплой

Два сайти Netlify з одного репозиторію, налаштування — у `netlify.toml` пакета:

| Сайт | Base directory | Що збирає |
| --- | --- | --- |
| Storybook | `packages/ui` | токени + `pnpm --filter @gg/ui build` → `storybook-static` |
| Прототипи | корінь (Package directory `apps/prototypes`) | токени + `pnpm --filter @gg/prototypes build` → `apps/prototypes/.next` (рантайм Next.js від Netlify) |

Netlify сам знаходить обидва проєкти в монорепо («Project to deploy»). Пуш у `main` оновлює сайти, кожен PR отримує власне превью (Deploy Previews).

## Як це влаштовано

**Токени.** Джерело — `packages/tokens/tokens/*.json` у форматі W3C Design Tokens (DTCG), вивантажені з Figma «🧩 Components». `pnpm tokens` збирає їх через Style Dictionary у:
- `dist/tokens.css` — CSS-змінні (`--bg-surface-base: var(--color-palette-grey-800)`), підключаються один раз: `import '@gg/tokens/css'`;
- `dist/theme.js` — типізована тема, де кожне значення — посилання на змінну (`theme.bg.surface.base` → `var(--bg-surface-base)`), плюс `theme.media.md` тощо для медіазапитів.

Розміри — у rem. `responsive.mobile.json` задає типові значення, `responsive.desktop.json` перекриває їх з брейкпоінта md (768px): заголовки H1–H3, відступи контейнера, categorizer. Текстові стилі — готові значення для `font`: `font: ${({ theme }) => theme.typography.headline.h1}`. Вітрина всіх токенів — Storybook → Foundations.

**Компоненти.** Стилі лише через тему: `${({ theme }) => theme.border.usual['w-base']}`. Hex, rgb і px-літерали для кольорів і відступів не використовуємо. Кожен компонент — тека з `.tsx`, `.stories.tsx` і `.test.tsx`.

**Історії Storybook** — однаковий набір на кожній сторінці: Playground (усі Controls) → With icons / Icon only → Long label → особливі сценарії → **Matrix** (усі стани з Figma, завжди остання, без Controls, іконка-сітка в списку). Булеві властивості Figma (`👀 label`, `👀 help-text`…) — перемикачі `show*`. Помічники — `packages/ui/src/storybook/helpers.tsx`.

**Ассети.** Прапори (`src/flags/svg`) і бейджі сторів, декор FAB (`src/assets/<група>`) — SVG з Figma. `pnpm --filter @gg/ui assets` очищає їх і збирає в TypeScript-модулі.

**Прототипи.** `DSProvider` з `@gg/ui` підключає тему, `StyledComponentsRegistry` віддає стилі під час SSR. Моки лежать у `apps/prototypes/src/mocks`, вмикаються змінною `NEXT_PUBLIC_API_MOCKING=enabled` (уже стоїть у `.env.development`).
