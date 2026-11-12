'use client';

import { ActionGroup, Button, CalloutMini, Checkbox, Divider, Icons, InlineAlert, Input, Modal, SectionHeader, Tabs, Tooltip, useToast } from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { useFlow, useFlowData, type FlowStep } from '../flow';
import { CabinetChrome } from '../shared';
import { LimitCard, PERIOD_END, PERIOD_NAME, Strong } from './LimitCard';
import { PersonalInformation } from './PersonalInformation';
import { Block, CabinetTitle, Fields, Lead, Panel, Row } from './parts';

const { CashboxDefaultIcon, InfoIcon, TimerIcon } = Icons;

// Figma «Responsible Gaming» → GGPROD-12672 (7458:33255): White version — максимально строга: без лімітів за замовчуванням.
// Без лімітів за замовчуванням і без «Max»: гравець сам вводить усі значення, кожне перевіряється за правилами з макета:
// час — день 1–6 год, тиждень 1–21, місяць 1–100; дохід — до 10 000 000 UAH;
// витрати — від 1 UAH і не більше 15% доходу за день, 25% за тиждень, 40% за місяць; поля витрат недоступні, доки немає доходу.
// Вихід з вікна — «Just one last step!» з однією дією «Set limits»: пропустити не можна. Змінити ліміти — з 1-го числа наступного місяця.

type TimeKey = 'day' | 'week' | 'month';
type SpendKey = 'sDay' | 'sWeek' | 'sMonth';
type Key = TimeKey | 'income' | SpendKey;
type Values = Record<Key, string>;

const TIME: Record<TimeKey, { label: string; max: number; placeholder: string }> = {
  day: { label: 'Day (hours)', max: 6, placeholder: 'Enter daily limit in hours' },
  week: { label: 'Week (hours)', max: 21, placeholder: 'Enter weekly limit in hours' },
  month: { label: 'Month (hours)', max: 100, placeholder: 'Enter monthly limit in hours' },
};
const SPEND: Record<SpendKey, { label: string; share: number; placeholder: string }> = {
  sDay: { label: 'Day (UAH)', share: 15, placeholder: 'Enter daily limit in UAH' },
  sWeek: { label: 'Week (UAH)', share: 25, placeholder: 'Enter weekly limit in UAH' },
  sMonth: { label: 'Month (UAH)', share: 40, placeholder: 'Enter monthly limit in UAH' },
};
const INCOME_MAX = 10_000_000;

const EMPTY: Values = { day: '', week: '', month: '', income: '', sDay: '', sWeek: '', sMonth: '' };
/** Приклад для кроків, відкритих напряму: значення з макета підтвердження. */
const EXAMPLE: Values = { day: '6', week: '21', month: '100', income: '4000000', sDay: '600000', sWeek: '1000000', sMonth: '1600000' };

// Figma (7458:33358, 7458:33384): абзац і список одразу під ним, без порожнього рядка.
const TIME_TOOLTIP = (
  <>
    <p>Time limits define your playing duration for the following periods:</p>
    <ul>
      <li>calendar day: 1 to 6 hours.</li>
      <li>calendar week: 1 to 21 hours.</li>
      <li>calendar month: 1 to 100 hours.</li>
    </ul>
  </>
);
const SPEND_TOOLTIP = (
  <>
    <p>Spending limits are calculated based on your average monthly income and cannot exceed:</p>
    <ul>
      <li>per calendar day: 1 UAH to 15% of your income.</li>
      <li>per calendar week: 1 UAH to 25% of your income.</li>
      <li>per calendar month: 1 UAH to 40% of your income.</li>
    </ul>
    <p>The minimum limit is 1 UAH.</p>
  </>
);

/** 4000000 → «4 000 000», як у макетах. */
const money = (v: string | number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** Лише цифри, без нулів на початку; довжину обмежено так, щоб можна було ввести й перевищення ліміту. */
const digits = (raw: string, max: number) => raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, max);

