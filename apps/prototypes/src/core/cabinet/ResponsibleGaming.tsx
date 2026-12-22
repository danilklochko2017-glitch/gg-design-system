'use client';

import { ActionGroup, Button, Callout, CalloutMini, Checkbox, Divider, Icons, Input, Modal, SectionHeader, Tabs, useToast, type InputStatus } from '@gg/ui';

const { CashboxDefaultIcon, EditIcon, TimerIcon } = Icons;
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { StickyActions } from '../actions';
import { CabinetChrome } from '../shared';
import { Stack as Gap } from '../auth/parts';
import { LimitCard, PERIOD_END, PERIOD_NAME, Strong } from './LimitCard';
import { PersonalInformation } from './PersonalInformation';
import { HomePage } from '../home/Home';
import { Block, CabinetTitle, Fields, InfoHint, Lead, Panel, Row } from './parts';

// Figma «Responsible Gaming» → GGPROD-13071 (7473:59443): нова модалка для нових гравців, ліміти в кабінеті, редагування, помилки.
// Поле спершу заблоковане (олівець), після олівця — редагується з «Max» (Button outline-orange md); «Max» недоступна, коли значення вже максимальне.
// Правила (граничні випадки 7473:59520): час — день 1–6 год, тиждень 7–21, місяць 22–100; дохід — 15 000 – 10 000 000 UAH;
// витрати рахуються від доходу (15% / 25% / 40%), їх можна лише зменшити, але не нижче 1% доходу (і не нижче 100 UAH).
// Дохід, нижчий за встановлений, і зменшені витрати — попередження. Зміна доходу (зняти фокус чи «Max») перераховує витрати.
// Встановлені ліміти зберігаються у даних флоу й показуються в огляді.

type TimeKey = 'day' | 'week' | 'month';
type SpendKey = 'sDay' | 'sWeek' | 'sMonth';
type Key = TimeKey | 'income' | SpendKey;
export type Values = Record<Key, string>;
type Status = Partial<Record<Key, { status: InputStatus; message: string }>>;

const TIME: Record<TimeKey, { label: string; min: number; max: number }> = {
  day: { label: 'Day, hour', min: 1, max: 6 },
  week: { label: 'Week, hour', min: 7, max: 21 },
  month: { label: 'Month, hour', min: 22, max: 100 },
};
const SPEND: Record<SpendKey, { label: string; share: number }> = {
  sDay: { label: 'Day, UAH', share: 15 },
  sWeek: { label: 'Week, UAH', share: 25 },
  sMonth: { label: 'Month, UAH', share: 40 },
};
const TIME_KEYS = Object.keys(TIME) as TimeKey[];
const SPEND_KEYS = Object.keys(SPEND) as SpendKey[];
const INCOME = { min: 15_000, max: 10_000_000 };
const SPEND_MIN = 100;

/** 4000000 → «4 000 000», як у макетах. */
const money = (v: string | number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** Лише цифри, без нулів на початку; довжину обмежено так, щоб можна було ввести й перевищення. */
const digits = (raw: string) => raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12);

const incomeValid = (v: Values) => Number(v.income) >= INCOME.min && Number(v.income) <= INCOME.max;
const spendCap = (v: Values, k: SpendKey) => Math.floor((Number(v.income) * SPEND[k].share) / 100);
const spendMin = (v: Values) => (incomeValid(v) ? Math.max(SPEND_MIN, Math.ceil(Number(v.income) / 100)) : SPEND_MIN);
/** Витрати від доходу — максимальні значення. */
const withSpend = (v: Values): Values => (incomeValid(v) ? { ...v, ...Object.fromEntries(SPEND_KEYS.map((k) => [k, String(spendCap(v, k))])) } : v);

