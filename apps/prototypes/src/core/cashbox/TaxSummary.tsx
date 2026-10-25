'use client';

import { Accordion, Button, CalloutMini, Icons, Tooltip } from '@gg/ui';
import styled, { type DefaultTheme } from 'styled-components';
import { Block, Panel } from '../cabinet/parts';
import { InfoSlot } from '../shared';

// GGPROD-6778: секція Tax під полем суми у формі виведення — окремий блок Panel $split: згори сума до зарахування,
// під нею Accordion «Details» з розрахунком — гравець може сховати деталі. Утримання показуємо, лише коли вони є.
// Бекенд спершу списує виграш, потім депозит; виграш і депозит в одній сумі — виведення двома частинами (депозит, потім виграш).
// Комісія — лише на невідіграний депозит (коментар у задачі від 30.09), податок — на виграш.
// Як уникнути комісії — рядок-підказка під сумою.
// «Details» — пропорційна смуга «що прийде / комісія / податок» і легенда з сумами (обрано з трьох варіантів 25.10.2026).

const { InfoIcon, WalletIcon, DepositIcon, BankIcon } = Icons;

/** Податок на виграш: ПДФО 18% + військовий збір 5%. */
export const TAX_RATE = 0.23;
/** Комісія за виведення невідіграних коштів. */
export const COMMISSION_RATE = 0.195;

/** Склад балансу гравця для виведення: виграш, депозит і чи депозит уже відіграно. */
export interface WithdrawBalance {
  winnings: number;
  deposit: number;
  /** Депозит відіграно двічі — комісії немає. */
  wagered: boolean;
  /** Скільки ще поставити, щоб уникнути комісії (лише коли не відіграно). */
  leftToBet?: number;
}

/** Сума у форматі шапки: 1 124.00 UAH. Пробіли нерозривні — сума з валютою не розривається між рядками. */
export const money = (amount: number, currency = 'UAH') => `${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0')}\u00a0${currency}`;

/** Введений рядок → число (пробіли й кома допускаються); не число — 0. */
export const parseAmount = (value: string) => {
  const n = Number.parseFloat(value.replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const round = (n: number) => Math.round(n * 100) / 100;
const percent = (rate: number) => `${round(rate * 100)}%`;

interface Part {
  kind: 'deposit' | 'winnings';
  amount: number;
  /** Утримання частини: комісія з депозиту чи податок з виграшу; 0 — без утримань. */
  deduction: number;
}

/** Частини виведення в порядку зарахування: депозит, потім виграш. Виграш списується першим. */
export function withdrawalParts(amount: number, balance: WithdrawBalance): Part[] {
  const winnings = Math.min(amount, balance.winnings);
  const deposit = Math.min(round(amount - winnings), balance.deposit);
  const parts: Part[] = [];
  if (deposit > 0) parts.push({ kind: 'deposit', amount: deposit, deduction: balance.wagered ? 0 : round(deposit * COMMISSION_RATE) });
  if (winnings > 0) parts.push({ kind: 'winnings', amount: winnings, deduction: round(winnings * TAX_RATE) });
  return parts;
}

/** Назви частини: сама частина, утримання з відсотком, «i» — чому. */
const partName = (p: Part) => (p.kind === 'deposit' ? 'Deposit' : 'Winnings');
const deductionName = (p: Part) => (p.kind === 'deposit' ? `Commission ${percent(COMMISSION_RATE)}` : `Tax ${percent(TAX_RATE)}`);

/** Колір утримання: комісія — warning, податок — info; до зарахування — success. */
const deductionTone = (p: Part) => (p.kind === 'deposit' ? 'warning' : 'info');

/** Плашка суми: тло як у заголовка «Details» — w-base поверх sunken-1 плашки Panel $split. */
const Summary = styled(Block)`
  && {
    background:
      linear-gradient(${({ theme }) => theme.bg.action['w-base']}, ${({ theme }) => theme.bg.action['w-base']}),
      ${({ theme }) => theme.bg.surface['sunken-1']};
  }
`;

const Received = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['4']};
`;

const Muted = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['m-14-base']};
`;

const Total = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.content.usual.accent};
  font: ${({ theme }) => theme.typography.headline.h3};
`;

/** Підказка під сумою — Callout mini завширшки за текстом: «No fees or taxes» (success) чи як уникнути комісії (info). */
const Note = styled(CalloutMini)`
  align-self: flex-start;
  max-width: 100%;

  strong {
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
  }
`;

const COMMISSION_INFO = (
  <>
    <p>
      Funds that were not used in any bets are withdrawn with a {percent(COMMISSION_RATE)} commission, under clause 8.15 of the Terms and
      conditions.
    </p>
    <p>Wager your deposit twice to withdraw without it.</p>
  </>
);

const TAX_INFO = (
  <>
    <p>Under the Tax Code of Ukraine, winnings are taxed:</p>
    <ul>
      <li>personal income tax 18%;</li>
      <li>military levy 5%.</li>
    </ul>
    <p>GGBET withholds the tax and pays it to the budget on your behalf, under clause 8.13 of the Terms and conditions.</p>
  </>
);

/** «i» біля утримання: на desktop — підказка під кнопкою, на mobile — bottom sheet. */
function Info({ part }: { part: Part }) {
  const deposit = part.kind === 'deposit';
  return (
    <InfoSlot>
      <Tooltip closeLabel="Close" side="bottom" align="start" content={deposit ? COMMISSION_INFO : TAX_INFO}>
        <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label={deposit ? 'Why the commission is charged' : 'Why the tax is charged'} />
      </Tooltip>
    </InfoSlot>
  );
}

// ——— bar: смуга з легендою ———

type Tone = 'success' | 'warning' | 'info';
const toneColor = (theme: DefaultTheme, tone: Tone) => theme.bg.marker.feedback[tone];

/** Смуга на всю суму: зелене — що прийде, жовте — комісія, синє — податок. Частки — шириною. */
const Bar = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['2']};
  height: ${({ theme }) => theme.size['8']};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.xs};
`;

