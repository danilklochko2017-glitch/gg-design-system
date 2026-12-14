# Аудит Figma «🧩 Components» перед вивантаженням токенів

Файл: `5lw0DZK6Jv4fhnss4n7j5f` · Розділи: Assets, ❖ 01 - Components, 📐 LAYOUT · Дата: 21.10.2026 · Лише читання, у Figma нічого не змінювалося.

## Підсумок одним абзацом

Система в доброму стані. Змінні вже розкладено за схемою з гайда: `primitives` → `semantic`, майже все в `semantic` — посилання на палітру. Компоненти в розділі Components практично повністю прив'язані до змінних, усі тексти — до текстових стилів, а текстові стилі — до змінних. Переробляти систему не потрібно. Потрібне точкове прибирання: близько 80 зайвих змінних, 4 конфлікти назв, одна помилка в значенні — і кілька рішень, як переводити особливості Figma в код.

## Що є

| Колекція | Змінних | Режими | Що всередині |
| --- | --- | --- | --- |
| `primitives` | 78 | 1 | палітра: grey 0–1000 (17 відтінків), orange, red, yellow, crimson, violet, turquoise, green, khaki, blue (по 5), black, white · шкала `size-rem` 2–40 px · шрифти Roboto, Klapt, SF Pro Display |
| `semantic` | 190 | 1 | `content/*`, `bg/surface`, `bg/action`, `bg/marker`, `border/*`, `layout/*`, типографіка `font-style/*`, тінь `effects/shadow-floating` · плюс `➕ request/*` і `🌈 rainbow/*` |
| `dimensions` | 10 | 1 | радіуси `rounded/XS–XL` (2–16), відступи контейнера `spacing/box-content` |
| `device-specific` | 26 | web-desktop · web-mobile · android · iOS | адаптивні значення: розміри H1–H3, відступи контейнера, categorizer · перемикачі видимості `display/*` |
| `components` | 3 | 1 | розміри categorizer (посилання на device-specific) |

Стилі: 12 текстових (H1–H3, text L/M/S base+strong, caption 10, categorizer), 2 ефекти (тінь, blur 8), 8 градієнтів (оверлеї і фони bottom-sheet).

**Прив'язка в компонентах:** з ~1 800 заливок/обводок у Components не прив'язані до змінних лише ~40 (здебільшого анімаційні chip-effect і маски-градієнти). Усі тексти в Components на стилях, виняток — time-bar (3 тексти).

## Що почистити у Figma