const DEFAULTS: Values = withSpend({ day: '6', week: '21', month: '100', income: '4000000', sDay: '', sWeek: '', sMonth: '' });
/** Figma «Помилки — максимальний стан»: усі значення поза межами. */
const ERROR_EXAMPLE: Values = { day: '12', week: '32', month: '150', income: '40000000000', sDay: '50', sWeek: '50', sMonth: '50' };

/** Максимум поля для «Max»; null — невідомий (дохід поза межами). */
const maxOf = (v: Values, k: Key): number | null => {
  if (k === 'income') return INCOME.max;
  if (k in TIME) return TIME[k as TimeKey].max;
  return incomeValid(v) ? spendCap(v, k as SpendKey) : null;
};

/**
 * Варіант правил і кроки, куди ведуть кнопки. Флоу розділу — типовий; флоу задачі (GGPROD-14448) задає свій:
 * spend2026 — мінімуми витрат 1 000 / 2 000 / 4 000 UAH, валідація «Value must be between [min] and [max] UAH.»,
 * warning + helptext лише на полі у фокусі, нова підказка витрат і підтвердження зі зведенням.
 */
export interface LimitsVariant {
  spend2026?: boolean;
  /** Поля спершу заблоковані олівцями (перше встановлення); false — одразу доступні (редагування встановлених). */
  locked?: boolean;
  /** false — в огляді без «Change limits» (одразу після першого встановлення). */
  changeable?: boolean;
  /** Модалка сталої висоти: місце під помилки й попередження зарезервоване завжди. */
  fixedHeight?: boolean;
  /** Префікс ключів даних флоу: кілька сценаріїв в одному флоу не змішують ліміти. */
  prefix?: string;
  /** Ліміти, з якими відкривається сценарій. */
  defaults?: Values;
  /** id кроків: форма, підтвердження, огляд, вихід із модалки. */
  steps?: Partial<Record<'form' | 'confirm' | 'overview' | 'exit', string>>;
}

const VariantContext = createContext<LimitsVariant>({});
export const LimitsVariantProvider = VariantContext.Provider;
const useVariant = () => useContext(VariantContext);
const stepOf = (v: LimitsVariant, k: 'form' | 'confirm' | 'overview' | 'exit', fallback: string) => v.steps?.[k] ?? fallback;

/** GGPROD-14448: мінімум кожного ліміту витрат — фіксований. */
const SPEND_MIN_2026: Record<SpendKey, number> = { sDay: 1_000, sWeek: 2_000, sMonth: 4_000 };
const INCOME_WARNING = 'Lower income may reduce your spending limits and affect your ability to deposit.';
const SPEND_WARNING_2026 = 'Lower limits may restrict your ability to make deposits.';

/**
 * Помилки й попередження за правилами Figma; base — встановлені ліміти (з ними порівнюється дохід).
 * spend2026: попередження лише на полі у фокусі (focus), error має пріоритет.
 */
function validate(v: Values, base: Values, variant: LimitsVariant = {}, focus: Key | null = null): Status {
  const out: Status = {};
  TIME_KEYS.forEach((k) => {
    const n = Number(v[k]);
    if (!v[k] || n < TIME[k].min || n > TIME[k].max) out[k] = { status: 'error', message: `Value must be between ${TIME[k].min} and ${TIME[k].max} hours.` };
  });
  if (!incomeValid(v)) out.income = { status: 'error', message: `Value must be between ${money(INCOME.min)} and ${money(INCOME.max)} UAH.` };
  // spend2026: warning лише на полі у фокусі й лише коли дохід нижчий за початковий (4 000 000 у першому встановленні, встановлений — у редагуванні).
  else if (Number(v.income) < Number(base.income) && (!variant.spend2026 || focus === 'income')) out.income = { status: 'warning', message: INCOME_WARNING };
  SPEND_KEYS.forEach((k) => {
    const n = Number(v[k]);
    if (variant.spend2026) {
      const min = SPEND_MIN_2026[k];
      const max = incomeValid(v) ? spendCap(v, k) : null;
      if (!v[k] || n < min || (max !== null && n > max))
        out[k] = { status: 'error', message: max === null ? `Value must be at least ${money(min)} UAH.` : `Value must be between ${money(min)} and ${money(max)} UAH.` };
      else if (focus === k && max !== null && n < max) out[k] = { status: 'warning', message: SPEND_WARNING_2026 };
      return;
    }
    const min = spendMin(v);
    if (!v[k] || n < min) out[k] = { status: 'error', message: `Must be at least ${money(min)} UAH` };
    else if (incomeValid(v) && n > spendCap(v, k)) out[k] = { status: 'error', message: `Cannot exceed ${money(spendCap(v, k))} UAH (${SPEND[k].share}% of your income)` };
    else if (incomeValid(v) && n < spendCap(v, k)) out[k] = { status: 'warning', message: 'Lower limits may reduce your ability to deposit' };
  });
  return out;
}