const incomeReady = (v: Values, errors: Partial<Record<Key, string>>) => Boolean(v.income) && !errors.income;

/** Помилки за правилами Figma. Порожнє поле — не помилка, а незаповнене (кнопка «Set limits» недоступна). */
function validate(v: Values): Partial<Record<Key, string>> {
  const errors: Partial<Record<Key, string>> = {};
  (Object.keys(TIME) as TimeKey[]).forEach((k) => {
    if (!v[k]) return;
    const n = Number(v[k]);
    if (n < 1) errors[k] = 'Must be at least 1 hour';
    else if (n > TIME[k].max) errors[k] = `Cannot exceed ${TIME[k].max} hours`;
  });
  if (v.income) {
    const n = Number(v.income);
    if (n < 1) errors.income = 'Must be at least 1 UAH';
    else if (n > INCOME_MAX) errors.income = `Cannot exceed ${money(INCOME_MAX)} UAH`;
  }
  if (incomeReady(v, errors)) {
    (Object.keys(SPEND) as SpendKey[]).forEach((k) => {
      if (!v[k]) return;
      const n = Number(v[k]);
      const cap = Math.floor((Number(v.income) * SPEND[k].share) / 100);
      if (n < 1) errors[k] = 'Must be at least 1 UAH';
      else if (n > cap) errors[k] = `Cannot exceed ${money(cap)} UAH (${SPEND[k].share}% of your income)`;
    });
  }
  return errors;
}

const isReady = (v: Values) => Object.values(v).every(Boolean) && Object.keys(validate(v)).length === 0;

/** Перше число наступного місяця — з нього ліміти можна змінити. */
function nextChangeDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 1).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Пояснення до розділу — Tooltip на кнопці «i» (Button tertiary md). Figma: position=left-bottom — під кнопкою, від лівого краю. */
/** Підказка «i» біля заголовка секції. title — заголовок bottom sheet на mobile (Figma tooltip: назва секції). */
function Info({ label, title, text }: { label: string; title: string; text: ReactNode }) {
  return (
    <Tooltip closeLabel="Close" title={title} content={text} side="bottom" align="start">
      <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={label} />
    </Tooltip>
  );
}

