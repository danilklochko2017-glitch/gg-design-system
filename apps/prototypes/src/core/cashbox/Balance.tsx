'use client';

import {
  ActionGroup,
  Button,
  TimeBar,
  Icons,
  InlineAlert,
  ListCell,
  Modal,
  PageHeader,
  ProgressBar,
  SectionHeader,
  Switch,
  TimerSmall,
  Tooltip,
} from '@gg/ui';
import { useState, type ReactNode } from 'react';
import styled from 'styled-components';
import { CabinetTitle } from '../cabinet/parts';
import { useFlow, type FlowStep } from '../flow';
import { CabinetChrome, mobileTabBar } from '../shared';

const { BetsDefaultIcon, CasinoDefaultIcon, CashboxHoldIcon, InfoIcon, InstantGamesIcon, WalletIcon, WithdrawalsProcessIcon } = Icons;

/** Рахунки гравця в UAH. Доступно до виведення — реальний баланс; виведення в очікуванні вже списане й у загальний баланс не входить. */
interface Funds {
  real: number;
  /** Pre-hold: депозит із непідтвердженого методу, входить у загальний баланс. */
  pendingCredit: number;
  pendingWithdrawal: number;
  casino: number;
  betting: number;
  insta: number;
}

/** Загальний баланс: реальний + очікує зарахування + бонуси. */
const total = (f: Funds) => f.real + f.pendingCredit + f.casino + f.betting + f.insta;

/** Сума у форматі шапки: 1 124.00 UAH. */
const money = (amount: number) => `${amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} UAH`;

const BONUSES = { casino: 200, betting: 200, insta: 200 };
/** Pre-hold: 324 UAH чекають підтвердження методу. */
const PRE_HOLD: Funds = { real: 200, pendingCredit: 324, pendingWithdrawal: 0, ...BONUSES };
/** Метод підтверджено: 324 UAH зараховано на реальний баланс, загальний не змінився. */
const CREDITED: Funds = { real: 524, pendingCredit: 0, pendingWithdrawal: 0, ...BONUSES };

// Figma «Депозит / Каса / S2P» → «Desktop: сторінка балансу та віджет балансу» (8411:136109):
// pre-hold — депозит із непідтвердженого методу лежить у «Pending credit», доки гравець не підтвердить метод (2 дні).
// Розміри — з макета; блоки картки — окремі плашки з зазором 2px, як у Figma (крізь зазор видно тло сторінки), кнопки — бібліотечні.

/** Картка балансу: блоки один під одним через 2px, спільне заокруглення обрізає крайні. */
const Card = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.size['2']};
  overflow: hidden;
  border-radius: ${({ theme }) => theme.rounded.m};
`;

/** Figma «top»: відступи 24, сума ліворуч, кнопки праворуч. */
const Total = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['24']};
  padding: ${({ theme }) => theme.size['24']};
  background: ${({ theme }) => theme.bg.surface.base};

  button {
    /* Figma: кнопки 128 завширшки. */
    min-width: calc(${({ theme }) => theme.size['32']} * 4);
  }

  /* Figma mobile (8411:224911): кнопки під сумою, між ними 32; ряд кнопок — на всю ширину, однакові відступи ліворуч і праворуч. */
  @container (max-width: 47.99em) {
    flex-direction: column;
    align-items: stretch;
    gap: ${({ theme }) => theme.size['32']};
  }
`;

/** Підпис над значенням: S-12 strong білий (Figma «Total balance», «Real balance»…). */
const Name = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Figma: 44/56 bold — більше за headline/H1 (32/40), токена немає. */
const Amount = styled.p`
  margin: 0;
  font-weight: 700;
  font-size: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['4']});
  line-height: calc(${({ theme }) => theme.size['40']} + ${({ theme }) => theme.size['16']});
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Значення: L-16 strong. */
const Sum = styled.p`
  margin: 0;
  font: ${({ theme }) => theme.typography.text['l-16-strong']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

// Pre-hold: тло warning-subtle, лінія warning 1px лише ліворуч (Figma: individual stroke left 1, inside).
const Pending = styled.div`
  background: ${({ theme }) => theme.bg.marker.feedback['warning-subtle']};
  box-shadow: inset 1px 0 0 ${({ theme }) => theme.border.marker.feedback.warning};

  & > div {
    padding: ${({ theme }) => theme.size['16']};
  }
`;

const PendingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.size['24']};

  /* Figma mobile: відступи 12 / 16, кнопка на всю ширину під текстом, між ними 12. */
  @container (max-width: 47.99em) {
    flex-direction: column;
    align-items: stretch;
    gap: ${({ theme }) => theme.size['12']};
    padding: ${({ theme }) => `${theme.size['12']} ${theme.size['16']}`} !important;
  }
