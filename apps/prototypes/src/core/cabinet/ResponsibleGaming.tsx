'use client';

import { Accordion, ActionGroup, Button, CalloutMini, Checkbox, Icons, Input, Modal, SectionHeader, Tabs, Tooltip, type InputStatus } from '@gg/ui';

const { CashboxDefaultIcon, EditIcon, InfoIcon, TimerIcon } = Icons;
import { useState } from 'react';
import { CabinetChrome } from '../shared';
import { Block, CabinetTitle, Fields, Lead, Panel, Row } from './parts';

// Figma «Responsible Gaming» → GGPROD-13071 (7473:59443): нова модалка для нових гравців, ліміти в кабінеті, редагування, помилки.
// «Max» — Button outline-orange md у trailing поля; розраховані ліміти витрат — read-only з кнопкою редагування.

const MAX_INCOME = '10 000 000';

type Errors = Partial<Record<'day' | 'week' | 'month' | 'income' | 'sDay' | 'sWeek' | 'sMonth', { status: InputStatus; message: string }>>;

const ERRORS: Errors = {
  day: { status: 'error', message: 'Value must be between 1 and 4 hours' },
  week: { status: 'error', message: 'Value must be between 7 and 21 hours' },
  month: { status: 'error', message: 'Value must be between 22 and 100 hours' },
  income: { status: 'warning', message: 'Lower income may reduce your spending limits and affect your ability to deposit.' },
  sDay: { status: 'error', message: 'Cannot exceed 30 UAH (10% of your income)' },
  sWeek: { status: 'error', message: 'Cannot exceed 30 UAH (20% of your income)' },
  sMonth: { status: 'error', message: 'Cannot exceed 30 UAH (60% of your income)' },
};

/** Пояснення до розділу — Tooltip на кнопці «i» (Button tertiary md). */
function Info({ label, text }: { label: string; text: string }) {
  return (
    <Tooltip content={text}>
      <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={label} />
    </Tooltip>
  );
}

function MaxButton({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="outline-orange" size="md" onClick={onClick}>
      Max
    </Button>
  );
}

/** Форма лімітів: час (дні / тижні / місяці, години) і витрати від середнього місячного доходу. */
function LimitsForm({ errors = {} }: { errors?: Errors }) {
  const [time, setTime] = useState({ day: '4', week: '21', month: '100' });
  const [income, setIncome] = useState('4 000 000');
  const [editing, setEditing] = useState<string | null>(null);
  const spend = { sDay: '600 000', sWeek: '1 000 000', sMonth: '1 600 000' };
  const field = (key: keyof Errors) => (errors[key] ? { status: errors[key]!.status, message: errors[key]!.message } : {});

  return (
    <>
      <Block>
        <SectionHeader title="Time limits" description="Set the maximum time you want to spend playing." action={<Info label="About time limits" text="The maximum time you can spend playing in each period." />} />
        <Fields $cols={3}>
          {(['day', 'week', 'month'] as const).map((k) => (
            <Input
              key={k}
              label={`${k[0]!.toUpperCase() + k.slice(1)}, hour`}
              inputMode="numeric"
              value={time[k]}
              onChange={(e) => setTime({ ...time, [k]: e.target.value })}
              trailing={<MaxButton onClick={() => setTime({ ...time, [k]: { day: '4', week: '21', month: '100' }[k] })} />}
              {...field(k)}
            />
          ))}
        </Fields>
      </Block>
      <Block>
        <SectionHeader title="Spending limits" description="Limits on game spending based on average monthly income." action={<Info label="About spending limits" text="Spending limits are calculated from your average monthly income." />} />
        <Input
          label="Average monthly income, UAH"
          inputMode="numeric"
          value={income}
          onChange={(e) => setIncome(e.target.value)}
          trailing={<MaxButton onClick={() => setIncome(MAX_INCOME)} />}
          {...field('income')}
        />
        <Fields $cols={3}>
          {(['sDay', 'sWeek', 'sMonth'] as const).map((k) => (
            <Input
              key={k}
              label={`${{ sDay: 'Day', sWeek: 'Week', sMonth: 'Month' }[k]}, UAH`}
              defaultValue={spend[k]}
              readOnly={editing !== k && !errors[k]}
              trailing={
                editing === k || errors[k] ? (
                  <MaxButton onClick={() => setEditing(null)} />
                ) : (
                  <Button variant="tertiary" size="md" icon={<EditIcon />} aria-label={`Edit ${k.slice(1).toLowerCase()} limit`} onClick={() => setEditing(k)} />
                )
              }
              {...field(k)}
            />
          ))}
        </Fields>
      </Block>
    </>
  );
}

const CONFIRM_TEXT = 'Lower limits may be reached sooner, making deposits or gaming unavailable until the current period ends.';

/** Підтвердження: головна дія — безпечна («Reset changes»), як у правилах Core. */
function ConfirmLimits({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Confirm these limits?"
      closeLabel="Close"
      actions={<ActionGroup align="vertical-centred" primary={{ label: 'Reset changes', onClick: onClose }} secondary={{ label: 'Apply limits', onClick: onClose }} />}
    >
      <div style={{ display: 'grid', gap: 'var(--size-12)' }}>
        {CONFIRM_TEXT}
        <CalloutMini variant="warning">Limits can be increased from the 1st of next month.</CalloutMini>
      </div>
    </Modal>
  );
}