const hasErrors = (s: Status) => Object.values(s).some((e) => e?.status === 'error');

/** Чи є значення, нижче за стандартне (ліміти, з якими відкрилась форма першого встановлення). */
const belowStandard = (v: Values, variant: LimitsVariant) => {
  const std = variant.defaults ?? DEFAULTS;
  return (Object.keys(std) as Key[]).some((k) => Number(v[k]) < Number(std[k]));
};

/** Встановлені ліміти й чернетка, яку редагує гравець (переживає перехід до підтвердження). */
function useLimits() {
  const variant = useVariant();
  const p = variant.prefix ?? '';
  const [saved, setSaved] = useFlowData<Values>(`${p}limits`, variant.defaults ?? DEFAULTS);
  const [draft, setDraft] = useFlowData<Values>(`${p}draft`, saved);
  return { variant, saved, setSaved, draft, setDraft, status: validate(draft, saved, variant) };
}

/** Figma «Тултип витрат» (7473:59572): абзац, порожній рядок, список, порожній рядок, абзац. */
const TipText = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};

  /* Відступ між абзацами й списком — лише gap 16; браузерні margin у p / ul прибираємо (інакше 14 + 16 + 14). */
  & > p,
  & > ul {
    margin: 0;
  }
`;

const SPEND_TOOLTIP = (
  <TipText>
    <p>After you specify your average monthly income, the system automatically calculates your spending limits:</p>
    <ul>
      <li>per day — 15% of your income;</li>
      <li>per week — 25% of your income;</li>
      <li>per month — 40% of your income.</li>
    </ul>
    <p>You can reduce each limit separately, but not below 1% of your average monthly income.</p>
  </TipText>
);

/** GGPROD-14448 «Spending limits tooltip». */
const SPEND_TOOLTIP_2026 = (
  <TipText>
    <p>You can set your spending limits within the following ranges:</p>
    <ul>
      <li>per day — from 1 000 UAH to 15% of your average monthly income;</li>
      <li>per week — from 2 000 UAH to 25% of your average monthly income;</li>
      <li>per month — from 4 000 UAH to 40% of your average monthly income.</li>
    </ul>
  </TipText>
);

/** У Figma цієї версії підказки для часу немає — за зразком White version (7458:33358), з межами цієї. */
/** «i» у навбарі (mobile) — bottom sheet про розділ. Figma: «Responsible gaming» (5828:31062). */
const PAGE_INFO = 'If you reach any of your set limits, you will be unable to make further deposits or continue playing until the next limit period begins.';

const TIME_TOOLTIP = (
  <>
    <p>Time limits define your playing duration for the following periods:</p>
    <ul>
      <li>calendar day: 1 to 6 hours.</li>
      <li>calendar week: 7 to 21 hours.</li>
      <li>calendar month: 22 to 100 hours.</li>
    </ul>
  </>
);

/** Найдовше повідомлення поля — під нього у fixedHeight завжди є місце (на вузькій колонці воно займає два рядки). */
const longestMessage = (k: Key) => (k === 'income' ? INCOME_WARNING : k in TIME ? `Value must be between ${TIME.month.min} and ${TIME.month.max} hours.` : SPEND_WARNING_2026);

/** Повідомлення поверх невидимого найдовшого: висота під полем однакова з повідомленням і без нього. */
const Reserved = styled.span`
  display: grid;

  & > * {
    grid-area: 1 / 1;
  }

  & > :first-child {
    visibility: hidden;
  }