`;

const PendingText = styled.div`
  display: flex;
  flex: 1;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  min-width: 0;
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};

  /* Figma mobile: текст займає все місце, «i» праворуч, іконка й «i» — по верху тексту. */
  @container (max-width: 47.99em) {
    align-items: flex-start;

    & > [data-text] {
      flex: 1;
    }
  }
`;

/** Figma: іконка 24 у плитці 32 warning-subtle, rounded M. */
const HoldIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: ${({ theme }) => theme.size['32']};
  height: ${({ theme }) => theme.size['32']};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.marker.feedback['warning-subtle']};
  color: ${({ theme }) => theme.content.marker.feedback.warning};

  svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

/** Ряд плиток через 2px; плитки бонусів — на sunken-1, решта — на base. */
const Tiles = styled.div<{ $cols: number; $sunken?: boolean }>`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols}, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['2']};

  & > * {
    background: ${({ theme, $sunken }) => ($sunken ? theme.bg.surface['sunken-1'] : theme.bg.surface.base)};
  }

  /* Figma mobile: плитки одна під одною. */
  ${({ $cols }) =>
    $cols > 2 &&
    `
    @container (max-width: 47.99em) {
      grid-template-columns: minmax(0, 1fr);
    }
  `}
`;

/** Figma «balance-box»: відступи 16, іконка 24, між іконкою й текстом 8. */
const Tile = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => theme.size['16']};

  svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }
`;