/** Форма лімітів White version: перевірка на кожен символ, витрати недоступні без доходу. */
function WhiteForm({ values, onChange, page }: { values: Values; onChange: (v: Values) => void; page?: boolean }) {
  const errors = validate(values);
  const spendOpen = incomeReady(values, errors);
  const error = (k: Key) => (errors[k] ? { status: 'error' as const, message: errors[k] } : {});
  const time = (
    <>
      {/* Figma: «i» одразу за заголовком (gap 4), а не праворуч. */}
      <SectionHeader
        title={
          <>
            Time limits
            <Info label="About time limits" title="Time limits" text={TIME_TOOLTIP} />
          </>
        }
        description={page ? 'Set the maximum time you want to spend playing per day, week, and month.' : 'Set your gaming time limits per day, week, and month.'}
      />
      <Fields $cols={3}>
        {(Object.keys(TIME) as TimeKey[]).map((k) => (
          <Input
            key={k}
            label={TIME[k].label}
            inputMode="numeric"
            placeholder={TIME[k].placeholder}
            value={values[k]}
            onChange={(e) => onChange({ ...values, [k]: digits(e.target.value, 3) })}
            {...error(k)}
          />
        ))}
      </Fields>
    </>
  );
  const spending = (
    <>
      <SectionHeader
        title={
          <>
            Spending limits
            <Info label="About spending limits" title="Spending limits" text={SPEND_TOOLTIP} />
          </>
        }
        description="Limits are based on your average monthly income and cannot exceed the set thresholds."
      />
      <Input
        label="Average monthly income (UAH)"
        inputMode="numeric"
        placeholder="Enter your monthly income"
        helpText="Spending limits can be up to 15% of your income per day, 25% per week, and 40% per month."
        value={money(values.income)}
        onChange={(e) => onChange({ ...values, income: digits(e.target.value, 10) })}
        {...error('income')}
      />
      <Fields $cols={3}>
        {(Object.keys(SPEND) as SpendKey[]).map((k) => (
          <Input
            key={k}
            label={SPEND[k].label}
            inputMode="numeric"
            placeholder={spendOpen ? SPEND[k].placeholder : 'Enter monthly income first'}
            disabled={!spendOpen}
            value={money(values[k])}
            onChange={(e) => onChange({ ...values, [k]: digits(e.target.value, 10) })}
            {...error(k)}
          />
        ))}
      </Fields>
    </>
  );

  // У модалці відступи дає саме вікно (16): розділи без власних відступів, між ними — лінія.
  if (!page)
    return (
      <Stack>
        <Stack>{time}</Stack>
        <Divider />
        <Stack>{spending}</Stack>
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

/** Звідки прийшли на підтвердження: модалка нового гравця (над Personal information) чи сторінка кабінету. */
type Origin = 'modal' | 'page';

const useLimits = (fallback: Values = EMPTY) => useFlowData<Values>('values', fallback);

/** Сторінка за модалкою — Personal information. */
function PageBehind({ children }: { children: ReactNode }) {
  return <PersonalInformation badges={{ responsible: 'Set limits' }}>{children}</PersonalInformation>;
}

/** Крок: модалка нових гравців — після підтвердження платіжного методу, пропустити не можна. */
function ModalStep() {
  const { go } = useFlow();
  const [values, setValues] = useLimits();
  const [, setOrigin] = useFlowData<Origin>('origin', 'modal');
  return (
    <PageBehind>
      <Modal
        open
        onClose={() => go('exit')}
        size="lg"
        title="Set responsible gaming limits"
        closeLabel="Close" backLabel="Back"
        actions={
          <ActionGroup
            align="horizontal-trailed"
            primary={{
              label: 'Set limits',
              disabled: !isReady(values),
              onClick: () => {
                setOrigin('modal');
                go('confirm');
              },
            }}
            secondary={{ label: 'Cancel', onClick: () => go('exit') }}
          />
        }
      >
        <WhiteForm values={values} onChange={setValues} />
      </Modal>
    </PageBehind>
  );
}

/** Крок: спроба закрити без лімітів — лише «Set limits», введене зберігається. */
function ExitStep() {
  const { go } = useFlow();
  return (
    <PageBehind>
      <Modal open onClose={() => go('modal')} title="Just one last step!" closeLabel="Close" backLabel="Back" actions={<ActionGroup primary={{ label: 'Set limits', onClick: () => go('modal') }} />}>
        You need to set your limits to start playing — it takes less than a minute.
      </Modal>
    </PageBehind>
  );
}

// Figma «Попап підтвердження лімітів» (8097:16489): між блоками 16; заголовок блоку L-16 strong білий;
// підпис сірий над значенням (M-14 білий), у рядку день / тиждень / місяць підпис S-12; під кожним блоком — лінія grey-600.
const Summary = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
`;

const SummaryTitle = styled.h3`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

const SummarySection = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
  padding-bottom: ${({ theme }) => theme.size['16']};
  border-bottom: 1px solid ${({ theme }) => theme.border.usual['raised-2']};

  /* Після останнього блоку лінії немає — далі кнопки. */
  &:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }
`;

const SummaryRow = styled.dl`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['8']};
  margin: 0;
`;

const SummaryItem = styled.div<{ $small?: boolean }>`
  display: grid;
  margin: 0;
  gap: ${({ theme }) => theme.size['4']};

  dt {
    font: ${({ theme, $small }) => ($small ? theme.typography.text['s-12-base'] : theme.typography.text['m-14-base'])};
    color: ${({ theme }) => theme.content.usual.regular};
  }

  dd {
    margin: 0;
    font: ${({ theme }) => theme.typography.text['m-14-base']};
    color: ${({ theme }) => theme.content.usual.accent};
  }