`;

/** Форма лімітів: час (дні / тижні / місяці, години) і витрати від середнього місячного доходу. */
function LimitsForm({ flat }: { flat?: boolean }) {
  const { variant, draft, setDraft, saved } = useLimits();
  // Поле у фокусі: у spend2026 попередження показуємо лише на ньому.
  const [focus, setFocus] = useState<Key | null>(null);
  const status = validate(draft, saved, variant, focus);
  // Розблоковані олівцем поля; поле з помилкою чи попередженням завжди редагується; locked: false — олівців немає.
  const [open, setOpen] = useState<Set<Key>>(new Set());

  const field = (k: Key, label: string) => {
    const st = status[k];
    const editable = variant.locked === false || open.has(k) || Boolean(st);
    const max = maxOf(draft, k);
    // fixedHeight: висота модалки не змінюється, коли з'являється помилка чи попередження.
    const caption = (text?: string) =>
      flat && variant.fixedHeight ? (
        <Reserved>
          <span aria-hidden>{longestMessage(k)}</span>
          <span>{text}</span>
        </Reserved>
      ) : (
        text
      );
    const setMax = () => max !== null && setDraft(k === 'income' ? withSpend({ ...draft, income: String(max) }) : { ...draft, [k]: String(max) });
    return (
      <Input
        key={k}
        label={label}
        inputMode="numeric"
        value={money(draft[k])}
        // GGPROD-14448 (Figma: field state=disabled): заблоковане олівцем поле — disabled, олівець лишається активним.
        {...(variant.spend2026 ? { disabled: !editable } : { readOnly: !editable })}
        // Figma: у полях лімітів немає очищення — лише «Max».
        clearable={false}
        onChange={(e) => {
          const next = { ...draft, [k]: digits(e.target.value) };
          // spend2026: новий дохід одразу встановлює нові максимальні ліміти витрат (без очікування зняття фокусу).
          setDraft(variant.spend2026 && k === 'income' && incomeValid(next) ? withSpend(next) : next);
        }}
        // Figma: значення зберігається, коли знімають фокус; новий дохід перераховує витрати.
        onFocus={() => setFocus(k)}
        onBlur={() => {
          setFocus((f) => (f === k ? null : f));
          if (k === 'income') setDraft(withSpend(draft));
        }}
        trailing={
          editable ? (
            <Button variant="outline-orange" size="md" disabled={max === null || Number(draft[k]) === max} onClick={setMax}>
              Max
            </Button>
          ) : (
            <Button variant="tertiary" size="md" icon={<EditIcon />} aria-label={`Edit ${label.toLowerCase()}`} onClick={() => setOpen((prev) => new Set(prev).add(k))} />
          )
        }
        helpText={caption()}
        {...(st ? { status: st.status, message: caption(st.message) } : {})}
      />
    );
  };

  const time = (
    <>
      {/* Figma: «i» одразу за заголовком (gap 4), а не праворуч. */}
      <SectionHeader
        title={
          <>
            Time limits
            <InfoHint label="About time limits" title="Time limits">{TIME_TOOLTIP}</InfoHint>
          </>
        }
        description="Set the maximum time you want to spend playing."
      />
      <Fields $cols={3}>{TIME_KEYS.map((k) => field(k, TIME[k].label))}</Fields>
    </>
  );
  const spending = (
    <>
      <SectionHeader
        title={
          <>
            Spending limits
            <InfoHint label="About spending limits" title="Spending limits">{variant.spend2026 ? SPEND_TOOLTIP_2026 : SPEND_TOOLTIP}</InfoHint>
          </>
        }
        description="Limits on game spending based on average monthly income."
      />
      {field('income', 'Average monthly income, UAH')}
      <Fields $cols={3}>{SPEND_KEYS.map((k) => field(k, SPEND[k].label))}</Fields>
    </>
  );

  // У модалці відступи дає саме вікно (16): розділи без власних відступів, між ними — лінія (Figma 7473:59571).
  if (flat)
    return (
      <Stack>
        <Section>{time}</Section>
        <Divider />
        <Section>{spending}</Section>
      </Stack>
    );
  return (
    <>
      <Block>{time}</Block>
      <Block>{spending}</Block>
    </>
  );
}

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['16']};
`;

