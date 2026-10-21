# GG Design System

Токены, компоненты и прототипы экранов в одном репозитории. Всё, что уходит в разработку, делается здесь, а не в Figma.

Стек совпадает с продом: **React 19 · Next.js 16 · TypeScript · styled-components**, моки — **MSW**, витрина компонентов — **Storybook**.

## Структура

```
/
├─ packages/tokens/     tokens.json → CSS-переменные + тема styled-components
├─ packages/ui/         компоненты + stories + тесты
├─ apps/prototypes/     экраны фич на Next.js, данные из моков MSW
└─ .github/CODEOWNERS   tokens и ui ревьюит owner дизайн-системы
```

## Запуск

Нужны Node.js 24+ и pnpm (`npm install -g pnpm`).

```bash
pnpm install      # ставит зависимости и собирает токены
pnpm dev          # прототипы → http://localhost:3000
pnpm storybook    # компоненты → http://localhost:6006
```

## Проверки

```bash
pnpm lint         # ESLint на весь репозиторий
pnpm typecheck    # TypeScript во всех пакетах
pnpm test         # тесты компонентов (Vitest)
pnpm build        # сборка Storybook и прототипов
```

## Как это устроено

**Токены.** Источник — `packages/tokens/tokens/*.json` в формате W3C Design Tokens (DTCG), выгружены из Figma «🧩 Components». `pnpm tokens` собирает их через Style Dictionary в:
- `dist/tokens.css` — CSS-переменные (`--bg-surface-base: var(--color-palette-grey-800)`), подключаются один раз: `import '@gg/tokens/css'`;
- `dist/theme.js` — типизированная тема, где каждое значение — ссылка на переменную (`theme.bg.surface.base` → `var(--bg-surface-base)`), плюс `theme.media.md` и т. п. для медиазапросов.

Размеры — в rem. `responsive.mobile.json` задаёт значения по умолчанию, `responsive.desktop.json` перекрывает их с брейкпоинта md (768px): заголовки H1–H3, отступы контейнера, categorizer. Текстовые стили — готовые значения для `font`: `font: ${({ theme }) => theme.typography.headline.h1}`. Витрина всех токенов — Storybook → Foundations.

**Компоненты.** Стили только через тему: `${({ theme }) => theme.border.usual['w-base']}`. Hex, rgb и px-литералы для цветов и отступов не используем. Каждый компонент — папка с `.tsx`, `.stories.tsx` и `.test.tsx`. `Divider` — первый пример по Figma-узлу 24823:5702.

**Прототипы.** `DSProvider` из `@gg/ui` подключает тему, `StyledComponentsRegistry` отдаёт стили при SSR. Моки лежат в `apps/prototypes/src/mocks`, включаются переменной `NEXT_PUBLIC_API_MOCKING=enabled` (уже стоит в `.env.development`).
