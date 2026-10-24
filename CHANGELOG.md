# Changelog

Журнал змін дизайн-системи в коді (`@gg/ui`, `@gg/tokens`). Новий запис — згори, один рядок = одна зміна.
Формат — як «🗞️ Changelog» у Figma «🧩 Components»; там журнал бібліотеки Figma, тут — коду.

**Версія** — одна на всю систему, semver: **MAJOR** — несумісна зміна API, **MINOR** — новий компонент чи властивість,
**PATCH** — виправлення, документація, інфраструктура. До 1.0 несумісні зміни теж піднімають MINOR і позначені ⚠.
Версію в `package.json` пакетів `@gg/ui` і `@gg/tokens` піднімаємо разом із записом.

| Дата | Версія | Тип | Що змінилось | Зачіпає | Jira | Хто |
| --- | --- | --- | --- | --- | --- | --- |
| 24.10.2026 | 0.37.0 | MINOR | Компоненти головної. З «🧩 Components»: MarketCell (market-cell--v2), MarketGroup (bets), Tag, TeamLogo, EventCard (event-card bg=bet), GameCard (game-card-new), ExpressCard (card-2), ProviderCard. За макетом «Main Page»: PromoCard, ActionCard, LeagueCard, AppBanner, TournamentShowcase; шаблон HomeLayout. ContentBox: `actions` — фільтри в шапці перед «All». Під продукт ggbet.ua: EventCard — `league` (смуга турніру), `marketGroups` (ринки з назвами «1x2», «Фора»), зірочка ліворуч, логотипи 40; MarketGroup — `title`, `align`; MarketCell — `align="start"`; ExpressCard — `oldTotal` (буст) і кнопка без тексту; ProviderCard — фон action/base; TournamentShowcase — `actionVariant`, картки 400 з гортанням, заголовок необов’язковий. LeagueCard — `state="guest"` (GG League not login), гравець — за Figma 12381:182907. LeagueProgress (👾 GAMIFICATION → progress-bar). HomeLayout — сторінка зі шапкою в контейнері до 1984, фон layout/canvas. AppBanner — тло action/sunken-5. RadioCard — `size="md"` (40) для ряду з полями. EventCard — `spacious` для вітрини турнірів. Storybook: у League card кожен стан має свої контроли (Guest — лише тексти блоків); в історіях із фіксованим прикладом (Long label, Group, Controlled тощо) контроли вимкнено; у Game card властивості приховано під loading, назва й провайдер — лише з text. Tooltip і ContextMenu в модалці рендеряться всередині <dialog> — більше не ховаються під вікном. SectionHeader: опис M-14 сірий (content regular) замість 10px білого. Tooltip: вміст може містити абзаци <p> і список <ul> (рядки з маркерами з Figma). Header: balanceIcon (іконка перед сумою, pre-hold) і balanceMenu — інформаційне вікно під балансом із шевроном, Escape і клік поза ним закривають (Figma «Депозит / Каса» 8411:160760, 8890:57863). ExpressCard: type за Figma — mono без логотипів, cross із логотипом турніру в плитці 32 біля кожного вибору; в історії — буст (oldTotal) і кнопка без тексту, як на головній. EventCard: в історії — смуга ліги й групи ринків, як на головній. | Головна, вітрини, Content box | — | @danilklochko2017-glitch |
| 24.10.2026 | 0.36.0 | MINOR | PaymentMethodCard: `menuItems` — меню ⋯ відкриває бібліотечний ContextMenu; кнопка ⋯ завжди біля правого краю. Flag: прапор `europe` (❖ Logos → language-flag, country=europe) — іконка валюти EUR. Select: `icon` в опції — іконка чи прапор у рядку списку й у полі для вибраного. | Payment method card, Flag, Select | — | @danilklochko2017-glitch |
| 24.10.2026 | 0.35.0 | MINOR | PhoneInput з маскою, як у Figma: код країни в полі («+380»), номер за маскою країни («(67) 123-4567»), маска — підказкою в порожньому полі; `onValueChange`, `CountryOption.mask`, Input `leadingText`. Новий `EmailOrPhoneInput` (Molecules/Input/Email or phone): спочатку текст під пошту, з першою цифрою — телефон з кодом країни, стерли — знову текст; фокус не губиться. | Inputs | — | @danilklochko2017-glitch |
| 24.10.2026 | 0.34.1 | PATCH | CabinetLayout як у продукті: сторінка разом зі шапкою — у контейнері до 1984px по центру, вміст займає всю ширину після меню (на 1440 — 1008, як у Figma). AuthLayout як у продукті: ліворуч 40% (не менше 576) з колонкою форми біля правого краю, праворуч 60% — смуга з текстом (artCaption) і арт цілим від верху; на mobile — банер. | Templates | — | @danilklochko2017-glitch |
| 24.10.2026 | 0.34.0 | MINOR | Нові `CodeInput` (OTP), `Pagination`; таблиця за component sets з Figma: атоми `TableStatusIcon`, `TableCell`, `TableHeaderCell`, молекули `TableRow`, `TableSubRow`, `TableCardRow`, організм `Table` (desktop — таблиця, mobile — картки). ProfileMenu — `selected`. Шаблони `AuthLayout` і `CabinetLayout`. Екрани Core — у `apps/prototypes` (/core), не в Storybook. | Inputs, Table, Pagination, Profile menu, Templates, Prototypes | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.33.0 | MINOR | Компоненти з макета «Верифікація» (ще не в «🧩 Components»): `FileUpload` (Input/File), `PaymentMethodCard`, організм `DocumentUpload`; шапка кабінету — `PageHeader` desktop (історія Cabinet). Сторінка Docs у Foundations: що таке Foundations і рівні токенів. | Inputs, Payment method card, Document upload, Page header, Foundations | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.32.3 | PATCH | Сторінка Docs у Storybook темна, як історії; на ній лише опис і «Як використовувати», Playground — окремою історією. Changelog у репозиторії та Storybook — з пошуком і фільтрами за типом. | Storybook | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.32.2 | PATCH | CI у GitHub Actions: типи, лінт, тести, збірки Storybook і прототипів на кожен PR; щотижнева перевірка змін у Figma; CODEOWNERS. | Інфраструктура | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.32.1 | PATCH | Гайди «Як використовувати» для всіх компонентів (`USAGE.md`), сторінки Docs у Storybook, `CLAUDE.md`. | Документація | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.32.0 | MINOR | Categorizer: закріплена вибрана категорія біля «Усі», `selectedItem`. Toast: черга `ToastProvider` + `useToast`. Storybook за атомарним дизайном. | Categorizer, Toast, Storybook | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.31.0 | MINOR | Синхронізація з Figma: ActionGroup — `align` і головна secondary; CountrySelect — md 68px, список 264px з пошуком; Input — стан read-only. | Action group, Select, Inputs | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.30.0 | MINOR | Нові ProfileMenu і GamificationWidget (макет кабінету). ⚠ Footer: телефони підтримки — рядками-посиланнями, проп `phonesLabel` прибрано. | Profile menu, Gamification widget, Footer | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.29.0 | MINOR | Новий Footer. Select: `leadingIcon` і `aria-label`. | Footer, Select | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.28.0 | MINOR | Нові TabBar, Header, SideMenu; Tabs — `segment-vertical`. Кольорові іконки (бейдж LIVE) зберігають кольори з Figma. | Navigation, Tabs, Icons | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.27.0 | MINOR | Нові PageHeader, SectionHeader, TitleField, TournamentTitle, Categorizer, NavTile, QuickNavTile. ⚠ SliderDots прибрано. | Page header, Categorizer, Tiles, Slider | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.26.0 | MINOR | Нові ProgressBar, ProgressWidget, TimerBig, TimerSmall, DateRange, ScrollArea, Slider. | Progress, Timer, Scroll, Slider | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.25.0 | MINOR | Новий ContentBox. | Content box | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.24.0 | MINOR | Нові Accordion, AccordionGroup, AccordionCell. | Accordion | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.23.0 | MINOR | Нові List і ContextMenu. | List, Context menu | — | @danilklochko2017-glitch |
| 23.10.2026 | 0.22.0 | MINOR | ListCell: `ghost`, `divider`; нові ListCellSupport і ListCellVertical. | List | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.21.0 | MINOR | Новий ButtonGroup. | Button group | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.20.0 | MINOR | Select: пошук і порожній стан. Поля: success — без зеленої обводки. | Select, Inputs | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.19.0 | MINOR | Нові NotificationIndicator, IconNotification. Довгий текст у полях обрізається трикрапкою. | Indicator, Inputs | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.18.0 | MINOR | Нові PasswordInput, SearchInput, PromocodeInput, AmountInput, PhoneInput. | Inputs | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.17.0 | MINOR | Input: копіювання значення (`copyable`). `pnpm figma:check` і команда `/figma-sync`. | Inputs, Інфраструктура | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.16.0 | MINOR | Нові ChipGroup і SplitChip. | Chips | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.15.0 | MINOR | Новий Chip. | Chips | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.14.0 | MINOR | Нові Loader і Skeleton; сторінка Illustrations у Foundations. | Loader, Skeleton, Foundations | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.13.0 | MINOR | Новий ListCell. | List | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.12.0 | MINOR | Новий EmptyState; ілюстрації img/system-message. | Empty state, Illustrations | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.11.0 | MINOR | Нові Tabs. | Tabs | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.10.0 | MINOR | Нові Modal, BottomSheet, ActionGroup. | Modal, Bottomsheet, Action group | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.9.0 | MINOR | Нові Callout, CalloutMini, InlineAlert, Toast. | Alerts | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.8.1 | PATCH | Foundations: сторінка Icons — уся бібліотека іконок. | Foundations | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.8.0 | MINOR | Уся бібліотека «❖ System icons» з Figma (402 іконки). | Icons | — | @danilklochko2017-glitch |
| 22.10.2026 | 0.7.0 | MINOR | Нові Tooltip і CustomBadge; перші іконки з Figma. | Tooltip, Badge, Icons | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.6.0 | MINOR | Новий Badge. | Badge | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.5.2 | PATCH | Switch: повзунок — коло в SVG, рух через cx. | Selection controls | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.5.1 | PATCH | Switch: повзунок не з'їжджає за дробового масштабу екрана. | Selection controls | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.5.0 | MINOR | Компоненти першої хвилі: Select, MultiSelect, CountrySelect, Checkbox, Radio, RadioCard, Switch, Counter, RoundedButton, StoreBadge, FAB. | Select, Selection controls, Buttons, Counter | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.4.0 | MINOR | Новий Input. | Inputs | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.3.0 | MINOR | Новий Button. | Buttons | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.2.0 | MINOR | Токени з Figma (кольори, типографіка, розміри, тіні, брейкпоінти); сторінка Foundations. | Tokens, Foundations | — | @danilklochko2017-glitch |
| 21.10.2026 | 0.1.0 | MINOR | Каркас: пакети `@gg/tokens`, `@gg/ui` зі Storybook, прототипи на Next.js; Divider. | Усе | — | @danilklochko2017-glitch |