`;

/** Сторінка кабінету з формою: редагування лімітів (з 1-го числа). */
function PageForm({ children }: { children?: ReactNode }) {
  const { go } = useFlow();
  const [values, setValues] = useLimits(EXAMPLE);
  const [, setOrigin] = useFlowData<Origin>('origin', 'page');
  return (
    <CabinetChrome current="responsible" badges={{ responsible: 'Set limits' }}>
      <CabinetTitle title="Responsible gaming" />
      <Panel>
        <WhiteForm values={values} onChange={setValues} page />
        <Block>
          <Row>
            <Button variant="secondary" size="lg" onClick={() => go('limits-updatable')}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="lg"
              disabled={!isReady(values)}
              onClick={() => {
                setOrigin('page');
                go('confirm');
              }}
            >
              Set limits
            </Button>
          </Row>
        </Block>
      </Panel>
      {children}
    </CabinetChrome>
  );
}

/** Крок: зведення введених лімітів. «Apply limits» — тост і сторінка встановлених лімітів; «Reset changes» — форма з нуля. */
function ConfirmStep() {
  const { go } = useFlow();
  const toast = useToast();
  const [values, setValues] = useLimits(EXAMPLE);
  const [origin] = useFlowData<Origin>('origin', 'modal');
  const [applied, setApplied] = useFlowData<Values | null>('applied', null);
  const back = origin === 'page' ? 'page-edit' : 'modal';
  const section = (title: string, items: [string, string][]) => (
    <SummarySection>
      <SummaryTitle>{title}</SummaryTitle>
      <SummaryRow>
        {items.map(([k, v]) => (
          <SummaryItem key={k} $small>
            <dt>{k}:</dt>
            <dd>{v}</dd>
          </SummaryItem>
        ))}
      </SummaryRow>
    </SummarySection>
  );
  const modal = (
    <Modal
      open
      onClose={() => go(back)}
      title="Confirm these limits?"
      closeLabel="Close" backLabel="Back"
      actions={
        <ActionGroup
          align="vertical-centred"
          primary={{
            label: 'Apply limits',
            onClick: () => {
              setApplied(values);
              toast.show({ variant: 'success', title: 'Limits successfully set' });
              go('limits-set');
            },
          }}
          secondary={{
            label: 'Reset changes',
            onClick: () => {
              // З редагування — назад до встановлених лімітів, з модалки нового гравця — форма з нуля.
              setValues(origin === 'page' ? (applied ?? EXAMPLE) : EMPTY);
              go(back);
            },
          }}
        />
      }
    >
      <Summary>
        <CalloutMini variant="warning">Limits can be changed on the 1st of next month.</CalloutMini>
        <SummarySection>
          <SummaryTitle>Average monthly income</SummaryTitle>
          <SummaryItem as="dl">
            <dt>Sum:</dt>
            <dd>{money(values.income)} UAH</dd>
          </SummaryItem>
        </SummarySection>
        {section('Time limits', [
          ['Day', `${values.day} hours`],
          ['Week', `${values.week} hours`],
          ['Month', `${values.month} hours`],
        ])}
        {section('Spending limits', [
          ['Day', `${money(values.sDay)} UAH`],
          ['Week', `${money(values.sWeek)} UAH`],
          ['Month', `${money(values.sMonth)} UAH`],
        ])}
      </Summary>
    </Modal>
  );
  return origin === 'page' ? <PageForm>{modal}</PageForm> : <PageBehind>{modal}</PageBehind>;
}

type Period = 'day' | 'week' | 'month';
const SPEND_OF: Record<Period, SpendKey> = { day: 'sDay', week: 'sWeek', month: 'sMonth' };
const PERIODS: Period[] = ['day', 'week', 'month'];

/** Встановлені ліміти: значення гравця й залишок за період. locked — до 1-го числа змінити не можна. */
function LimitsPage({ locked }: { locked: boolean }) {
  const { go } = useFlow();
  const [applied] = useFlowData<Values | null>('applied', null);
  const [, setValues] = useLimits();
  const v = applied ?? EXAMPLE;
  const [period, setPeriod] = useState<Period>('day');
  return (
    <CabinetChrome current="responsible">
      <CabinetTitle title="Responsible gaming" />
      <Lead>When you reach the set limits, you will not be able to top up your balance, play, or place bets until the start of a new period.</Lead>
      {locked && <InlineAlert variant="info" title={`Limits will be available to change on ${nextChangeDate()}.`} />}
      <LimitCard
        icon={<TimerIcon />}
        title="Time Limits"
        description="Check your current gaming time limits."
        items={PERIODS.map((p) => ({ title: `${PERIOD_NAME[p]}: ${v[p]} hours`, note: PERIOD_END[p] }))}
      />
      <LimitCard
        icon={<CashboxDefaultIcon />}
        title="Spending limits"
        description="Check your current spending limits."
        extra={<Strong>Average monthly income: {money(v.income)} UAH</Strong>}
        items={PERIODS.map((p) => ({ title: `${PERIOD_NAME[p]}: ${money(v[SPEND_OF[p]])} UAH`, note: PERIOD_END[p] }))}
      />
      {!locked && (
        <Row>
          <Button
            variant="primary"
            size="lg"
            onClick={() => {
              setValues(v);
              go('page-edit');
            }}
          >
            Change limits
          </Button>
        </Row>
      )}
      <Panel>
        <Block $gap="12">
          <Lead>Play responsibly, control your time and expenses.</Lead>
          <Tabs
            variant="segment"
            aria-label="Period"
            value={period}
            onChange={(p) => setPeriod(p as Period)}
            items={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
          />
          <Fields>
            <Input label="Time limit: (hours:min:sec)" value={`${v[period]}:00:00`} readOnly />
            <Input label="Spending limit: (in-out.) in UAH" value={`${money(v[SPEND_OF[period]])} UAH`} readOnly />
          </Fields>
          <Checkbox label="I have read the information" defaultChecked />
        </Block>
      </Panel>
    </CabinetChrome>
  );
}

function PageEditStep() {
  return <PageForm />;
}

function LimitsSetStep() {
  return <LimitsPage locked />;
}

function LimitsUpdatableStep() {
  return <LimitsPage locked={false} />;
}

const RULES = `Час: день 1–6 год, тиждень 1–21, місяць 1–100.
Дохід: 1 – 10 000 000 UAH.
Витрати: від 1 UAH і не більше 15% / 25% / 40% доходу (день / тиждень / місяць); без доходу поля недоступні.
«Set limits» активна, лише коли всі 7 полів заповнені без помилок.`;

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  { id: 'modal', label: 'Модалка нового гравця', note: `Після підтвердження платіжного методу. ✕ чи Cancel → «Just one last step!».\n${RULES}`, Component: ModalStep },
  { id: 'exit', label: 'Спроба виходу', note: 'Пропустити не можна: лише «Set limits», введене зберігається.', Component: ExitStep },
  { id: 'confirm', label: 'Підтвердження лімітів', note: 'Apply limits → тост «Limits successfully set» і сторінка лімітів. Reset changes — з модалки форма з нуля, з редагування — встановлені ліміти.', Component: ConfirmStep },
  { id: 'limits-set', label: 'Ліміти встановлено', note: 'До 1-го числа наступного місяця змінити не можна — дата в повідомленні.', Component: LimitsSetStep },
  { id: 'limits-updatable', label: 'Ліміти встановлено · з 1-го числа', note: 'Настав 1-й день місяця: з’являється «Change limits».', Component: LimitsUpdatableStep },
  { id: 'page-edit', label: 'Зміна лімітів', note: `Форма з поточними лімітами.\n${RULES}`, Component: PageEditStep },
];