function Value({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
  return (
    <Tile>
      {icon}
      <div>
        <Name>{label}</Name>
        <Sum>{value}</Sum>
      </div>
    </Tile>
  );
}

/** Розділ бонусів: заголовок і рядки, між ними 16. */
const Section = styled.section`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
`;

/**
 * Figma «Account/Wallet/Bonus»: desktop — 88 заввишки, відступи 16 / 24, між частинами 24;
 * mobile — назва й перемикач, таймер і сума (відступи 16, між рядками 8), під лінією — прогрес.
 */
const BonusRow = styled.div`
  display: grid;
  grid-template-areas:
    'name wager switch'
    'timer wager switch';
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  justify-items: start;
  column-gap: ${({ theme }) => theme.size['24']};
  row-gap: ${({ theme }) => theme.size['8']};
  padding: ${({ theme }) => `${theme.size['16']} ${theme.size['24']}`};
  border-radius: ${({ theme }) => theme.rounded.m};
  background: ${({ theme }) => theme.bg.surface.base};

  & > [data-area='name'] {
    grid-area: name;
  }
  & > [data-area='timer'] {
    grid-area: timer;
  }
  & > [data-area='amount'] {
    display: none;
    grid-area: amount;
    justify-self: end;
    font: ${({ theme }) => theme.typography.text['s-12-strong']};
    color: ${({ theme }) => theme.content.usual.accent};
  }
  & > [data-area='switch'] {
    display: inline-flex;
    grid-area: switch;
  }

  @container (max-width: 47.99em) {
    grid-template-areas:
      'name switch'
      'timer amount'
      'wager wager';
    grid-template-columns: minmax(0, 1fr) auto;
    padding: ${({ theme }) => theme.size['16']};

    & > [data-area='amount'] {
      display: block;
    }
    & > [data-area='switch'] {
      justify-self: end;
    }
  }
`;

const BonusName = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['8']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  color: ${({ theme }) => theme.content.usual.accent};

  svg {
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  /* Figma: тире-лінія 20×1 між «Bonus» і сумою; на mobile сума окремо — навпроти таймера. */
  i {
    width: ${({ theme }) => theme.size['20']};
    height: 1px;
    background: currentColor;
  }

  @container (max-width: 47.99em) {
    i,
    [data-desktop] {
      display: none;
    }
  }
`;

/** Figma «Progress»: 258 завширшки (40 × 6 + 18 — токена немає). */
const Wager = styled.div`
  display: grid;
  grid-area: wager;
  gap: ${({ theme }) => theme.size['4']};
  width: calc(${({ theme }) => theme.size['40']} * 6 + ${({ theme }) => theme.size['18']});

  /* Figma mobile: на всю ширину під лінією, відступи 16. */
  @container (max-width: 47.99em) {
    width: auto;
    justify-self: stretch;
    margin: ${({ theme }) => `${theme.size['8']} calc(-1 * ${theme.size['16']}) calc(-1 * ${theme.size['16']})`};
    padding: ${({ theme }) => theme.size['16']};
    box-shadow: inset 0 1px 0 ${({ theme }) => theme.border.usual['w-base']};
  }
  font: ${({ theme }) => theme.typography.text['s-12-base']};
  color: ${({ theme }) => theme.content.usual.accent};

  & > div:first-child {
    display: flex;
    justify-content: space-between;
  }

  small {
    font: inherit;
    color: ${({ theme }) => theme.content.usual.regular};
  }
`;

/** Кінець дії бонусу — за 28 днів 17 годин від відкриття прототипу, як у макеті. */
const BONUS_ENDS = Date.now() + ((28 * 24 + 17) * 60 + 1) * 60 * 1000;

/** Бонус: сума, час дії, прогрес відіграшу, перемикач активності. */
function Bonus({ icon, amount }: { icon: ReactNode; amount: string }) {
  const [on, setOn] = useState(true);
  return (
    <BonusRow>
      <BonusName data-area="name">
        {icon}
        Bonus
        <i aria-hidden />
        <span data-desktop>{amount} UAH</span>
      </BonusName>
      {/* Figma «Chip status» — у бібліотеці це TimerSmall (як у PromoCard). */}
      <TimerSmall data-area="timer" endsAt={BONUS_ENDS} units={['days', 'hours']} suffixes={{ days: ' days', hours: ' hours', minutes: 'm', seconds: 's' }} />
      <span data-area="amount" aria-hidden>
        {amount} UAH
      </span>
      <Wager>
        <div>
          <span>
            48.00 (24%) <small>UAH</small>
          </span>
          <span>
            200.00 <small>UAH</small>
          </span>
        </div>
        <ProgressBar value={24} max={100} aria-label="Wagering progress" />
        <span>Wager: 24</span>
      </Wager>
      <span data-area="switch">
        <Switch size="lg" aria-label="Bonus active" checked={on} onChange={(e) => setOn(e.target.checked)} />
      </span>
    </BonusRow>
  );
}

const Page = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['24']};
`;

/** Іконка pre-hold у шапці — колір warning. */
const HoldMark = styled(CashboxHoldIcon)`
  color: ${({ theme }) => theme.content.marker.feedback.warning};
`;

/** Кнопки «Withdraw» і «Deposit»: між ними 12. */
/** Withdraw і Deposit: на desktop — по 128, на mobile — порівну на всю ширину картки. */
const Buttons = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.size['12']};

  @container (max-width: 47.99em) {
    & > button {
      flex: 1;
    }
  }
`;

// Рядок вікна балансу (Figma 8890:57863): 32 заввишки, відступи 4, між іконкою й назвою 4;
// іконка 24 і назва S-12 strong — сірі, сума S-12 strong — біла. У ListCell такого компактного сірого варіанта немає.
const Row = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.size['4']};
  padding: ${({ theme }) => theme.size['4']};
  font: ${({ theme }) => theme.typography.text['s-12-strong']};
  color: ${({ theme }) => theme.content.usual.regular};

  svg {
    flex-shrink: 0;
    width: ${({ theme }) => theme.size['24']};
    height: ${({ theme }) => theme.size['24']};
  }

  span {
    flex: 1;
  }

  strong {
    font: inherit;
    color: ${({ theme }) => theme.content.usual.accent};
  }
`;

function MenuRow({ icon, title, value }: { icon: ReactNode; title: string; value: string }) {
  return (
    <Row>
      {icon}
      <span>{title}</span>
      <strong>{value}</strong>
    </Row>
  );
}

/**
 * Шапка в pre-hold (Figma 8411:160760, 8890:57863): іконка pre-hold перед сумою й інформаційне вікно з розбивкою рахунків.
 * unified (GGPROD-12433) — поля як на всіх платформах: «Available for withdrawal» і «Pending withdrawal».
 */
const pendingHeader = (f: Funds, unified: boolean) => ({
  balanceIcon: <HoldMark />,
  balanceMenuLabel: 'Balance breakdown',
  balanceMenu: (
    <>
      <MenuRow icon={<WalletIcon />} title="Real balance" value={money(f.real)} />
      <MenuRow icon={<HoldMark />} title="Pending credit" value={money(f.pendingCredit)} />
      <MenuRow icon={<BetsDefaultIcon />} title="Betting bonuses" value={money(f.betting)} />
      <MenuRow icon={<CasinoDefaultIcon />} title="Casino bonuses" value={money(f.casino)} />
      <MenuRow icon={<WalletIcon />} title={unified ? 'Available for withdrawal' : 'Withdrawal'} value={money(f.real)} />
      {unified && <MenuRow icon={<WithdrawalsProcessIcon />} title="Pending withdrawal" value={money(f.pendingWithdrawal)} />}
    </>
  ),
});

/** Pre-hold: сума, що чекає зарахування, пояснення з «i» й підтвердження методу. */
function PendingNotice({ funds, onInfo, onVerify }: { funds: Funds; onInfo: () => void; onVerify: () => void }) {
  return (
    <Pending>
      <div>
        <Name>Pending credit</Name>
        <Sum>{money(funds.pendingCredit)}</Sum>
      </div>
      <PendingRow>
        <PendingText>
          <HoldIcon aria-hidden>
            <CashboxHoldIcon />
          </HoldIcon>
          <span data-text>For funds to be credited to your game balance, please verify your payment method within 2 days.</span>
          <Tooltip closeLabel="Close" content="What happens if you don’t verify">
            <Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label="What happens if you don’t verify" onClick={onInfo} />
          </Tooltip>
        </PendingText>
        <Button variant="primary" size="md" onClick={onVerify}>
          Verify payment method
        </Button>
      </PendingRow>
    </Pending>
  );
}

/** Що буде, якщо не підтвердити метод. */
function VerificationInfo({ open, onClose, onVerify }: { open: boolean; onClose: () => void; onVerify: () => void }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Payment method verification"
      closeLabel="Close"
      backLabel="Back"
      actions={<ActionGroup primary={{ label: 'Verify payment method', onClick: onVerify }} />}
    >
      If you do not verify your payment method within 2 days, the payment will be canceled, and the funds will become available again in the bank account used for the
      transaction.
    </Modal>
  );
}