function Overview() {
  const [period, setPeriod] = useState('day');
  return (
    <>
      <Lead>When you reach the set limits, you will not be able to top up your balance, play, or place bets until the start of a new period.</Lead>
      <Accordion title="Time Limits" icon={<TimerIcon />}>
        Day — 4 h · Week — 21 h · Month — 100 h
      </Accordion>
      <Accordion title="Spending limits" icon={<CashboxDefaultIcon />}>
        Day — 600 000 UAH · Week — 1 000 000 UAH · Month — 1 600 000 UAH
      </Accordion>
      <Row>
        <Button variant="primary" size="lg">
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
            onChange={setPeriod}
            items={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
          />
          <Fields>
            <Input label="Time limit" value="4 h (left 2:15:08)" readOnly />
            <Input label="Spending limit" value="600 000 UAH (left 412 000 UAH)" readOnly />
          </Fields>
          <Checkbox label="I have read the information" defaultChecked />
        </Block>
      </Panel>
    </>
  );
}

function Page({ mode }: { mode: 'overview' | 'edit' | 'errors' | 'confirm' }) {
  const [confirm, setConfirm] = useState(mode === 'confirm');
  return (
    <CabinetChrome current="responsible" badges={mode === 'overview' ? {} : { responsible: 'Set limits' }}>
      <CabinetTitle title="Responsible gaming" />
      {mode === 'overview' ? (
        <Overview />
      ) : (
        <Panel>
          <LimitsForm errors={mode === 'errors' ? ERRORS : undefined} />
          <Block>
            <Row>
              <Button variant="primary" size="lg" disabled={mode === 'errors'} onClick={() => setConfirm(true)}>
                Set limits
              </Button>
            </Row>
          </Block>
        </Panel>
      )}
      <ConfirmLimits open={confirm} onClose={() => setConfirm(false)} />
    </CabinetChrome>
  );
}

/** Нова модалка для нових гравців: та сама форма; «Set default limits» ставить стандартні ліміти й закриває вікно. */
function NewPlayerModal({ errors, exit }: { errors?: boolean; exit?: boolean }) {
  const [open, setOpen] = useState(!exit);
  const [leaving, setLeaving] = useState(Boolean(exit));
  const [confirm, setConfirm] = useState(false);
  return (
    <CabinetChrome current="cashbox">
      <CabinetTitle title="Cashbox" />
      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setLeaving(true);
        }}
        size="lg"
        title="Set responsible gaming limits"
        closeLabel="Close"
        actions={
          <ActionGroup
            align="horizontal-trailed"
            primary={{ label: 'Apply limits', disabled: errors, onClick: () => setConfirm(true) }}
            secondary={{ label: 'Reset changes', onClick: () => {} }}
            tertiary={{ label: 'Set default limits', onClick: () => setOpen(false) }}
          />
        }
      >
        <LimitsForm errors={errors ? ERRORS : undefined} />
      </Modal>
      <Modal
        open={leaving}
        onClose={() => setLeaving(false)}
        title="Shall we finish with the formalities?"
        closeLabel="Close"
        actions={
          <ActionGroup
            align="vertical-centred"
            primary={{
              label: 'Set limits',
              onClick: () => {
                setLeaving(false);
                setOpen(true);
              },
            }}
            secondary={{ label: 'Set default limits', onClick: () => setLeaving(false) }}
          />
        }
      >
        We don’t like long setups either, but these limits are your ticket to the game. Set them now so you don’t have to worry about technical issues later.
      </Modal>
      <ConfirmLimits open={confirm} onClose={() => setConfirm(false)} />
    </CabinetChrome>
  );
}



/** Встановлені ліміти в кабінеті. */
function OverviewState() {
  return <Page mode="overview" />;
}


/** Редагування в кабінеті. */
function EditState() {
  return <Page mode="edit" />;
}


/** Помилки й попередження: значення поза межами, низький дохід. */
function ErrorsState() {
  return <Page mode="errors" />;
}


/** Підтвердження нових лімітів. */
function ConfirmState() {
  return <Page mode="confirm" />;
}


/** Модалка для нових гравців. */
function NewPlayerState() {
  return <NewPlayerModal />;
}


/** Модалка для нових гравців з помилками. */
function NewPlayerErrorsState() {
  return <NewPlayerModal errors />;
}


/** Спроба закрити модалку без лімітів. */
function NewPlayerExitState() {
  return <NewPlayerModal exit />;
}


/** Стани екрана для перемикача в прототипі. */
export const states = [
  { id: 'overview', label: 'Overview', note: 'Встановлені ліміти в кабінеті.', Component: OverviewState },
  { id: 'edit', label: 'Edit', note: 'Редагування в кабінеті.', Component: EditState },
  { id: 'errors', label: 'Errors', note: 'Помилки й попередження: значення поза межами, низький дохід.', Component: ErrorsState },
  { id: 'confirm', label: 'Confirm', note: 'Підтвердження нових лімітів.', Component: ConfirmState },
  { id: 'new-player-modal', label: 'New player modal', note: 'Модалка для нових гравців.', Component: NewPlayerState },
  { id: 'new-player-modal-errors', label: 'New player modal · errors', note: 'Модалка для нових гравців з помилками.', Component: NewPlayerErrorsState },
  { id: 'new-player-modal-exit', label: 'New player modal · exit', note: 'Спроба закрити модалку без лімітів.', Component: NewPlayerExitState },
];
