'use client';

import { ActionGroup, Button, CalloutMini, Checkbox, Divider, Icons, Input, Modal, SectionHeader, Tabs, Tooltip, useToast, type InputStatus } from '@gg/ui';

const { CashboxDefaultIcon, EditIcon, InfoIcon, TimerIcon } = Icons;
import { useEffect, useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { CabinetChrome } from '../shared';
import { Stack as Gap } from '../auth/parts';
import { LimitCard, PERIOD_END, PERIOD_NAME, Strong } from './LimitCard';
import { PersonalInformation } from './PersonalInformation';
import { Block, CabinetTitle, Fields, Lead, Panel, Row } from './parts';

// Figma «Responsible Gaming» → GGPROD-13071 (7473:59443): нова модалка для нових гравців, ліміти в кабінеті, редагування, помилки.
// Поле спершу заблоковане (олівець), після олівця — редагується з «Max» (Button outline-orange md); «Max» недоступна, коли значення вже максимальне.
// Правила (граничні випадки 7473:59520): час — день 1–6 год, тиждень 7–21, місяць 22–100; дохід — 15 000 – 10 000 000 UAH;
// витрати рахуються від доходу (15% / 25% / 40%), їх можна лише зменшити, але не нижче 1% доходу (і не нижче 100 UAH).
// Дохід, нижчий за встановлений, і зменшені витрати — попередження. Зміна доходу (зняти фокус чи «Max») перераховує витрати.
// Встановлені ліміти зберігаються у даних флоу й показуються в огляді.

type TimeKey = 'day' | 'week' | 'month';
type SpendKey = 'sDay' | 'sWeek' | 'sMonth';
type Key = TimeKey | 'income' | SpendKey;
type Values = Record<Key, string>;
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

/** Помилки й попередження за правилами Figma; base — встановлені ліміти (з ними порівнюється дохід). */
function validate(v: Values, base: Values): Status {
  const out: Status = {};
  TIME_KEYS.forEach((k) => {
    const n = Number(v[k]);
    if (!v[k] || n < TIME[k].min || n > TIME[k].max) out[k] = { status: 'error', message: `Value must be between ${TIME[k].min} and ${TIME[k].max} hours.` };
  });
  if (!incomeValid(v)) out.income = { status: 'error', message: `Value must be between ${money(INCOME.min)} and ${money(INCOME.max)} UAH.` };
  else if (Number(v.income) < Number(base.income))
    out.income = { status: 'warning', message: 'Lower income may reduce your spending limits and affect your ability to deposit.' };
  SPEND_KEYS.forEach((k) => {
    const n = Number(v[k]);
    const min = spendMin(v);
    if (!v[k] || n < min) out[k] = { status: 'error', message: `Must be at least ${money(min)} UAH` };
    else if (incomeValid(v) && n > spendCap(v, k)) out[k] = { status: 'error', message: `Cannot exceed ${money(spendCap(v, k))} UAH (${SPEND[k].share}% of your income)` };
    else if (incomeValid(v) && n < spendCap(v, k)) out[k] = { status: 'warning', message: 'Lower limits may reduce your ability to deposit' };
  });
  return out;
}

const hasErrors = (s: Status) => Object.values(s).some((e) => e?.status === 'error');

/** Встановлені ліміти й чернетка, яку редагує гравець (переживає перехід до підтвердження). */
function useLimits() {
  const [saved, setSaved] = useFlowData<Values>('limits', DEFAULTS);
  const [draft, setDraft] = useFlowData<Values>('draft', saved);
  return { saved, setSaved, draft, setDraft, status: validate(draft, saved) };
}

/** Пояснення до розділу — Tooltip на кнопці «i» (Button tertiary md). Figma: position=left-bottom — під кнопкою, від лівого краю. */
function Info({ label, text }: { label: string; text: ReactNode }) {
  return (
    <Tooltip closeLabel="Close" content={text} side="bottom" align="start">
      <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={label} />
    </Tooltip>
  );
}

/** Figma «Тултип витрат» (7473:59572): абзац, порожній рядок, список, порожній рядок, абзац. */
const TipText = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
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

/** У Figma цієї версії підказки для часу немає — за зразком White version (7458:33358), з межами цієї. */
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

/** Форма лімітів: час (дні / тижні / місяці, години) і витрати від середнього місячного доходу. */
function LimitsForm({ flat }: { flat?: boolean }) {
  const { draft, setDraft, status } = useLimits();
  // Розблоковані олівцем поля; поле з помилкою чи попередженням завжди редагується.
  const [open, setOpen] = useState<Set<Key>>(new Set());

  const field = (k: Key, label: string) => {
    const st = status[k];
    const editable = open.has(k) || Boolean(st);
    const max = maxOf(draft, k);
    const setMax = () => max !== null && setDraft(k === 'income' ? withSpend({ ...draft, income: String(max) }) : { ...draft, [k]: String(max) });
    return (
      <Input
        key={k}
        label={label}
        inputMode="numeric"
        value={money(draft[k])}
        readOnly={!editable}
        // Figma: у полях лімітів немає очищення — лише «Max».
        clearable={false}
        onChange={(e) => setDraft({ ...draft, [k]: digits(e.target.value) })}
        // Figma: значення зберігається, коли знімають фокус; новий дохід перераховує витрати.
        onBlur={k === 'income' ? () => setDraft(withSpend(draft)) : undefined}
        trailing={
          editable ? (
            <Button variant="outline-orange" size="md" disabled={max === null || Number(draft[k]) === max} onClick={setMax}>
              Max
            </Button>
          ) : (
            <Button variant="tertiary" size="md" icon={<EditIcon />} aria-label={`Edit ${label.toLowerCase()}`} onClick={() => setOpen((prev) => new Set(prev).add(k))} />
          )
        }
        {...(st ? { status: st.status, message: st.message } : {})}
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
            <Info label="About time limits" text={TIME_TOOLTIP} />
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
            <Info label="About spending limits" text={SPEND_TOOLTIP} />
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

const CONFIRM_TEXT = 'Lower limits may be reached sooner, making deposits or gaming unavailable until the current period ends.';

/** Підтвердження: головна дія — безпечна («Reset changes»), як у правилах Core. */
function ConfirmLimits({ onReset, onApply }: { onReset: () => void; onApply: () => void }) {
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

const PERIOD: Record<TimeKey, SpendKey> = { day: 'sDay', week: 'sWeek', month: 'sMonth' };
function Overview() {
  const { go } = useFlow();
  const { saved, setDraft } = useLimits();
  const [period, setPeriod] = useState<TimeKey>('day');
  return (
    <>
      <Lead>When you reach the set limits, you will not be able to top up your balance, play, or place bets until the start of a new period.</Lead>
      <LimitCard
        icon={<TimerIcon />}
        title="Time Limits"
        description="Check your current gaming time limits."
        items={TIME_KEYS.map((k) => ({ title: `${PERIOD_NAME[k]}: ${saved[k]} hours`, note: PERIOD_END[k] }))}
      />
      <LimitCard
        icon={<CashboxDefaultIcon />}
        title="Spending limits"
        description="Check your current spending limits."
        extra={<Strong>Average monthly income: {money(saved.income)} UAH</Strong>}
        items={TIME_KEYS.map((k) => ({ title: `${PERIOD_NAME[k]}: ${money(saved[PERIOD[k]])} UAH`, note: PERIOD_END[k] }))}
      />
      <Row>
        <Button
          variant="primary"
          size="lg"
          onClick={() => {
            setDraft(saved);
            go('edit');
          }}
        >
          Change limits
        </Button>
      </Row>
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
            <Input label="Time limit" value={`${saved[period]} h`} readOnly />
            <Input label="Spending limit" value={`${money(saved[PERIOD[period]])} UAH`} readOnly />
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

function Page({ mode }: { mode: 'overview' | 'edit' | 'errors' | 'confirm' }) {
  const { go } = useFlow();
  const toast = useToast();
  const { saved, setSaved, draft, setDraft, status } = useLimits();
  useErrorExample(mode === 'errors');
  return (
    <CabinetChrome current="responsible" badges={mode === 'overview' ? {} : { responsible: 'Set limits' }}>
      <CabinetTitle title="Responsible gaming" />
      {mode === 'overview' ? (
        <Overview />
      ) : (
        <Panel>
          <LimitsForm />
          <Block>
            <Row>
              <Button variant="secondary" size="lg" onClick={() => go('overview')}>
                Cancel
              </Button>
              <Button variant="primary" size="lg" disabled={hasErrors(status)} onClick={() => go('confirm')}>
                Set limits
              </Button>
            </Row>
          </Block>
        </Panel>
      )}
      {mode === 'confirm' && (
        <ConfirmLimits
          onReset={() => {
            setDraft(saved);
            go('edit');
          }}
          onApply={() => {
            setSaved(draft);
            toast.show({ variant: 'success', title: 'Limits successfully set' });
            go('overview');
          }}
        />
      )}
    </CabinetChrome>
  );
}

/** Модалка нових гравців: та сама форма; «Reset changes» скидає введене. У вікні виходу «Set default limits» ставить стандартні ліміти. */
function NewPlayerModal({ errors, exit }: { errors?: boolean; exit?: boolean }) {
  const { go } = useFlow();
  const toast = useToast();
  const { saved, setSaved, setDraft, status } = useLimits();
  // Після скидання форма монтується заново — поля знову заблоковані.
  const [round, setRound] = useState(0);
  useErrorExample(errors);
  const setDefaults = () => {
    setSaved(DEFAULTS);
    setDraft(DEFAULTS);
    toast.show({ variant: 'success', title: 'Default limits set' });
    go('overview');
  };
  return (
    <PersonalInformation>
      <Modal
        open={!exit}
        onClose={() => go('new-player-modal-exit')}
        size="lg"
        title="Set responsible gaming limits"
        closeLabel="Close" backLabel="Back"
        actions={
          <ActionGroup
            align="horizontal-trailed"
            primary={{ label: 'Apply limits', disabled: hasErrors(status), onClick: () => go('confirm') }}
            secondary={{
              label: 'Reset changes',
              onClick: () => {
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
        onClose={() => go('new-player-modal')}
        title="Shall we finish with the formalities?"
        closeLabel="Close" backLabel="Back"
        actions={
          <ActionGroup
            align="vertical-centred"
            primary={{ label: 'Set limits', onClick: () => go('new-player-modal') }}
            secondary={{ label: 'Set default limits', onClick: setDefaults }}
          />
        }
      >
        We don’t like long setups either, but these limits are your ticket to the game. Set them now so you don’t have to worry about technical issues later.
      </Modal>
    </PersonalInformation>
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