/**
 * Баланс у вебі (desktop і адаптив). pending — депозит із непідтвердженого методу ще в «Pending credit»; інакше метод підтверджено й кошти зараховано.
 * unified — GGPROD-12433: однакові поля на всіх платформах (додано «Pending withdrawal», «Withdrawal» → «Available for withdrawal»);
 * pendingWithdrawal — сума заявок на виведення, що ще обробляються.
 */
export function BalancePage({
  pending,
  explain = false,
  unified = false,
  pendingWithdrawal = 0,
}: {
  pending: boolean;
  explain?: boolean;
  unified?: boolean;
  pendingWithdrawal?: number;
}) {
  const { go, goFlow } = useFlow();
  const funds: Funds = { ...(pending ? PRE_HOLD : CREDITED), pendingWithdrawal };
  const verify = () => goFlow('payment-methods', 'verify');
  return (
    <CabinetChrome current="balance" badges={pending ? { 'payment-methods': 'Verify info' } : {}} header={pending ? pendingHeader(funds, unified) : undefined}>
      <CabinetTitle title="Balance" />
      <Page>
        {/* Успіх підтвердження — лише одразу після pre-hold; у флоу задачі звичайна сторінка балансу. */}
        {!pending && !unified && <InlineAlert variant="success" title="Payment method verified. Funds have been credited to your game balance." />}
        <Card>
          <Total>
            <div>
              <Name>Total balance</Name>
              <Amount>{money(total(funds))}</Amount>
            </div>
            <Buttons>
              <Button variant="outline" size="xl" onClick={() => goFlow('cashbox', 'withdraw')}>
                Withdraw
              </Button>
              <Button variant="finance" size="xl" onClick={() => goFlow('cashbox', 'deposit')}>
                Deposit
              </Button>
            </Buttons>
          </Total>
          {pending && <PendingNotice funds={funds} onInfo={() => go('verification-info')} onVerify={verify} />}
          <Tiles $cols={unified ? 3 : 2}>
            <Value label="Real balance" value={money(funds.real)} />
            <Value label={unified ? 'Available for withdrawal' : 'Withdrawal'} value={money(funds.real)} />
            {unified && <Value label="Pending withdrawal" value={money(funds.pendingWithdrawal)} />}
          </Tiles>
          {/* Figma: плитки бонусів — на sunken-1, темніші за верх картки. */}
          <Tiles $cols={3} $sunken>
            <Value label="Casino bonuses" value={money(funds.casino)} icon={<CasinoDefaultIcon aria-hidden />} />
            <Value label="Betting bonuses" value={money(funds.betting)} icon={<BetsDefaultIcon aria-hidden />} />
            <Value label="Bonus Insta Games" value={money(funds.insta)} icon={<InstantGamesIcon aria-hidden />} />
          </Tiles>
        </Card>
        <Section>
          <SectionHeader title="Betting bonuses" />
          <Bonus icon={<BetsDefaultIcon aria-hidden />} amount="52.00" />
        </Section>
        <Section>
          <SectionHeader title="Casino bonuses" />
          <Bonus icon={<CasinoDefaultIcon aria-hidden />} amount="52.00" />
        </Section>
        <Section>
          <SectionHeader title="Insta Games bonuses" />
          <Bonus icon={<InstantGamesIcon aria-hidden />} amount="52.00" />
        </Section>
      </Page>
      <VerificationInfo open={explain} onClose={() => go('pending-credit')} onVerify={verify} />
    </CabinetChrome>
  );
}