| # | Проблема | Де | Пропозиція |
| --- | --- | --- | --- |
| 1 | **Помилка в значенні:** `border/usual/w-raised-5 (500)` посилається на grey/**600** | semantic | Виправити посилання на grey/500 (або перейменувати, якщо 600 правильно) |
| 2 | **Конфлікт назв:** `border/usual/w-raised-1 (650)` і `w-raised-1 (16)`, `w-raised-2 (600)` і `w-raised-2 (32)` — відрізняються лише дужками. Префікс `w-` в інших означає «білий з прозорістю», а ці — суцільні сірі | semantic | Перейменувати суцільні на `raised-1`, `raised-2`, `raised-5` (як у `bg/surface`) |
| 3 | `➕ request/*` — 33 змінні-заявки (elev 0–1000, w/0–100, b/0–100) | semantic | Вирішити: прийняти потрібні в нормальні групи, решту видалити |
| 4 | `🌈 rainbow/*` — 45 змінних, кожна 1:1 повторює палітру | semantic | Видалити й використовувати `primitives` напряму |
| 5 | Сміття: `👀 counter`, `Boolean`, `layout/canvas-old` | device-specific, semantic | Видалити (canvas-old — якщо не використовується) |
| 6 | Дублі: `content/usual/disabled` = `content/usual/muted` (обидва grey/450) | semantic | Нормально, якщо зміст різний. Інакше лишити один |
| 7 | Дублі компонентів: `accordion-box` ×2, `chips` ×2, `logo-google` ×2 | Accordion, Chips, Logos | Лишити по одному |
| 8 | Немає описів у жодного компонента | скрізь | Не блокує. Опис корисний для Claude: «коли використовувати» |
| 9 | Непослідовні стани: `disable`/`disabled`, `state2`, `state4`, `-` | inputs/number, checkbox, context-menu, split chip | Привести до `default/hover/focus/disabled/error/selected` |
| 10 | **Видалені змінні досі прив'язані до компонентів:** `rounded/px2…px16` (~3 000 прив'язок), `border-radius/rounded-none`, `size/0`, `surf/elev/850`, `display/group/without-ios` | Components | Переприв'язати на `dimensions/rounded/*`, інакше зміна радіусів не дійде до компонентів |
| 11 | У `input` success обводка нейтральна (w-base 8%), майже не видно | inputs/text | У коді обводка зелена (рішення дизайну) — оновити компонент у Figma |

## Як переводимо Figma в код

| Особливість Figma | У коді |
| --- | --- |
| Дужки в назвах: `bg/surface/base (800)` | Прибираємо під час вивантаження → `--bg-surface-base`. Підказку з дужок кладемо в опис токена |
| Колір «посилання + прозорість» (38 токенів: `w-base (8)` = white 8%) — у стандарті токенів такого немає | Зберігаємо підсумкове значення (`#ffffff14`), а посилання і відсоток — у метадані токена |
| Назви шкали `size-rem/0,125 - 2px` | → `size/2`, `size/4` … значення в `rem` (2px = 0.125rem) |
| Режими `web-desktop` / `web-mobile` | Значення mobile — типові, desktop — з брейкпоінта md. android/iOS не вивантажуємо |
| `display/*` (перемикачі видимості у Figma) | Не вивантажуємо — у коді це props і media query |
| Градієнти, тінь, blur | Окремі токени `gradient`, `shadow`, `blur`, `overlay` |

## Рішення (21.10.2026)

1. `➕ request` і `🌈 rainbow` у код не вивантажуємо. Вони використовуються приблизно в 150 прив'язках компонентів — під час збирання таких компонентів беремо палітру напряму.
2. Розміри — у **rem** (1rem = 16px). Тіні й blur — у px.
3. Брейкпоінти прода: sm 576 · md 768 · lg 992 · xl 1200 · xxl 1400 (min-width). Desktop-значення Figma (`web-desktop`) вмикаються з **md**.
4. Klapt і SF Pro не потрібні. Шрифт — Roboto (Google Fonts, з кирилицею).
5. Хто виправляє пункти 1–2 у Figma — відкрито.

## Контраст (WCAG AA) — питання до дизайну

Перевірка axe у Storybook знайшла пари токенів, що не дотягують до 4,5:1 для звичайного тексту. У коді кольори не змінюємо — це рішення дизайну.

| Де | Пара кольорів | Контраст |
| --- | --- | --- |
| Button primary — текст | white на `#ff6633` (bg/action/brand) | 2,9:1 |
| Input / Select — placeholder | `#9d9d9d` (content/usual/regular) на полі `#373737` | 4,38:1 |
| Повідомлення про помилку 10px | `#ff0000` (content/marker/feedback/error) на `#262626` | 3,78:1 |

## Знайдено під час вивантаження

- `spacing/box-content/left-right` є у двох колекціях: у `dimensions` (16, використовується) і в `device-specific` (24/16, не використовується). У код пішла версія з `dimensions`.
- `overlay/*` — не градієнти, а один колір з прозорістю 80%. У коді — кольори `overlay.*`.

## Що вивантажено

`gg-design-system/packages/tokens/tokens/`: primitives (палітра, шкала size, Roboto) · semantic (content, bg, border, layout) · dimensions (rounded, spacing) · typography (розміри, ваги, 12 текстових стилів) · effects (тінь, blur, оверлеї, градієнти) · responsive.mobile / responsive.desktop · breakpoints. Вітрина — Storybook → Foundations.
