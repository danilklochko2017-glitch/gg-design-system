'use client';

import { Icons, useToast } from '@gg/ui';
import { cashbackAmount, levelBenefits, uah, VipPage, type VipBenefit, type VipCashback, type VipLevelId } from '../cabinet/Vip';
import { useFlow, useFlowData, type FlowStep } from '../flow';

// GGPROD-10119: VIP-дашборд у кабінеті гравця (GG.BET і GGBET.UA, веб). Епік GGBET-6971 «VIP Cabinet Experience».
// Рівні VIP — списки гравців (Player Lists); мітку VIP і рівень на FE передає бек (GGBET-7772). Дані рівнів статичні, динамічний — лише кешбек.
// Ескіз — Figma 8a0Bjtsbu6tWIuzVFdtm4Y, 6178:4952; кешбек — GGPROD-13422 (UPD 28.09.2026). Сторінка — cabinet/Vip.tsx.
// Рішення користувача 17.11.2026: пункт «VIP club» у лівому меню кабінету; фото менеджера немає — аватар; поріг низького балансу — 100 UAH; лише веб.
// Не-VIP гравцю пункту «VIP club» немає (ескізу для нього немає); на найвищому рівні (Platinum) — без банера наступного рівня.

const WEB = 'Веб · VIP club';

/** Баланс у шапці. */
const BALANCE = 1124;

/** Кешбек тижня: база (ставки − виграші − бонусні трансфери) 25 000 UAH, середа — 5%, доступно 1 250.00 UAH. */
const CASHBACK: VipCashback = { base: 25000, day: 3 };

/** Мінімальний набір переваг — 3 (наприклад, рівень без подарунків): сітка в один ряд на всю ширину. */
const FEW_BENEFITS: VipBenefit[] = levelBenefits('silver').filter((b) => ['cashback', 'withdrawal-limit', 'withdrawals'].includes(b.id));

/** Розширений набір — 8: нова перевага (New) і дві закриті, що відкриються на Gold. Сітка 4 + 4. */
const MANY_BENEFITS: VipBenefit[] = [
  ...levelBenefits('silver'),
  { id: 'promotions', icon: <Icons.PromotionsIcon />, title: 'Exclusive promotions', value: 'Weekly VIP offers', isNew: true },
  { id: 'tournaments', icon: <Icons.CoreMainNavigationTournamentsIcon />, title: 'VIP tournaments', value: '500 000 UAH monthly prize pool', unlocksAt: 'Gold' },
  { id: 'events', icon: <Icons.LeaguesIcon />, title: 'Event invitations', value: 'Esports finals and parties', unlocksAt: 'Gold' },
];

/**
 * Дашборд: «Claim» зараховує кешбек на реальний баланс (тост, баланс у шапці більшає) і лишає 0.00 UAH до понеділка — стан живе між кроками.
 * Заклику «Play now» / «Deposit» внизу немає (рішення 18.11.2026) — кроки низького балансу, головної й депозиту прибрано.
 */
function Dashboard({
  level = 'silver',
  withCashback = true,
  claimedFromStart = false,
  benefits,
  showProgress,
  proOffer,
}: {
  level?: VipLevelId;
  withCashback?: boolean;
  claimedFromStart?: boolean;
  benefits?: VipBenefit[];
  showProgress?: boolean;
  proOffer?: boolean;
}) {
  const { go } = useFlow();
  const toast = useToast();
  const [claimed, setClaimed] = useFlowData('vipCashbackClaimed', claimedFromStart);
  const balance = claimed && withCashback ? BALANCE + cashbackAmount(CASHBACK) : BALANCE;
  return (
    <VipPage
      level={level}
      cashback={withCashback ? { ...CASHBACK, claimed: claimed || claimedFromStart } : null}
      onClaim={() => {
        setClaimed(true);
        toast.show({ variant: 'success', title: 'Cashback credited', description: `${uah(cashbackAmount(CASHBACK))} is on your real balance.` });
      }}
      balance={uah(balance)}
      onMenuItem={(id) => id === 'vip' && go('dashboard')}
      benefits={benefits}
      showProgress={showProgress}
      proOffer={proOffer}
    />
  );
}