// Застосунок iOS / Android (GGPROD-12433): екран «My balance» як у застосунку, на компонентах бібліотеки.
// У студії крок застосунку завжди в симуляції iPhone 16 (393 × 852).

/** Тло навколо телефона. */
const AppStage = styled.div`
  display: flex;
  justify-content: center;
  min-height: 100vh;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
`;

/** Екран застосунку на всю ширину кадру телефона: шапка, вміст, Tab bar притиснутий до низу. */
const AppScreen = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  container-type: inline-size;
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
  color: ${({ theme }) => theme.content.usual.accent};
`;

/** Вміст: відступи 16, блоки один під одним через 24. */
const AppContent = styled.main`
  display: grid;
  flex: 1;
  align-content: start;
  gap: ${({ theme }) => theme.size['24']};
  padding: ${({ theme }) => `0 ${theme.size['16']} ${theme.size['24']}`};
`;


const AppTabBar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 100;
`;

/** Годинник під Tab bar застосунку — на тлі Tab bar (surface/sunken-2), а не шапки. */
const AppClock = styled(TimeBar)`
  background: ${({ theme }) => theme.bg.surface['sunken-2']};
`;

/** Pre-hold у застосунку: сума вже є рядком у списку — у плашці лише пояснення й дія. */
const AppNotice = styled(Card)`
  ${Pending} > div:first-child {
    display: none;
  }
`;

/** «Withdraw» і «Deposit» навпіл на всю ширину, між ними 12. */
const Wide = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: ${({ theme }) => theme.size['12']};

  button {
    width: 100%;
  }
`;

/** Рядок рахунку: іконка й назва — сірі, як у застосунку (у ListCell вони білі — передаємо вміст уже з кольором). */
const Muted = styled.span`
  display: inline-flex;
  color: ${({ theme }) => theme.content.usual.regular};
`;

/** Сума праворуч: M-14 strong, біла; загальний баланс — зелений. */
const RowSum = styled.span<{ $total?: boolean }>`
  font: ${({ theme }) => theme.typography.text['m-14-strong']};
  color: ${({ theme, $total }) => ($total ? theme.content.marker.feedback.success : theme.content.usual.accent)};
