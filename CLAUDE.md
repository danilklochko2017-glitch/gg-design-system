# GG Design System

Компоненти GGBET у коді за Figma «🧩 Components» (`5lw0DZK6Jv4fhnss4n7j5f`). Пакети: `packages/ui` (`@gg/ui`), `packages/tokens` (`@gg/tokens`).

## Перед тим як збирати екран чи використовувати компонент

Прочитай `packages/ui/USAGE.md` — коли і де ставити кожен компонент, правила й чим замінити.
Обирай компонент за цим гайдом, а не лише за назвою. Той самий текст — на сторінці Docs компонента в Storybook.

Екран продуктової команди — спершу її правила й патерни: `teams/<команда>/CLAUDE.md` і `PATTERNS.md` (список команд — `teams/README.md`).

## Правила

- Мова: коментарі, JSDoc, тексти історій, тести, коміти — українською; назви історій Storybook — англійською.
- Джерело правди — бібліотека «🧩 Components» і `@gg/ui`. Макет команди, що розходиться з бібліотечним варіантом (інша кнопка, розмір, розташування підпису), приводимо до бібліотеки, а не відтворюємо; розбіжність — рядком в INVENTORY.
- Лише токени теми (`theme.*`), жодних літералів кольорів і розмірів; WCAG AA (контраст, фокус, ролі й aria).
- Storybook: title за атомарним дизайном (`Atoms/…`, `Molecules/…`, `Organisms/…`, `Utilities/…`); рівень обирається за будовою компонента, а не за командою чи макетом — компоненти команд теж лягають в Atoms / Molecules / Organisms; історії Playground → особливі → Matrix (остання, без Controls); у Controls лише властивості Figma.
- Новий компонент: розділ у `USAGE.md` (заголовок `## <title без рівня>`), рядок в `packages/ui/INVENTORY.md`, `pnpm figma:check --update <назва>`.
- Кожна зміна бібліотеки — рядок згори в `CHANGELOG.md` (дата, версія, тип MAJOR/MINOR/PATCH, що змінилось, що зачіпає, Jira, хто) і та сама версія в `package.json` пакетів `@gg/ui` і `@gg/tokens`.
- Зміни у Figma — скіл `/figma-sync`.
- Комітити лише на прохання; повідомлення українською.

## Перевірки

```bash
pnpm --filter @gg/ui typecheck
pnpm --filter @gg/ui test
pnpm exec eslint packages/ui/src
```