/** Кроки флоу в порядку проходження. */
export const steps: FlowStep[] = [
  {
    id: 'dashboard',
    section: WEB,
    label: 'Дашборд · Silver, BET, кешбек',
    note: 'Середа — 3-й день циклу: 5%, доступно 1 250.00 UAH. Головна сума — «Net bets» 25 000 UAH на підкладці, як «Bonuses received» («i» — формула: ставки − виграші − бонусні трансфери); поруч «Today · 5% → Tomorrow · 6.5%» на такій самій підкладці (шеврон між сумами, % завтра зелений); на mobile база на всю ширину; наведення (на mobile тап) на стовпчик — % і сума дня, без бази. «i» біля Cashback — умови з GGPROD-13422 по розділах: цикл, % за днями, формула, правила. «Claim» → тост, 0.00 UAH і «New charges will start next week», баланс у шапці +1 250. У профілі — лише отримане («Bonuses received»), без суми ставок. Desktop — кешбек і менеджер поруч, mobile — вкладки. Банер «Keep betting to unlock Gold» без суми й прогресу, переваги Gold в описі — жирним помаранчевим (обіцяти рівень за сумою не можемо). Картка Gold постійно позначена: золота рамка й бейдж «Next level»; «See Gold benefits» — прокрутка до неї й один відблиск по металу (без руху — лише позначка). Картки рівнів: кешбек великим (у закритих — приріст кешбеку), інші переваги рядками «назва — значення» від лівого краю. Менеджер — ігровий аватар (фото немає), без статусу «онлайн» (його немає в даних). Фідбек 08.12.2026: «Bonuses received» → «Cashback received» (віддаємо чисті гроші, не бонуси); підпис бази — «Net bets» замість «Cashback base», щоб 25 000 UAH читались як оборот ставок, а не сума кешбеку; активний день у стовпчиках — «Today»; заголовок над «Today → Tomorrow» не додано.',
    Component: () => <Dashboard />,
  },
  {
    id: 'pro-offer',
    section: WEB,
    label: 'Концепт · PRO-бонус і ліміт транзакції',
    note: 'Дашборд Silver із правками зі Slack (05.12.2026). 1) Блок «Weekly PRO bonus» між перевагами й кешбеком — статичний, лише умови оферу тижня, без «скільки задепозитив / отримав» (нарахування ручне). Ліворуч — «100% deposit bonus», період оферу (середа – вівторок) і приклад «Deposit 1 000 UAH → +1 000 UAH bonus»; праворуч — умови бібліотечним List: мін. депозити за 24 год, макс. бонус, вейджер x10. Під ними — Callout «How to get the bonus»: депозит → звернутись до менеджера чи сапорту, на яких ставках відіграш. «i» — деталі: рахується сума за одну добу, можна отримати кілька разів до максимуму. Мін. депозит і макс. бонус залежать від рівня (Silver — 1 000 / 10 000 UAH; числа й умови відіграшу — приклад, уточнити). 2) «Withdrawal Limit» → «Max single withdrawal» з «i»: максимум однієї транзакції, залежить від платіжної системи — у плитці, банері й матриці рівнів. 3) У профілі без «VIP member since» (на mobile — без «VIP since»), лише пошта. 4) «Level matrix» — розділом тієї ж панелі, як решта, без проміжку. Фідбек 08.12.2026: «Max single withdrawal» → «Max withdrawal» без «i»; у прикладі бонусу стрілка «→» замість «>».',
    Component: () => <Dashboard proOffer />,
  },
  {
    id: 'with-progress',
    section: WEB,
    label: 'Із залишком до рівня',
    note: 'Запасний варіант, якщо дозволять показувати пороги рівнів (коментар 24.11.2026 — поки ні): банер «28 000 UAH to Gold level» із прогресом, у матриці — «Total bets to reach the level» і смуги заповнення.',
    Component: () => <Dashboard showProgress />,
  },
  {
    id: 'claimed',
    section: WEB,
    label: 'Кешбек уже забрано',
    note: 'Цього тижня кешбек забрано: 0.00 UAH, шкала тьмяна, «Claim» недоступна до понеділка.',
    Component: () => <Dashboard claimedFromStart />,
  },
  {
    id: 'no-cashback',
    section: WEB,
    label: 'Без кешбеку · UA і BET до запуску',
    note: 'На UA кешбеку немає (правила PlayCity забороняють бонуси від програшу), на BET — до запуску. Блоку немає зовсім, менеджер — на всю ширину.',
    Component: () => <Dashboard withCashback={false} />,
  },
  {
    id: 'platinum',
    section: WEB,
    label: 'Найвищий рівень · Platinum',
    note: 'Наступного рівня немає — без банера наступного рівня й підказок «Gold: …» у плитках. Усі нижчі рівні — Reached.',
    Component: () => <Dashboard level="platinum" />,
  },
  {
    id: 'benefits-few',
    section: WEB,
    label: 'Переваги · 3',
    note: 'Список переваг приходить з бека й змінюється. 3 переваги — один ряд на всю ширину; у плитці лише те, що є в даних (без «Gold: …» чи «i», якщо їх немає).',
    Component: () => <Dashboard benefits={FEW_BENEFITS} />,
  },
  {
    id: 'benefits-many',
    section: WEB,
    label: 'Переваги · 8, нова й закриті',
    note: '8 переваг — рівні ряди 4 + 4 (понад 5 — колонок не більше 5, ряди однакові). «Exclusive promotions» — нова (бейдж New). Дві закриті — тьмяні, із замком і «Unlocks at Gold». Mobile — завжди 2 колонки, без гортання вбік.',
    Component: () => <Dashboard benefits={MANY_BENEFITS} />,
  },
];