`;

function AccountRow({ icon, title, value, total: isTotal }: { icon: ReactNode; title: string; value: number; total?: boolean }) {
  return <ListCell ghost icon={<Muted>{icon}</Muted>} title={<Muted>{title}</Muted>} value={<RowSum $total={isTotal}>{money(value)}</RowSum>} />;
}

/**
 * Figma «my balance» (UNRJ1lwImYbqdfwVMEORYC, 10756:20561): шапка «My balance» на всю ширину екрана (кнопка «назад» — 8 від краю),
 * під нею через 8 — рядки рахунків 40 у полях 16.
 */
const AppAccounts = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['8']};

  & > :first-child {
    margin: 0 calc(-1 * ${({ theme }) => theme.size['16']});
  }
`;

const BonusList = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.size['16']};
`;


/**
 * Баланс у застосунку iOS / Android: без шапки GGBET, як у продукті — одразу «назад» і «My balance», рядки рахунків (іконка, назва, сума праворуч),
 * «Withdraw» і «Deposit» навпіл, картки бонусів і Tab bar. Бонуси — одним рядком, як зараз у застосунку.
 * Кроки «i» й закриття підказки — app-verification-info і app-pre-hold у флоу задачі.
 */
export function AppBalancePage({ pending, explain = false, pendingWithdrawal = 0 }: { pending: boolean; explain?: boolean; pendingWithdrawal?: number }) {
  const { go, goFlow } = useFlow();
  const funds: Funds = { ...(pending ? PRE_HOLD : CREDITED), pendingWithdrawal };
  const verify = () => goFlow('payment-methods', 'verify');
  return (
    <AppStage>
      <AppScreen>
        <AppContent>
          <AppAccounts>
          <PageHeader layout="center" title="My balance" onBack={() => {}} backLabel="Back" />
          <div>
            <AccountRow icon={<WalletIcon />} title="Total balance" value={total(funds)} total />
            <AccountRow icon={<WalletIcon />} title="Real balance" value={funds.real} />
            {/* Іконка pre-hold лишається жовтою, як у шапці. */}
            {pending && <ListCell ghost icon={<HoldMark />} title={<Muted>Pending credit</Muted>} value={<RowSum>{money(funds.pendingCredit)}</RowSum>} />}
            <AccountRow icon={<BetsDefaultIcon />} title="Bonuses" value={funds.casino + funds.betting + funds.insta} />
            <AccountRow icon={<WalletIcon />} title="Available for withdrawal" value={funds.real} />
            <AccountRow icon={<WithdrawalsProcessIcon />} title="Pending withdrawal" value={funds.pendingWithdrawal} />
          </div>
          </AppAccounts>
          {pending && (
            <AppNotice>
              <PendingNotice funds={funds} onInfo={() => go('app-verification-info')} onVerify={verify} />
            </AppNotice>
          )}
          <Wide>
            <Button variant="outline" size="xl" onClick={() => goFlow('cashbox', 'withdraw')}>
              Withdraw
            </Button>
            <Button variant="finance" size="xl" onClick={() => goFlow('cashbox', 'deposit')}>
              Deposit
            </Button>
          </Wide>
          <BonusList>
            <Bonus icon={<BetsDefaultIcon aria-hidden />} amount="52.00" />
            <Bonus icon={<CasinoDefaultIcon aria-hidden />} amount="52.00" />
            <Bonus icon={<InstantGamesIcon aria-hidden />} amount="52.00" />
          </BonusList>
        </AppContent>
        {/* Під Tab bar застосунку — годинник, як у продукті iOS / Android. */}
        <AppTabBar>
          {mobileTabBar('menu')}
          <AppClock />
        </AppTabBar>
      </AppScreen>
      <VerificationInfo open={explain} onClose={() => go('app-pre-hold')} onVerify={verify} />
    </AppStage>
  );
}

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'pending-credit',
    label: 'Очікує зарахування',
    note: 'Депозит із непідтвердженого методу — у «Pending credit». «Verify payment method» → флоу підтвердження методу; «i» — що буде без підтвердження.',
    Component: () => <BalancePage pending />,
  },
  { id: 'verification-info', label: 'Що, якщо не підтвердити', note: '2 дні на підтвердження, інакше платіж скасовано.', Component: () => <BalancePage pending explain /> },
  { id: 'credited', label: 'Метод підтверджено · кошти зараховано', note: 'Метод підтверджено: 324.00 UAH зараховано на реальний баланс, загальний баланс не змінився — 1 124.00 UAH.', Component: () => <BalancePage pending={false} /> },
];