const PERIOD: Record<TimeKey, SpendKey> = { day: 'sDay', week: 'sWeek', month: 'sMonth' };

const CONFIRM_TEXT = 'Lower limits may be reached sooner, making deposits or gaming unavailable until the current period ends.';

/** GGPROD-14448: текст підтвердження (Figma, секція задачі). */
const CONFIRM_TEXT_2026 = 'Lower limits may be reached sooner. Once you reach your set limits, you won’t be able to deposit or play.';

/** Figma: text/L-16 base, content/usual/regular. */
const ConfirmText = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['l-16-base']};
`;

/**
 * Підтвердження: головна дія — безпечна («Reset changes»), як у правилах Core.
 * spend2026 — за Figma задачі: текст і Callout warning (inline-banner) замість CalloutMini.
 */
function ConfirmLimits({ onReset, onApply }: { onReset: () => void; onApply: () => void }) {
  const { variant } = useLimits();
  if (variant.spend2026)
    return (
      <Modal
        open
        onClose={onReset}
        title="Confirm these limits?"
        closeLabel="Close"
        backLabel="Back"
        actions={<ActionGroup align="vertical-centred" primary={{ label: 'Reset changes', onClick: onReset }} secondary={{ label: 'Apply limits', onClick: onApply }} />}
      >
        <Gap $gap="16">
          <ConfirmText>{CONFIRM_TEXT_2026}</ConfirmText>
          <Callout variant="warning" title="Limits can be increased from the 1st of next month." />
        </Gap>
      </Modal>
    );
  return (
    <Modal
      open
      onClose={onReset}
      title="Confirm these limits?"
      closeLabel="Close" backLabel="Back"
      actions={<ActionGroup align="vertical-centred" primary={{ label: 'Reset changes', onClick: onReset }} secondary={{ label: 'Apply limits', onClick: onApply }} />}
    >
      <Gap $gap="12">
        {CONFIRM_TEXT}
        <CalloutMini variant="warning">Limits can be increased from the 1st of next month.</CalloutMini>
      </Gap>
    </Modal>
  );
}

function Overview() {
  const { go } = useFlow();
  const { saved, setDraft, variant } = useLimits();
  const [period, setPeriod] = useState<TimeKey>('day');
  const change = () => {
    setDraft(saved);
    go(stepOf(variant, 'form', 'edit'));
  };
  return (
    <>
      <Lead>When you reach the set limits, you will not be able to top up your balance, play, or place bets until the start of a new period.</Lead>
      <LimitCard
        defaultOpen={!variant.spend2026}
        icon={<TimerIcon />}
        title="Time Limits"
        description="Check your current gaming time limits."
        items={TIME_KEYS.map((k) => ({ title: `${PERIOD_NAME[k]}: ${saved[k]} h`, note: PERIOD_END[k] }))}
      />
      <LimitCard
        defaultOpen={!variant.spend2026}
        icon={<CashboxDefaultIcon />}
        title="Spending limits"
        description="Check your current spending limits."
        extra={<Strong>Average monthly income: {money(saved.income)} UAH</Strong>}
        items={TIME_KEYS.map((k) => ({ title: `${PERIOD_NAME[k]}: ${money(saved[PERIOD[k]])} UAH`, note: PERIOD_END[k] }))}
      />
      {variant.changeable !== false && (
        <StickyActions sticky={<ActionGroup align="vertical-centred" primary={{ label: 'Change limits', onClick: change }} />}>
          <Row>
            <Button variant="primary" size="lg" onClick={change}>
              Change limits
            </Button>
          </Row>
        </StickyActions>
      )}
      <Panel>
        <Block $gap="12">
          <Lead>Play responsibly, control your time and expenses.</Lead>
          <Tabs
            variant="segment"
            aria-label="Period"
            value={period}
            onChange={(v) => setPeriod(v as TimeKey)}
            items={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
          />
          <Fields>
            {/* Figma (коментар 06.11.2026): у віджеті — приклад використаного: час «00 h 05 min 00 s», витрати «1 234 567,05 UAH». */}
            <Input label="Time limit" value="00 h 05 min 00 s" readOnly />
            <Input label="Spending limit" value="1 234 567,05 UAH" readOnly />
          </Fields>
          <Checkbox label="I have read the information" defaultChecked />
        </Block>
      </Panel>
    </>
  );
}

/** Відкритий напряму крок «з помилками»: чернетка — значення з макета помилок. */
function useErrorExample(on?: boolean) {
  const { setDraft } = useLimits();
  useEffect(() => {
    if (on) setDraft(ERROR_EXAMPLE);
    // Лише при відкритті кроку.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** Сторінка «Responsible gaming» у кабінеті: огляд, форма, приклад помилок, підтвердження поверх форми. */
export function Page({ mode }: { mode: 'overview' | 'edit' | 'errors' | 'confirm' }) {
  const { go } = useFlow();
  const toast = useToast();
  const { variant, saved, setSaved, draft, setDraft, status } = useLimits();
  useErrorExample(mode === 'errors');
  // Бейдж «Set limits» — лише поки ліміти ще не встановлено (редагування встановлених — без бейджа).
  const badge = mode !== 'overview' && variant.locked !== false;
  // GGPROD-14448 (коментар у Figma): у редагуванні встановлених «Set limits» неактивна, доки нічого не змінили.
  const unchanged = variant.spend2026 && variant.locked === false && (Object.keys(saved) as Key[]).every((k) => saved[k] === draft[k]);
  const apply = () => {
    setSaved(draft);
    toast.show({ variant: 'success', title: 'Limits successfully set' });
    go(stepOf(variant, 'overview', 'overview'));
  };
  // Перше встановлення (spend2026): підтвердження лише якщо щось нижче стандартного, інакше — одразу застосувати.
  const setLimits = () => (variant.spend2026 && variant.locked !== false && !belowStandard(draft, variant) ? apply() : go(stepOf(variant, 'confirm', 'confirm')));
  return (
    <CabinetChrome current="responsible" badges={badge ? { responsible: 'Set limits' } : {}}>
      <CabinetTitle title="Responsible gaming" info={{ label: 'About responsible gaming', title: 'Responsible gaming', content: PAGE_INFO }} />
      {mode === 'overview' ? (
        <Overview />
      ) : (
        <Panel>
          <LimitsForm />
          {/* На телефоні — Action group на всю ширину, зафіксований над Tab bar (не гортається з формою); на desktop — кнопки в рядку. */}
          <StickyActions
            sticky={
              <ActionGroup
                align="vertical-centred"
                primary={{ label: 'Set limits', onClick: setLimits, disabled: hasErrors(status) || unchanged }}
                secondary={{ label: 'Cancel', onClick: () => go(stepOf(variant, 'overview', 'overview')) }}
              />
            }
          >
            <Block>
              <Row>
                <Button variant="secondary" size="lg" onClick={() => go(stepOf(variant, 'overview', 'overview'))}>
                  Cancel
                </Button>
                <Button variant="primary" size="lg" disabled={hasErrors(status) || unchanged} onClick={setLimits}>
                  Set limits
                </Button>
              </Row>
            </Block>
          </StickyActions>
        </Panel>
      )}
      {mode === 'confirm' && (
        <ConfirmLimits
          onReset={() => {
            setDraft(saved);
            go(stepOf(variant, 'form', 'edit'));
          }}
          onApply={() => {
            setSaved(draft);
            toast.show({ variant: 'success', title: 'Limits successfully set' });
            go(stepOf(variant, 'overview', 'overview'));
          }}
        />
      )}
    </CabinetChrome>
  );
}

/** Під модалкою нового гравця: GGPROD-14448 — головна для авторизованого гравця (home · authorized), інакше — Personal information. */
function Backdrop({ children }: { children: ReactNode }) {
  const { variant } = useLimits();
  if (variant.spend2026)
    return (
      <>
        <HomePage />
        {children}
      </>
    );
  return <PersonalInformation>{children}</PersonalInformation>;
}

const EXIT_TEXT = 'We don’t like long setups either, but these limits are your ticket to the game. Set them now so you don’t have to worry about technical issues later.';

/** Модалка нових гравців: та сама форма; «Reset changes» скидає введене. У вікні виходу «Set default limits» ставить стандартні ліміти. */
export function NewPlayerModal({ errors, exit }: { errors?: boolean; exit?: boolean }) {
  const { go } = useFlow();
  const toast = useToast();
  const { variant, saved, setSaved, draft, setDraft, status } = useLimits();
  // Вікно виходу (spend2026): введене без помилок — застосувати його, інакше стандартні ліміти.
  const applyFromExit = () => {
    setSaved(hasErrors(status) ? (variant.defaults ?? DEFAULTS) : draft);
    toast.show({ variant: 'success', title: 'Limits successfully set' });
    go(stepOf(variant, 'overview', 'overview'));
  };
  // spend2026: підтвердження лише якщо якесь значення нижче стандартного; інакше «Set limits» одразу застосовує.
  const setLimits = () => {
    if (variant.spend2026 && !belowStandard(draft, variant)) {
      setSaved(draft);
      toast.show({ variant: 'success', title: 'Limits successfully set' });
      go(stepOf(variant, 'overview', 'overview'));
    } else go(stepOf(variant, 'confirm', 'confirm'));
  };
  const form = stepOf(variant, 'form', 'new-player-modal');
  // Після скидання форма монтується заново — поля знову заблоковані.
  const [round, setRound] = useState(0);
  useErrorExample(errors);
  const setDefaults = () => {
    setSaved(variant.defaults ?? DEFAULTS);
    setDraft(variant.defaults ?? DEFAULTS);
    toast.show({ variant: 'success', title: 'Default limits set' });
    go(stepOf(variant, 'overview', 'overview'));
  };
  return (
    <Backdrop>
      <Modal
        open={!exit}
        onClose={() => go(stepOf(variant, 'exit', 'new-player-modal-exit'))}
        size="lg"
        title="Set responsible gaming limits"
        closeLabel="Close" backLabel="Back"
        actions={
          <ActionGroup
            align="horizontal-trailed"
            // GGPROD-14448 (коментарі у Figma): у модалці — «Set limits» і «Cancel»; Cancel, як і раніше, скидає введене.
            primary={{ label: variant.spend2026 ? 'Set limits' : 'Apply limits', disabled: hasErrors(status), onClick: setLimits }}
            secondary={{
              label: variant.spend2026 ? 'Cancel' : 'Reset changes',
              // spend2026: Cancel — як ✕, відкриває «Shall we finish with the formalities?».
              onClick: variant.spend2026
                ? () => go(stepOf(variant, 'exit', 'new-player-modal-exit'))
                : () => {
                    setDraft(saved);
                    setRound(round + 1);
                  },
            }}
          />
        }
      >
        <LimitsForm key={round} flat />
      </Modal>
      <Modal
        open={Boolean(exit)}
        onClose={() => go(form)}
        title="Shall we finish with the formalities?"
        closeLabel="Close" backLabel="Back"
        actions={
          // GGPROD-14448 (Figma 9059:29947): лише «Set limits» — назад до форми; без «Set default limits».
          variant.spend2026 ? (
            // «Set limits» у вікні виходу — застосувати ліміти, закрити й показати тост (як на кроці «Ліміти встановлено»).
            <ActionGroup align="vertical-centred" primary={{ label: 'Set limits', onClick: applyFromExit }} />
          ) : (
            <ActionGroup
              align="vertical-centred"
              primary={{ label: 'Set limits', onClick: () => go(form) }}
              secondary={{ label: 'Set default limits', onClick: setDefaults }}
            />
          )
        }
      >
        {variant.spend2026 ? <ConfirmText>{EXIT_TEXT}</ConfirmText> : EXIT_TEXT}
      </Modal>
    </Backdrop>
  );
}

/** Підтвердження з модалки нового гравця: поверх тієї ж сторінки. «Apply limits» — зберегти й закрити (редирект на тригер), «Reset changes» — до форми зі стандартними значеннями. */
export function NewPlayerConfirm() {
  const { go } = useFlow();
  const toast = useToast();
  const { variant, saved, setSaved, draft, setDraft } = useLimits();
  return (
    <Backdrop>
      <ConfirmLimits
        onReset={() => {
          setDraft(saved);
          go(stepOf(variant, 'form', 'new-player-modal'));
        }}
        onApply={() => {
          setSaved(draft);
          toast.show({ variant: 'success', title: 'Limits successfully set' });
          go(stepOf(variant, 'overview', 'overview'));
        }}
      />
    </Backdrop>
  );
}

const RULES = 'Час: день 1–6, тиждень 7–21, місяць 22–100 год. Дохід 15 000 – 10 000 000 UAH; витрати ≤ 15% / 25% / 40% доходу й ≥ 1% (мін. 100 UAH).';

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'new-player-modal',
    label: 'Модалка нового гравця',
    note: `Поля відкриваються олівцем; «Max» недоступна на максимумі. Дохід нижче встановленого — попередження, перераховує витрати. Apply limits → підтвердження; Reset changes — скинути введене; ✕ → «Shall we finish…».\n${RULES}`,
    Component: () => <NewPlayerModal />,
  },
  { id: 'new-player-modal-exit', label: 'Модалка нового гравця · вихід', note: 'Set limits — назад до форми, Set default limits — стандартні ліміти.', Component: () => <NewPlayerModal exit /> },
  { id: 'new-player-modal-errors', label: 'Модалка нового гравця · помилки', note: `Значення поза межами: «Apply limits» недоступна, доки є помилки.\n${RULES}`, Component: () => <NewPlayerModal errors /> },
  { id: 'confirm', label: 'Підтвердження лімітів', note: 'Reset changes — до редагування зі встановленими значеннями; Apply limits — зберегти, тост і огляд.', Component: () => <Page mode="confirm" /> },
  { id: 'overview', label: 'Огляд лімітів', note: 'Встановлені ліміти (те, що застосували). «Change limits» → редагування.', Component: () => <Page mode="overview" /> },
  { id: 'edit', label: 'Редагування лімітів', note: `Поля відкриваються олівцем; «Max» підставляє максимум і недоступна на ньому. «Set limits» недоступна, доки є помилки.\n${RULES}`, Component: () => <Page mode="edit" /> },
  { id: 'errors', label: 'Редагування · помилки', note: `Значення з макета помилок; виправте — помилки зникають.\n${RULES}`, Component: () => <Page mode="errors" /> },
];
