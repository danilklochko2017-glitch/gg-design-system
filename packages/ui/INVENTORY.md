# Інвентаризація компонентів Figma

Джерело: «🧩 Components» (`5lw0DZK6Jv4fhnss4n7j5f`), розділи ❖ 01 - Components, 📐 LAYOUT, Assets. Знято 21.10.2026.

**Хвиля:** 1 — потрібно першим (база для будь-яких екранів), 2 — у міру пілотної фічі, — не переносимо в код як компонент.
**Статус:** ✅ у коді · 🟡 частково · ⚪ немає.

Колонка «Варіанти» — властивості Figma, які стануть props. `👀` у Figma = булеве «показати/сховати», у коді — необов'язковий prop.

## ❖ 01 - Components

| Компонент | Figma | Вар. | Властивості → props | Хвиля | Статус |
| --- | --- | --- | --- | --- | --- |
| button/default | 9575:14009 | 90 | size: md-32/lg-40/xl-48 · type: primary/secondary/tertiary/outline/outline-orange · state: default/hover/disabled · icon-only · leading/trailing-icon · label | 1 | ✅ `Button` (+ focus-visible, loading; ⚠ контраст primary 2,9:1) |
| button/finance | 9574:10781 | 18 | size · state · icon-only · icons · label | 2 | ✅ `Button variant="finance"` |
| button/freebet | 9575:14761 | 18 | size · state · icon-only · icons · label | 2 | ✅ `Button variant="freebet"` |
| button/rounded | 9577:13584 | 14 | state: default/success/selected/disabled · icon-only · hover | 2 | ✅ `RoundedButton` |
| button/rounded-secondary | 15312:21070 | 5 | state: default/selected/disabled · hover · icon | 2 | ✅ `RoundedIconButton` |
| button-group | 15178:11074 | 2 | size: lg-40/md-32 · slot | 2 | ✅ `ButtonGroup` (items: іконка + label для скринрідера; кнопки — Button secondary icon-only) |
| store-badge | 9916:8082 | 32 | market: iOS/Android · localization (16 мов) | 2 | ✅ `StoreBadge` (EN, UK; інші мови — `pnpm assets`) |
| fab/scroll-to-top · fab/chat · fab/tournament | 9987:2590 · 9768:1441 · 9910:3289 | 2 · 2 · 2 | state · full · decoration | 2 | ✅ `ScrollToTopFab` · `ChatFab` · `TournamentFab` |
| inputs/text | 10103:835 | 11 | state: default/hover/focus/focus-filled/filled/disabled/read-only/error/error-filled/… · label · help-text · feedback-message | 1 | ✅ `Input` (status, message, helpText, кнопка очищення; disabled і read-only (`readOnly`, Figma 23.10.2026) — кнопка копіювання, `copyable`; `action` — кнопка дії в полі, як «Apply» у промокоді («Confirm» контакту, у Figma inputs/text такої немає); ⚠ контраст placeholder 4,38:1) |
| inputs/password · search · promocode · amount · phone | 28724:40596 · 28470:15173 · 28471:15543 · 28851:12915 · 10749:16050 | по 10 | як inputs/text + своє (видимість пароля, вибір країни) | 1 (на базі inputs/text) | ✅ `PasswordInput` (правила під полем у фокусі) · `SearchInput` · `PromocodeInput` (onApply, optional) · `AmountInput` (currency) · `PhoneInput` (з `CountrySelect`) — усі на базі `Input` |
| inputs/number | 9977:265 | 4 | state: default/active/disable/filled · currency · amount | — | не переносимо: застарілий, замість нього `AmountInput` (inputs/amount) |
| select/global | 28485:26529 | 24 | state (8+) · label · text-help · feedback-message · dropdown | 1 | ✅ `Select` (single; `icon` в опції — прапор чи іконка в рядку й у полі) · `MultiSelect` (multi: чекбокси, «Застосувати»/«Скинути») |
| select/country | 28487:28240 | 12 | state: default/hover/focus/disabled/error/warning · size: lg-40 (76px)/md-32 (68px) | 2 | ✅ `CountrySelect` (прапор + підказка праворуч; список 264px з пошуком за назвою й кодом — `searchable`, типово увімкнено) |
| select-dropdown · dropdown/global-dropdown | 29131:28815 · 10846:34727 | 2 · 10 | search · empty · direction · size: S/M · opened | 1 (частина select) | ✅ список усередині `Select` / `MultiSelect`: `searchable` (пошук), `hint` (additional-text), порожній стан (empty=on) — `EmptyState` small |
| selection-controls/checkbox | 9023:555 | 8 | selected · state: default/disable/error/hover | 1 | ✅ `Checkbox` (+ `CheckboxBox` для списків) |
| selection-controls/radio | 8480:5497 | 6 | selected · state: default/hover/disabled | 1 | ✅ `Radio` |
| selection-controls/tumbler size-L · size-M | 9125:216 · 9125:217 | 3 · 2 | selected: on/off/disable | 1 (Switch) | ✅ `Switch size="lg" / "md"` |
| selection-controls/checkbox-widget · radio-widget | 9934:2595 · 9865:1165 | 4 · 5 | title · description · state | 2 | ✅ `Checkbox label + description` · `RadioCard` (⚠ `size="md"` 40 у коді — для ряду з полями inputs/text 40; у Figma radio-widget лише 44, варіант треба додати) |
| badge/default | 13811:4818 | 26 | size: xxs-16/sm-24 · type: info/success/warning/brand/neutral/error/dark · low-contrast · leading-icon · label | 1 | ✅ `Badge` (⚠ контраст тексту 10px нижче 4,5:1: info 3,1, error 4,0, low-contrast info 4,1 / brand 4,4 / error 3,8) |
| badge/custom | 8384:596 | 8 | type: live-casino/new/tournament/exclusive/pre-release/early-payout/hot/bonus | 2 | ✅ `CustomBadge` (⚠ hot: кольори #d40e00, #eaa22c, #e51102 у Figma не прив'язані до токенів; + `vip` — рівень VIP з макету команди 8a0Bjtsbu6tWIuzVFdtm4Y 6193:7810, у бібліотеці Figma такого type немає) |
| counter | 15866:2512 | 6 | size: xxs-16/xs-20 · state: light/dark/ghost · value | 1 | ✅ `Counter` |
| indicator/notification-indicator · icon-notification | 8409:2353 · 9888:74 | 1 · 1 | icon · indicator | 1 | ✅ `NotificationIndicator` · `IconNotification` (декоративні, доки не передано label; крапку використовує `Chip`. Крапка в ListCell — інший елемент Figma: 6px brand) |
| chips | 8409:2388 (дубль 30425:64373) | 32 | size: sm-24/md-32 · state: default/selected/disabled/effect · hover · icon-only · counter · notification | 1 | ✅ `Chip` (aria-pressed; effect live — з токена bg/marker/global/live, brand — літерал #ffd9be 24% з Figma, токена немає; без руху при prefers-reduced-motion) |
| chipgroup/desktop · chipgroup/mobile | 15151:16498 · 15151:16566 | 4 · 5 | type: scroll-left/right/both/short/fill | 2 | ✅ `ChipGroup` (type визначається сам за прокруткою; затухання 16px; fill — проп) |
| split chip | 29006:10046 | 16 | state: default/selected/disabled/state4 · hover · size | 2 | ✅ `SplitChip` (state4 = effect live; aria-expanded для меню) |
| chip-effect (animation/fill/gradient) | 26635:46469 · 26650:47113 · 26650:47115 | 8 · 2 · 2 | effect: live/brand | 2 | ✅ у `Chip` і `SplitChip` — проп effect (live / brand) |
| tooltip | 9850:17 | 9 | position (9) · icon · text | 1 | ✅ `Tooltip` (position → `side` + `align`; наведення, фокус, Escape; біля краю екрана перевертається — @floating-ui; на mobile, вужче md, — bottom sheet, у модалці — вкладений екран з «назад»; mobile — за макетом «Responsible Gaming» TwlDgrBHHvB9CBsomKNaMk, 7458:34990; ⚠ у Figma немає заголовка й кнопки Close, які є в коді (`title`, `closeLabel`) — у макеті GGPROD-10119, 8a0Bjtsbu6tWIuzVFdtm4Y 11087:22537, заголовок злито з текстом) |
| alert/inline · callout · callout-mini | 23148:1037 · 23202:2273 · 23135:14170 | 2 · 2 · 6 | layout: simple/detailed · type: info/warning/error/success/brand/neutral · close-button | 1 | ✅ `InlineAlert` · `Callout` · `CalloutMini` (⚠ контраст тексту callout-mini 12px: info 4,1:1, error 3,8:1) |
| alert/global-inline | 24573:51145 | 12 | device: mobile/desktop · type: info/warning/error/success/brand/neutral · title · link · action-button · close-button | 1 | ✅ `GlobalAlert` (дія: desktop — кнопка, mobile — текст із зоною натискання +8; довгий текст переноситься) |
| alert/toast | 23135:13946 | 1 | title · description · action-button · icon | 1 (Toast) | ✅ `Toast` (таймер, пауза під курсором і фокусом, Escape) · `ToastProvider` + `useToast` (черга: видно до `max`, решта чекає; той самий id оновлює тост; розміщення `placement`, на вузькому екрані — згори по центру) |
| modal | 16403:394 | 16 | type: simple/large-image/image/custom · size: mobile/desk-S/desk-L · fullscreen · header · buttons · слоти | 1 | ✅ `Modal` (нативний dialog; simple, image, large-image, custom; на мобільному вебі — до низу, як size=mobile). Розбіжність: у Figma підзаголовок шапки — до 2 рядків (max-height 40, в інстансі не змінити), у коді без обмеження — довший опис у макеті переносимо в content slot; слот large-image у Figma фіксований 328, у коді `mediaHug` (GGPROD-14346) |
| bottom-sheet | 14301:6848 | 8 | type: simple/image/large-image/custom · fullscreen · drag-handle · action-group | — (лише нативні iOS / Android) | ✅ `BottomSheet` як еталон для нативних: = `Modal` у мобільному розмірі + drag-handle (свайп униз закриває). У вебі завжди `Modal` |
| tab/secondary · underline · horizontal · horizontal-stacked | 8826:878 · 25151:1602 · 16429:7317 · 23906:1124 | 8 · 4 · 4 · 4 | state: default/selected/disabled/hover · size · counter · icon | 1 | ✅ `Tabs` (variant default / underline / segment / segment-stacked) |
| tab-group/default · underline | 8827:270 · 25165:3524 | 1 · 1 | slot | 1 | ✅ контейнер `Tabs` (WAI-ARIA tablist, стрілки, Home/End) |
| segment-control/horizontal · horizontal-stacked · segment-control-vertical | 16429:7348 · 23906:1116 · 16429:7208 | 1 · 1 · 4 | slot · State | 2 | ✅ `Tabs variant="segment" / "segment-stacked" / "segment-vertical"` (вертикальні — лише іконки, назва для скринрідера, стрілки ↑/↓) |
| empty-state | 20815:7518 | 2 | size: large/small · image · title · subtitle · buttons | 1 | ✅ `EmptyState` (ілюстрації img/system-message, кнопки — `ActionGroup size="lg"`) |
| list-cell/common | 14064:6565 | 4 | state: default/hover/selected/disabled · 11 слотів-прапорців (icon, badge, counter, tumbler, check…) | 1 | ✅ `ListCell` (кнопка / посилання / чекбокс / з перемикачем) |
| list-cell/common-without-bg · context-menu · support · vertical | 21222:875 · 15198:11261 · 16396:2406 · 16245:563 | 4 · 3 · 2 · 3 | state · прапорці | 2 | ✅ без фону — `ListCell ghost`; context-menu — `ListCell divider`; `ListCellSupport` (посилання, external — нова вкладка); `ListCellVertical` (aria-current, бейдж live) |
| list/common · vertical · support | 15465:1147 · 16245:579 · 16428:5361 | 1 | slot | 2 | ✅ `List` (ul/li, просвіт 1px на фоні w-base) |
| context-menu | 21593:212 | 2 | state: -/state2 · slot | 2 | ✅ `ContextMenu` (WAI-ARIA menu button: стрілки, Home / End, Escape; @floating-ui) |
| accordion-box | 16328:94847 (дубль 31165:155294) | 4 | content: off/on · background: default/ghost | 2 | ✅ `Accordion` (кнопка-заголовок з aria-expanded, ghost) |
| list-cell/accordion · accordion-widget | 16358:259 · 19434:5689 | 6 · 1 | state · hover · прапорці | 2 | ✅ `AccordionCell` (level 0–2, aria-current, aria-expanded) · `AccordionGroup` |
| action-group | 26644:43020 | 12 | main-button: primary/secondary · align: vertical-centred/horizontal-centred/horizontal-trailed · only-main-button · tertiary-button · divider | 2 | ✅ `ActionGroup` (`align`, типово auto — розкладка за шириною групи; без primary головна — secondary, поруч tertiary; також у списку `MultiSelect`). Розбіжність: у коді `finance` у дії (зелений депозит), у Figma варіанта немає — у макеті кнопку групи замінюють на button/finance (GGPROD-14346) |
| content-box | 21617:11802 | 2 | width: default/fill · маски · пагінація | 2 | ✅ `ContentBox` (карусель зі scroll-snap, затухання 64px з боку прихованих карток, стрілки й позиція; fill) |
| layout/title-field · header-area-main-mobile/desktop · header-area-sub-desktop · tournament-title | 17798:77264 · 22640:6131 · 21640:65 · 21723:1042 · 9853:1885 | 1–3 | title · subtitle · counter · кнопки | 2 | ✅ `TitleField` (підказка — Tooltip) · `PageHeader` (layout center / left / compact / desktop) · `SectionHeader` (⚠ опис — M-14 сірий regular, як у макетах команд; у бібліотеці 10px білий) · `TournamentTitle` |
| categorizer · categorizer/item · all-button | 29394:1265 · 8416:1400 · 24588:1229 | 4 · 3 · 2 | scroll · state: default/selected/hover | 2 | ✅ `Categorizer` (розміри — токени categorizer; гортання — ScrollArea зі стрілками; «Усі»). Закріплена вибрана категорія біля «Усі» (all-button selected-category): з’являється, коли вибрана виходить за край прокрутки або вибрана поза рядом (`selectedItem`); клік повертає ряд до неї |
| divider | 24823:5702 | 2 | orientation: horizontal/vertical | 1 | ✅ `Divider` |
| loader-animation · loader-universal | 13334:16644 · 122:68 | 5 · 1 | frame (кадри анімації) | 1 (Spinner) | ✅ `Loader` (обертання 0.8s, currentColor, розміри 16–40; спінер у `Button` поки свій) |
| skeleton-frame | 27838:34136 | 2 | Animation: state-1/state-2 | 1 | ✅ `Skeleton` (width/height/radius з коду; без смуги при prefers-reduced-motion) |
| progress-bar · progress-widget · progress-mini | 9921:12820 · 9882:27 · 23135:16555 | 10 · 1 · 1 | progress-percentage · title · description | 2 | ✅ `ProgressBar` (md / mini, role=progressbar) · `ProgressWidget` |
| scroll | 30329:24408 | 3 | position: start/centre/end | 2 | ✅ `ScrollArea` — повзунок 4px w-active |
| mask-gradient/horizontal · vertical · mask-slot · arrows | 22743:3445 · 23532:23862 · 25343:1514 · 24242:1926 | 3 · 2 · 2 · 1 | size · direction | 2 | ✅ `ScrollArea` — fade s / l / step з боку прихованого вмісту, arrows |
| slider/slider · pagination · slider-position | 17048:1714 · 16550:21132 · 16550:5800 | 2 · 3 · 2 | state · position · scroll | 2 | ✅ `Slider` (WAI-ARIA carousel, автогортання з паузою); pagination і slider-position — у `ContentBox`. slider-dots (23903:12355) — не потрібен (рішення 23.10.2026) |
| timer/timer-big · timer-small · date-range | 21044:1162 · 22983:7158 · 21046:1945 | 4 · 4 · 2 | state: active/expired · color | 2 | ✅ `TimerBig` · `TimerSmall` · `DateRange` · хук `useCountdown` (role=timer) |
| time-bar | 16707:692 | 2 | device: desktop/mobile | 1 | ✅ `TimeBar` — поточний час щосекунди, тло прозоре; desktop — вертикально біля лівого краю, mobile — смуга над шапкою; прапорець `timeBar` у HomeLayout / CabinetLayout, у застосунку — під Tab bar. На mobile у Figma шрифт 8px — токена немає, у коді caption/10 |
| tile/global-navigation · quick-navigation | 15232:2036 · 16392:2325 | 3 · 2 | state · device | 2 (Card) | ✅ `NavTile` (градієнтна обводка) · `QuickNavTile` |
| tile/tile | 20020:1356 | 2 | state | — | не потрібен (рішення 23.10.2026) |

## 📐 LAYOUT

| Компонент | Figma | Вар. | Властивості → props | Хвиля | Статус |
| --- | --- | --- | --- | --- | --- |
| global-navigation/header-desktop+tablet | 18279:1743 | 2 | states: no-login/login · tablet-version · sub-logo | 2 | ✅ `Header` від 780px (як у прототипі: тісно — спершу «Застосунок», потім вкладки з кінця йдуть у меню «…»; мова — tertiary-кнопка з прапором; перемикачі кнопок) |
| global-navigation/header-mobile | 18315:6850 | 2 | login: no-login/login | 2 | ✅ `Header` вужче 780px — сам стає мобільним (container query): лого, вхід або сповіщення й баланс з поповненням іконкою |
| global-navigation/tab-bar | 9032:2511 | 1 | — | 2 | ✅ `TabBar` (посилання з aria-current, крапка-сповіщення, safe-area знизу) |
| sidemenu-main · sidemenu/casino | 16248:7611 · 18252:16422 | 4 · 4 | state: casino-collapsed/casino-full/betting-full/betting-hug · variant: casino/live | 2 | ✅ `SideMenu` (`collapsed` 280 / 80px; пошук, кнопка згортання, слоти банера й ставок, таби — `Tabs` segment / новий `segment-vertical`, групи посилань з лічильниками й Live) |
| footer · list-cell/footer | 19876:10501 · 19360:3591 | 18 · 5 | device: desk/mob · type (5) · geo: UA/.bet | 2 | ✅ `Footer` (блоки з’являються з даними: лого, види спорту, SEO-текст з «Читати більше», провайдери, посилання, підтримка, нагороди, оплата, юридичне, сертифікати; вужче 768px — одна колонка). `Select` отримав `leadingIcon` і `aria-label` |
| status-bar · keyboards | 12715:1546 · 12675:4965 | 2 · 2 | — | — (макети пристроїв, не код) | — |

## ⚽ BETTING · 🎰 CASINO · 🎴 Cards · ▶️ In progress

Додано для головної (Figma «Main Page», 10001:148806). Частина наборів у Figma ще в розділі «▶️ In progress» — у разі змін оновлюємо через `/figma-sync`.

| Компонент | Figma | Вар. | Властивості → props | Хвиля | Статус |
| --- | --- | --- | --- | --- | --- |
| market-cell--v2 | 27099:4080 | 56 | size: outrights/short/long/card · state: empty/disabled/win/lose/default/selected/selected-bb · hover · lable | 2 | ✅ `MarketCell` (кнопка з aria-pressed; hover — наведенням; bet-overlay і bet-corner — `trend`, boost — `oldOdds`; empty — не рендеримо) |
| bets | 21092:9796 | 1 | fullsize | 2 | ✅ `MarketGroup` (крайні комірки rounded M, «+N») |
| tag | 27382:6137 | 9 | default / live / live-sport / format / start / icon | 2 | ✅ `Tag` (⚠ кольори live #3e2121 / #782b2b / #912b2b і live-sport #1a432d / #226e45 / #2cdc73 у Figma не прив'язані до токенів — літерали; «Офігєть» з fire-icon — CustomBadge hot) |
| team-logo | 21272:955 | 1 | point | 2 | ✅ `TeamLogo` (розміри 20 / 32 / 40 з vs і event-card) |
| event-card | 21338:2447 | 4 | bg: bet/prediction/prediction-description/markets | 2 | 🟡 `EventCard` — bg=bet (live / передматч із vs 21092:9505); prediction-варіанти — коли знадобляться |
| game-card-new | 16462:5708 | 4 | device: desktop/mobile · loading · badge · favorites · demo · text | 2 | ✅ `GameCard` (ширина від контейнера: на головній 174, у Figma 158 / 120) |
| card-2 | 13305:7608 | 3 | type: cross/mono/betbuilder · badge · live · title-icon · show more | 2 | ✅ `ExpressCard` (mono — без логотипів, cross — логотип турніру в плитці 32 біля вибору; кнопка — Button outline md замість button/bet-coef-old; зелена обводка з макета — анотація, не переносимо) |
| progress-bar (👾 GAMIFICATION) | 26388:2972 | 2 | size: sm-24/md-32 | 2 | ✅ `LeagueProgress` (сегменти — повторний градієнт brand 75%; role=progressbar з aria-valuetext) |
| provider-card | 25187:7595 | 4 | State: Default/Selected/Disabled/Loading · badge | 2 | ✅ `ProviderCard` (радіус 6 — між rounded S і M, рахується від токенів); логотипи _provider-logo (19208:2926) — моки src/storybook/mock/providers |

## 🏠 ГОЛОВНА

Зроблено за макетом «Main Page» (`JcVIrJ3PJju3OROWkoixdO`, Desktop: вітрина 10001:148806) — у «🧩 Components» таких блоків немає. `figma:check` за ними не стежить.

- ✅ `PromoCard` — Promo Activity → tournament card: таймер — бібліотечний `TimerSmall` замість «Chip status»; радіус rounded M замість 2px.
- ✅ `ActionCard` — Personal Area: картка наступного кроку (верифікація, бонус).
- ✅ `LeagueCard` — GG League: state login (аватар, прогрес `ProgressBar`, монети, плитки досягнень; іконки — найближчі з ❖ System icons) і not login (`state="guest"`, 12380:177255: арт, аватар-приклад, «Create an avatar», плитки 260×108 на action/base 60% з розмиттям).
- ✅ `AppBanner` — Our Applications: заголовок 40/40 — у шкалі немає, взято headline h1.
- ✅ `TournamentShowcase` — Top Tournaments: картки подій — бібліотечний `EventCard` замість старого «Prematch».
- ✅ `HomeLayout` (Templates) — шапка 64, вміст 1280 по центру, відступи 24; шапка прилипає згори, `tabBar` (mobile) — знизу; `decor` — сезонні смуги по боках (Main Page → NY 2027, 18173:87424): 80 від 1440, 260 від 1920.
- Звірено з продуктом ggbet.ua (24.10.2026): порядок секцій, картки ігор 176 (текст S-12), подій 400 зі смугою турніру й ринками «1x2» / «Фора», експреси 264 з бустом на кнопці, провайдери 120×64 на action/base, вітрина турнірів — чипи турнірів, картки 400 з гортанням, кнопка secondary. ⚠ Шапка: у продукті 48px, у Figma і `Header` — 64 (не змінювали: рішення за дизайн-командою). Плитки навігації — бібліотечний `NavTile` md (tile/global-navigation: градієнтна обводка, іконка 34, бейдж New), як у продукті; іконки GG.FAN і Скарбнички — найближчі з ❖ System icons.
- Розбіжності макета з бібліотекою (приведено до бібліотеки): картки матчів «Prematch» і кнопки «Markets» → `EventCard` і `MarketCell` (market-cell--v2); «Express / Betbuilder» з іншої бібліотеки → `ExpressCard` (card-2); банер — `Slider`, навігація — `QuickNavTile`, секції — `ContentBox`.

## Assets

| Розділ | Що | У коді |
| --- | --- | --- |
| ❖ System icons | 373 іконки + 31 набір станів, 20 і 24 px, назви `icon/core/<група>/<назва>-icon` | ✅ 402 іконки: `pnpm --filter @gg/ui icons:sync` (Figma REST, потрібен FIGMA_TOKEN) → `src/icons/svg` → `Icons.*`; у Storybook — вибір іконки в Controls. Пропущено 7 з растром усередині (success-icon, coin-icon, gift-graphic-icon, street-fighter-5/6, nba-2k18, dota-auto-chess). ⚠ У Figma два різні компоненти з назвою `icon/casino/general/pre-release` |
| ❖ Logos | прапори (50), лого спорту/кіберспорту/турнірів, провайдери казино (180+18), соцмережі (36), платіжки (7), стори, Logo-GG | Статичні ассети. Прапори: 9 з 50 у `src/flags/svg` (europe — для валюти EUR) → `pnpm assets` → `<Flag>`. Соцмережі: telegram, whatsapp, viber (state=✅ bg, 13309:27) у `src/assets/social` → `<SocialIcon>`; решта — за потреби. Кольорові лого месенджерів (растр з VIP-макету GGPROD-10119, 8a0Bjtsbu6tWIuzVFdtm4Y 6193:7810) — `social/*-color`, `<SocialIcon colored>`; у ❖ Logos їх немає |
| ❖ Images | img/casino-game (22), img/system-message (27) | system-message: ✅ 27 ілюстрацій PNG 2× — `pnpm illustrations:sync` → `*Illustration` (окрема константа на кожну); casino-game — 🟡 моки для історій і прототипів: `pnpm mock:games` → src/storybook/mock (у пакет не входять: арт провайдерів, у продукті — з бекенду) |
| ❖ App icon | порожньо | — |

## Разом

~95 компонентів і наборів варіантів у Components + LAYOUT, ~400 іконок і ~400 логотипів/зображень в Assets. Перша хвиля — 22 позиції, після неї можна збирати типові екрани: форми, списки, модалки, стани loading/empty/error.

## 👤 КАБІНЕТ

Зроблено за макетом «Кабінет — Персональні дані» (окремий файл Figma, розділ Components). `figma:check` за ним не стежить — лише за «🧩 Components»; зміни звідти переносимо вручну.

- ✅ `GamificationWidget` — gamification-widget: банер GG Leagues або картка гравця (ID з копіюванням, ліга, очки, монети, кінець сезону); `compact` — для згорнутого SideMenu.
- ✅ `ProfileMenu` — menu-desktop / menu-mobile, app banner: `size` md 40px / lg 48px; поточний розділ — `selected` (як у SideMenu); баланс, швидкі плитки, групи пунктів, банер застосунку, вихід, підтримка з мовою (`CountrySelect`) і налаштуваннями.
- Вибір мови (languge bottom sheet states у макеті) — це `CountrySelect`, окремого компонента не потрібно.

## 🛡 ВЕРИФІКАЦІЯ

Зроблено за макетом «Верифікація» → Components iter.2 (`68bItUXCd824bAJMs3wYY4`, вузол `11037:44602`). У «🧩 Components» цих компонентів ще немає; у Storybook вони вже на своїх рівнях атомарного дизайну. `figma:check` за ними не стежить, доки їх не перенесуть у «🧩 Components».

- ✅ `FileUpload` (Molecules/Input/File) — upload-states: default / hover / drag upload (від наведення й перетягування) / loading / success / error; видалення — Button tertiary md. Перевірку формату й розміру робить застосунок.
- ✅ `PaymentMethodCard` (Molecules) — cards: verify-card / verifyng / try-again / rejected / approved, `👀 placeholder-text`, `👀 description-text`, kebab — Button tertiary md 32 (у макеті кнопка 24, приведено до бібліотеки). Логотип методу (payment-methods) — проп `logo`: логотипів платіжок у бібліотеці іконок немає, у продукті приходять з каси.
- ✅ `DocumentUpload` (Organisms) — verify-card-upload разом з verif-type: один загальний організм для будь-якого документа (виписка, документ особи з двома полями). verif-type окремо не використовується, тому окремим компонентом не став; mobile card/iban-less / more — `collapsible`.
- title (кабінет) — не компонент: `PageHeader` layout=desktop зі слотом дії (історія Cabinet). Приведено до бібліотеки: «назад» і ✕ — Button secondary md (у макеті круглі 32 на sunken-2), фільтр — звичайний Select (у макеті dropdown/M 32px), підпис перемикача — праворуч, як у Switch (у макеті ліворуч).

## 🧱 ШАБЛОНИ Й ЕКРАНИ (Core)

Старі флоу Core (вхід, 2FA, OTP, налаштування, каса) перезібрано на бібліотечних компонентах: логіка — з макетів, вигляд — з бібліотеки. Мова інтерфейсу — англійська. Джерела — `teams/core/PATTERNS.md`.

Нове в бібліотеці (ще не в «🧩 Components»):
- ✅ `EmailOrPhoneInput` (Molecules/Input/Email or phone) — поле входу: текст під пошту ↔ телефон (PhoneInput) за першим символом; зібрано з Input і PhoneInput.
- ✅ `CodeInput` (Molecules/Input/Code) — OTP на FieldBox Input; замінює старі клітинки з «Реєстрація — Логін».
- ✅ Таблиця за component sets з Figma: атоми `TableStatusIcon` (status), `TableCell` (content), `TableHeaderCell` (header); молекули `TableRow`, `TableSubRow` (table row, sub-row), `TableCardRow` (card row); організм `Table` (Organisms/Table) лише збирає частини — історія транзакцій з «Депозит / Каса / S2P»: таблиця на bg/surface/base поверх темнішої сторінки; на вузькому контейнері — картки (card row, 9227:65115), місце комірки задає `mobile` колонки, коротший вміст — `mobileCells`. ⚠ Підсвітка рядка — `warning-subtle` (24%), у макеті 10% — такого токена немає; через це сірий текст на підсвіченому рядку має контраст 3.18 (WCAG AA — 4.5). Також нижче AA кольори самої бібліотеки: червоний `feedback/error` на base — 3.78, білий текст на Button primary — 2.91, finance — 3.15. Потрібне рішення по токенах. Статуси з Figma (table row, sub-row, card row): Deposit — Successful / Pending credit / Rejected; Withdrawal — New / New · Canceling / On hold / Successful; статуси й дії налаштовуються в історіях Row, Sub-row і Card row.
- ✅ `Pagination` (Molecules) — стрілки Button tertiary md (у макеті 24px).
- ✅ `BonusBanner` (Molecules/Bonus banner) — бонус за дію (GGPROD-14123, бонус за підтвердження контактів). Розвиток банера зі старого «Реєстрація — Логін» (`KaEDLcjy4h1YDaVY77UiM6`, 5567:6472): градієнт bottom-sheet/default на surface/base, обводка brand 40% замість суцільної, 3D-подарунок 48 зі свіченням (ассет `bonus/gift-3d`, 4×), крапковий патерн у куті, заголовок h3 замість тексту 14 по центру; «i» з тултипом → текстова дія «Details» з модалкою (типово); «i» лишився варіантом `info` — одразу за заголовком, на mobile — bottom sheet. Сірий текст угорі градієнта — 4.4:1, тому вгорі лише білий заголовок.
- ✅ `AuthLayout`, `CabinetLayout` (Templates/Layouts); у CabinetLayout шапка прилипає згори, `tabBar` (mobile) — знизу.

Екрани — у прототипах (`apps/prototypes/src/core`, адреса `/core`), не в Storybook: Login (форма, повторний вхід, 2FA), Phone confirmation, Personal information, Security, Responsible gaming (перегляд, редагування, помилки, confirm, модалка нових гравців, вихід), Cashbox (транзакції, виведення, депозит).

Приведено до бібліотеки: соцкнопки — Button secondary xl з логотипом; «Max» у полях лімітів — Button outline-orange md; рядок методу 2FA — ListCell з бейджем і перемикачем; «назад» і ✕ — Button secondary. Блок полів депозиту — віджет аутсорс-партнера, показано знімком з макета без змін.
