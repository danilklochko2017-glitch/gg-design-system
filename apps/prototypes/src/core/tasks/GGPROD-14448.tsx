'use client';

import type { ComponentType } from 'react';
import { LimitsVariantProvider, NewPlayerConfirm, NewPlayerModal, Page, type LimitsVariant, type Values } from '../cabinet/ResponsibleGaming';
import type { FlowStep } from '../flow';
import { HomePage } from '../home/Home';

// GGPROD-14448: оновлення дизайну редагування лімітів витрат (актуалізація GGPROD-13071).
// Figma — секція 9007:23766 на сторінці Web-flow файлу «Responsible Gaming».
// Екрани — з флоу розділу Responsible gaming з варіантом spend2026:
// мінімуми витрат 1 000 / 2 000 / 4 000 UAH, максимум — 15% / 25% / 40% доходу; «Value must be between [min] and [max] UAH.»;
// warning + helptext лише на полі у фокусі (дохід — на доході, ліміт — на ліміті), error має пріоритет;
// зміна доходу одразу перераховує ліміти до максимуму, відкриті поля лишаються відкритими; warning доходу — лише коли він нижчий за початковий;
// підтвердження — текст і Callout warning, головна дія «Reset changes», другорядна «Apply limits»; лише якщо щось нижче стандартного.
// Правки PM 04.11: Cancel у модалці = ✕ (вікно виходу); «Set limits» у вікні виходу застосовує й показує тост; огляд сценарію 2 — без «Change limits».

const S1 = 'Сценарій 1 · модалка нового гравця';
const S2 = 'Сценарій 2 · кабінет, перше встановлення';
const S3 = 'Сценарій 3 · редагування встановлених лімітів';
const S4 = 'Сценарій 4 · модалка сталої висоти';

/** Перше встановлення: дохід 4 000 000 → максимуми 600 000 / 1 000 000 / 1 600 000. */
const FIRST: Values = { day: '6', week: '21', month: '100', income: '4000000', sDay: '600000', sWeek: '1000000', sMonth: '1600000' };
/** Встановлені раніше: дохід 2 000 000, ліміти зменшено (максимуми 300 000 / 500 000 / 800 000). */
const SAVED: Values = { day: '6', week: '21', month: '100', income: '2000000', sDay: '200000', sWeek: '400000', sMonth: '600000' };

const V1: LimitsVariant = { spend2026: true, prefix: 's1-', defaults: FIRST, steps: { form: 's1-form', confirm: 's1-confirm', overview: 's1-done', exit: 's1-exit' } };
const V2: LimitsVariant = { spend2026: true, changeable: false, prefix: 's2-', defaults: FIRST, steps: { form: 's2-form', confirm: 's2-confirm', overview: 's2-overview' } };
const V3: LimitsVariant = { spend2026: true, locked: false, prefix: 's3-', defaults: SAVED, steps: { form: 's3-form', confirm: 's3-confirm', overview: 's3-overview' } };
/** Як сценарій 1, але висота модалки однакова з помилками й без них. */
const V4: LimitsVariant = { ...V1, fixedHeight: true, prefix: 's4-', steps: { form: 's4-form', confirm: 's4-confirm', overview: 's4-done', exit: 's4-exit' } };

/** Екран розділу з правилами сценарію. */
const step = (variant: LimitsVariant, Screen: ComponentType): ComponentType =>
  function Step() {
    return (
      <LimitsVariantProvider value={variant}>
        <Screen />
      </LimitsVariantProvider>
    );
  };

const RANGE_1 = 'Межі для доходу 2 000 000: день 1 000 – 300 000, тиждень 2 000 – 500 000, місяць 4 000 – 800 000 UAH.';
const RANGE_2 = 'Межі для доходу 4 000 000: день 1 000 – 600 000, тиждень 2 000 – 1 000 000, місяць 4 000 – 1 600 000 UAH.';
const RANGE_3 = 'Межі для доходу 1 000 000: день 1 000 – 150 000, тиждень 2 000 – 250 000, місяць 4 000 – 400 000 UAH.';