const Segment = styled.span<{ $tone: Tone; $share: number }>`
  flex: ${({ $share }) => $share} 1 0;
  background: ${({ theme, $tone }) => toneColor(theme, $tone)};
`;

const Legend = styled.dl`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['8']};
  margin: ${({ theme }) => theme.size['12']} 0 0;
`;

const LegendRow = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: ${({ theme }) => theme.size['12']};

  /* Квадратик з іконкою й підписи поруч — усе в dt (у dl лише dt і dd). */
  dt {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['12']};
    min-width: 0;
    color: ${({ theme }) => theme.content.usual.accent};
    font: ${({ theme }) => theme.typography.text['m-14-base']};
  }

  dt > span:last-child {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  dt small {
    display: inline-flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['4']};
    color: ${({ theme }) => theme.content.usual.regular};
    font: ${({ theme }) => theme.typography.text['s-12-base']};
  }

  dd {
    margin: 0;
    color: ${({ theme }) => theme.content.usual.accent};
    font: ${({ theme }) => theme.typography.text['l-16-strong']};
    white-space: nowrap;
  }
`;

/** Квадратик легенди: тло — приглушений колір сегмента, іконка — колір сегмента. */
const LegendIcon = styled.span<{ $tone: Tone }>`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  border-radius: ${({ theme }) => theme.rounded.s};
  background: ${({ theme, $tone }) => theme.bg.marker.feedback[`${$tone}-subtle`]};
  color: ${({ theme, $tone }) => theme.content.marker.feedback[$tone]};

  svg {
    width: ${({ theme }) => theme.size['20']};
    height: ${({ theme }) => theme.size['20']};
  }
`;

function BarDetails({ parts, total, amount }: { parts: Part[]; total: number; amount: number }) {
  const charged = parts.filter((p) => p.deduction > 0);
  return (
    <div>
      <Bar role="img" aria-label={`${money(total)} of ${money(amount)} will be credited`}>
        <Segment $tone="success" $share={total} />
        {charged.map((p) => (
          <Segment key={p.kind} $tone={deductionTone(p)} $share={p.deduction} />
        ))}
      </Bar>
      <Legend>
        <LegendRow>
          <dt>
            <LegendIcon $tone="success" aria-hidden>
              <WalletIcon />
            </LegendIcon>
            <span>
              You get
              <small>
                {parts.map((p) => `${partName(p).toLowerCase()} ${money(round(p.amount - p.deduction))}`).join(' + ')}
              </small>
            </span>
          </dt>
          <dd>{money(total)}</dd>
        </LegendRow>
        {charged.map((p) => (
          <LegendRow key={p.kind}>
            <dt>
              <LegendIcon $tone={deductionTone(p)} aria-hidden>
                {p.kind === 'deposit' ? <DepositIcon /> : <BankIcon />}
              </LegendIcon>
              <span>
                {deductionName(p)}
                <small>
                  on {partName(p).toLowerCase()} {money(p.amount)}
                  <Info part={p} />
                </small>
              </span>
            </dt>
            <dd>−{money(p.deduction)}</dd>
          </LegendRow>
        ))}
      </Legend>
    </div>
  );
}

/**
 * Секція Tax: скільки гравець отримає, під нею Accordion «Details» з розрахунком (згорнуто — поле картки не губиться).
 * Без утримань — лише сума й «No fees or taxes». detailsOpen — «Details» розгорнуто на старті (огляд стану).
 */
export function TaxSummary({ amount, balance, detailsOpen = false }: { amount: number; balance: WithdrawBalance; detailsOpen?: boolean }) {
  const parts = withdrawalParts(amount, balance);
  const deducted = round(parts.reduce((sum, p) => sum + p.deduction, 0));
  const total = round(amount - deducted);
  const commission = parts.some((p) => p.kind === 'deposit' && p.deduction > 0);
  const split = parts.length > 1;
  return (
    <Panel $split aria-label="Amount to be credited">
      <Summary $gap="12">
        <Received>
          <Muted>You will receive</Muted>
          <Total aria-live="polite">{money(total)}</Total>
          {split && <Muted>The withdrawal will be made in two transactions.</Muted>}
        </Received>
        {deducted === 0 && (
          <Note variant="success">No fees or taxes — the full amount will be credited.</Note>
        )}
        {commission && balance.leftToBet !== undefined && (
          <Note variant="info">
            <span>
              Bet <strong>{money(balance.leftToBet)}</strong> more to withdraw your deposit without the {percent(COMMISSION_RATE)} commission.
            </span>
          </Note>
        )}
      </Summary>
      {deducted > 0 && (
        <Accordion title="Details" defaultOpen={detailsOpen}>
          <BarDetails parts={parts} total={total} amount={amount} />
        </Accordion>
      )}
    </Panel>
  );
}