export const steps: FlowStep[] = [
  {
    id: 's1-form',
    section: S1,
    label: 'Форма лімітів',
    note: `Усі поля заблоковані олівцями; дохід 4 000 000 → 600 000 / 1 000 000 / 1 600 000. Олівець відкриває поле. Дохід → 2 000 000 і зняти фокус (чи «Max») — ліміти стають 300 000 / 500 000 / 800 000, відкриті поля лишаються відкритими. День → 200 000: warning лише у фокусі; «Max» повертає 300 000. ${RANGE_1} Set limits → підтвердження, лише якщо якесь значення нижче стандартного (інакше — одразу застосувати); Cancel і ✕ → «Shall we finish…».`,
    Component: step(V1, () => <NewPlayerModal />),
  },
  { id: 's1-exit', section: S1, label: 'Вихід із модалки', note: 'Figma 9059:29947: «Set limits» — застосувати введене (з помилками — стандартні ліміти), вікно закривається, тост «Limits successfully set»; ✕ — назад до форми.', Component: step(V1, () => <NewPlayerModal exit />) },
  {
    id: 's1-confirm',
    section: S1,
    label: 'Підтвердження',
    note: 'Текст і Callout «Limits can be increased from the 1st of next month.». Reset changes (головна) — до форми зі стандартними значеннями; Apply limits — зберегти (редирект на тригер).',
    Component: step(V1, NewPlayerConfirm),
  },
  { id: 's1-done', section: S1, label: 'Ліміти встановлено', note: 'Модалка закрилась — гравець лишається на головній (редирект на тригер), тост «Limits successfully set».', Component: () => <HomePage /> },
  {
    id: 's2-form',
    section: S2,
    label: 'Форма лімітів у кабінеті',
    note: `Поля заблоковані олівцями; дохід 4 000 000 → 600 000 / 1 000 000 / 1 600 000. ${RANGE_2} Перерахунок, warning, «Max» і валідація — як у сценарії 1. Set limits → підтвердження лише якщо щось нижче стандартного, інакше — одразу огляд.`,
    Component: step(V2, () => <Page mode="edit" />),
  },
  { id: 's2-confirm', section: S2, label: 'Підтвердження', note: 'Apply limits — зберегти й огляд; Reset changes — до форми.', Component: step(V2, () => <Page mode="confirm" />) },
  { id: 's2-overview', section: S2, label: 'Огляд лімітів', note: 'Застосовані ліміти, без «Change limits».', Component: step(V2, () => <Page mode="overview" />) },
  {
    id: 's3-overview',
    section: S3,
    label: 'Огляд встановлених лімітів',
    note: 'Дохід 2 000 000; ліміти 200 000 / 400 000 / 600 000 при максимумі 300 000 / 500 000 / 800 000. «Change limits» → форма.',
    Component: step(V3, () => <Page mode="overview" />),
  },
  {
    id: 's3-form',
    section: S3,
    label: 'Редагування',
    note: `Олівців немає, поля одразу доступні; при відкритті warning немає. Зменшити: 150 000 / 300 000 / 500 000 — warning лише на полі у фокусі. «Max» → 300 000 / 500 000 / 800 000. Дохід → 1 000 000 — ліміти 150 000 / 250 000 / 400 000. «Set limits» неактивна, доки нічого не змінили. ${RANGE_3}`,
    Component: step(V3, () => <Page mode="edit" />),
  },
  { id: 's3-confirm', section: S3, label: 'Підтвердження', note: 'Підвищення діє з 1-го числа наступного місяця. Apply limits — зберегти й огляд; Reset changes — до встановлених лімітів.', Component: step(V3, () => <Page mode="confirm" />) },
  {
    id: 's4-form',
    section: S4,
    label: 'Форма лімітів · стала висота',
    note: `Правила — як у сценарії 1. Під кожним полем зарезервоване місце під повідомлення: вікно однакової висоти з помилками, попередженнями й без них. ${RANGE_2}`,
    Component: step(V4, () => <NewPlayerModal />),
  },
  { id: 's4-exit', section: S4, label: 'Вихід із модалки', note: 'Як у сценарії 1: «Set limits» — застосувати введене, ✕ — назад до форми.', Component: step(V4, () => <NewPlayerModal exit />) },
  { id: 's4-confirm', section: S4, label: 'Підтвердження', note: 'Як у сценарії 1: Reset changes — до форми, Apply limits — зберегти.', Component: step(V4, NewPlayerConfirm) },
  { id: 's4-done', section: S4, label: 'Ліміти встановлено', note: 'Гравець лишається на головній, тост «Limits successfully set».', Component: () => <HomePage /> },
];
