'use client';

import {
  ActionCard,
  Badge,
  AppBanner,
  Button,
  Chip,
  ContentBox,
  CustomBadge,
  EventCard,
  ExpressCard,
  Footer,
  GameCard,
  Header,
  HomeLayout,
  Icons,
  LeagueCard,
  PromoCard,
  ProviderCard,
  NavTile,
  Slider,
  StoreBadge,
  TimerSmall,
  TournamentShowcase,
  useToast,
  type EventCardProps,
  type EventTeam,
  type ExpressSelection,
  type MarketCellProps,
  type HomeLayoutDecor,
} from '@gg/ui';
import { createContext, useContext, useState, type ComponentProps, type ReactNode } from 'react';
import styled from 'styled-components';
import { useFlow, type FlowStep } from '../flow';
import { LOGO_HREF, mobileTabBar, navItems } from '../shared';
import { homeFooter } from './footer';

// Головна після входу чи реєстрації. Джерела: Figma «Main Page» → Авторизований — PGT Mix (11992:102107) і живий продукт ggbet.ua
// (24.10.2026): порядок секцій, розміри карток (ігри 176, події 400, експреси 264, акції 308) і вигляд — як у продукті.
// Секції: банер, навігація, слоти, популярні матчі, персональна зона (лише авторизованим), нові ігри, рекомендовані експреси,
// найкращі турніри, провайдери, акції, GG Ліги, офіційні додатки.

const img = (path: string) => `/core/home/${path}`;
const game = (n: number) => img(`games/${String(n).padStart(2, '0')}.jpg`);
const team = (key: string, name: string): EventTeam => ({ name, logo: img(`teams/${key}.png`) });

const {
  BankIcon,
  BettingESportFootballIcon,
  BetbuilderIconIcon,
  BonusIcon,
  BonusShopIcon,
  CasinoGeneralQuestsIcon,
  CoreGeneralTournamentsIcon,
  FeaturedSlotsIcon,
  InfoIcon,
  LeaguesIcon,
  NavigationProfileIcon,
  NewSlotsIcon,
  PhoneIcon,
  ProvidersIcon,
  ShakeBonusIcon,
  TopWeekIcon,
  WheelIcon,
} = Icons;

const GAMES = ['Cash Patrol', '3 Witch Pots', 'Anubis Spell', 'Juicy Win', 'Fortune Chests', 'Fiesta', 'Majestic Express', 'Book of Rebirth', 'Wild Bounty', 'Gold Rush'];
const PROVIDERS = ['holle', 'evolution', 'fbmds', 'ezugi', 'genesis', 'rabcat', 'bluberi', 'snowborn', 'maverick', 'endorphina', 'indigo', 'leander', '1x2gaming', 'habanero', 'bgaming'];

// Ширини карток у каруселях — як у продукті.
const Slot = styled.div<{ $w: 'game' | 'event' | 'express' | 'promo' }>`
  width: ${({ $w }) =>
    ({
      game: 'calc(var(--size-40) * 4 + var(--size-16))',
      event: 'calc(var(--size-40) * 10)',
      express: 'calc(var(--size-24) * 11)',
      promo: 'calc(var(--size-40) * 7 + var(--size-28))',
    })[$w]};

  /* Картки в ряду однієї висоти, як у продукті. */
  & > * {
    height: 100%;
  }
`;

// Плитки в один рядок: не стискаються й не переносяться — рядок гортається вбік, як у продукті.
// Відступ згори — під бейдж «New» (виходить за плитку на 9px), інакше прокрутка його обрізає; від'ємний margin повертає рядок на місце.
const Nav = styled.nav`
  display: flex;
  gap: ${({ theme }) => theme.size['8']};
  overflow-x: auto;
  scrollbar-width: none;
  padding-top: ${({ theme }) => theme.size['12']};
  margin-top: calc(-1 * ${({ theme }) => theme.size['12']});

  & > * {
    flex: none;
  }
`;

// Слайд банера 1280×200, як у продукті; картинка заповнює слайд (Slider задає img 100%).
const Banner = styled.div`
  height: calc(${({ theme }) => theme.size['40']} * 5);
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.size['12']};

  & > h2 {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.size['8']};
    margin: 0;
    font: ${({ theme }) => theme.typography.text['l-16-strong']};

    svg {
      width: ${({ theme }) => theme.size['24']};
      height: ${({ theme }) => theme.size['24']};
      color: ${({ theme }) => theme.content.usual.brand};
    }
  }
`;

const Pair = styled.div`
  display: grid;
  /* min(100%, …): на вузькому екрані колонка не ширша за контейнер — без горизонтального скролу на 360. */
  grid-template-columns: repeat(auto-fit, minmax(min(100%, calc(${({ theme }) => theme.size['40']} * 10)), 1fr));
  gap: ${({ theme }) => theme.size['16']};
`;

const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: ${({ theme }) => theme.size['8']};
`;

const Meta = styled.span`
  display: inline-flex;
  flex-direction: column;
  color: ${({ theme }) => theme.content.usual.regular};
  font: ${({ theme }) => theme.typography.text['s-12-base']};
`;

type Market = Omit<MarketCellProps, 'size' | 'edge' | 'align'>;

/** Вибір у купоні. */
export interface Pick {
  id: string;
  title: string;
  market: string;
  event?: string;
  odds: string;
}

/** Купон флоу задачі (GGPROD-15256): вибір з карток іде в нього. Без нього — як на головній розділу: колір і тост. */
export const BetslipContext = createContext<{ has: (id: string) => boolean; toggle: (pick: Pick) => void } | null>(null);

/** Коефіцієнти з вибором: натиснутий — у купоні (фіолетовий) і тост. */
function useMarkets() {
  const toast = useToast();
  const betslip = useContext(BetslipContext);
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  return (id: string, cells: [string, string][], market: string, event: string): Market[] =>
    cells.map(([label, odds], i) => {
      const key = `${id}-${i}`;
      return {
        label,
        odds,
        trend: i === 0 ? 'up' : undefined,
        state: (betslip ? betslip.has(key) : picked[key]) ? 'selected' : 'default',
        onClick: () => {
          if (betslip) {
            betslip.toggle({ id: key, title: label, market, event, odds });
            return;
          }
          setPicked((p) => ({ ...p, [key]: !p[key] }));
          if (!picked[key]) toast.show({ variant: 'success', title: `Added to betslip: ${label} @ ${odds}` });
        },
      };
    });
}

/** Подія з ринками «1x2» і «Handicap», як у продукті. */
export function useEvent() {
  const markets = useMarkets();
  const [favorites, setFavorites] = useState<Record<string, boolean>>({});
  return (id: string, e: { league: string; home: EventTeam; away: EventTeam; time: string; date: string; odds: [string, string, string]; handicap: [string, string] }): EventCardProps => ({
    league: { name: e.league, icon: <BettingESportFootballIcon />, href: '#league' },
    home: e.home,
    away: e.away,
    time: e.time,
    date: e.date,
    tags: (
      <Meta>
        <span>{e.time}</span>
        <span>{e.date}</span>
      </Meta>
    ),
    marketAlign: 'start',
    marketGroups: [
      {
        title: '1x2',
        markets: markets(
          id,
          [
            [e.home.name, e.odds[0]],
            ['Draw', e.odds[1]],
            [e.away.name, e.odds[2]],
          ],
          '1x2',
          `${e.home.name} vs ${e.away.name}`,
        ),
      },
      { title: 'Handicap', markets: markets(`${id}-h`, [[e.handicap[0], e.handicap[1]]], 'Handicap', `${e.home.name} vs ${e.away.name}`) },
    ],
    favorite: favorites[id],
    onFavoriteChange: (f) => setFavorites((p) => ({ ...p, [id]: f })),
    favoriteLabel: 'Add to favourites',
  });
}

export function Game({ i }: { i: number }) {
  const [favorite, setFavorite] = useState(false);
  return (
    <Slot $w="game">
      <GameCard
        href="#game"
        // Текст S-12, як у продукті (ggbet.ua): обкладинка 176, назва й провайдер 12px.
        device="mobile"
        image={game(i + 1)}
        title={GAMES[i % GAMES.length]}
        provider="Provider"
        badge={i % 5 === 0 ? <CustomBadge variant="tournament">Tournament</CustomBadge> : i % 7 === 1 ? <CustomBadge variant="new">New</CustomBadge> : undefined}
        favorite={favorite}
        onFavoriteChange={setFavorite}
        onPlay={() => {}}
        onDemo={() => {}}
      />
    </Slot>
  );
}

export const MATCHES = [
  { league: 'England. Premier League', home: team('chelsea', 'Chelsea'), away: team('mancity', 'Manchester City'), time: '17:00', date: 'Today', odds: ['1.41', '5', '8.2'], handicap: ['-1.5', '2.15'] },
  { league: 'France. Ligue 1', home: team('psg', 'Paris Saint-Germain'), away: team('brugge', 'Club Brugge'), time: '20:45', date: 'Tomorrow', odds: ['1.27', '5.97', '11.24'], handicap: ['-1.5', '1.64'] },
  { league: 'England. Premier League', home: team('newcastle', 'Newcastle'), away: team('wolves', 'Wolverhampton'), time: '19:30', date: '08.03.2026', odds: ['1.95', '3.40', '3.85'], handicap: ['-1.5', '3.1'] },
  { league: 'England. Championship', home: team('avfc', 'Aston Villa'), away: team('watford', 'Watford'), time: '16:00', date: '09.03.2026', odds: ['1.52', '4.10', '5.80'], handicap: ['-1.5', '2.6'] },
] as const;

function PopularMatches() {
  const event = useEvent();
  return (
    <ContentBox title="Popular matches" icon={<TopWeekIcon />} pagination>
      {MATCHES.map((m, i) => (
        <Slot key={i} $w="event">
          <EventCard {...event(`popular-${i}`, { ...m, odds: [...m.odds], handicap: [...m.handicap] })} />
        </Slot>
      ))}
    </ContentBox>
  );
}

/** Експрес з різних турнірів (Figma card-2 type=cross): біля кожного вибору — логотип турніру. */
const tournament = (file: string) => <img src={`/core/home/tournaments/${file}.png`} alt="" />;
const EXPRESS: ExpressSelection[] = [
  { title: 'Chelsea', odds: '1.50', event: 'Chelsea vs Manchester City', date: 'Today 21:45', logo: tournament('champions-league') },
  { title: 'Over 2.5', odds: '1.83', event: 'Liverpool FC vs Southampton FC', date: 'Today 19:00', logo: tournament('europa-league') },
  { title: 'Fulham FC', odds: '1.54', event: 'Fulham FC vs Cambridge United', date: 'Today 19:30', logo: tournament('champions-league') },
];
const BETBUILDER: ExpressSelection[] = [
  { title: 'PSG', market: 'Win (including overtime)' },
  { title: 'Over 225.5', market: 'Total (including overtime)' },
];

function RecommendedExpresses() {
  const toast = useToast();
  const betslip = useContext(BetslipContext);
  const add = (id: number, title: string, market: string, odds: string) => () => {
    if (betslip) betslip.toggle({ id: `express-${id}`, title, market, odds });
    else toast.show({ variant: 'success', title: 'Express added to betslip' });
  };
  return (
    <ContentBox title="Recommended expresses" icon={<BonusIcon />} pagination>
      {[0, 1, 2, 3, 4].map((i) => (
        <Slot key={i} $w="express">
          {i % 3 === 2 ? (
            <ExpressCard
              type="betbuilder"
              title="PSG vs Club Brugge"
              subtitle="Tomorrow 01:00"
              icon={<BetbuilderIconIcon />}
              selections={BETBUILDER}
              oldTotal="2.59"
              total="2.84"
              addLabel={null}
              addAriaLabel="Add to betslip, odds 2.84"
              onAdd={add(i, 'PSG vs Club Brugge', 'BetBuilder', '2.84')}
            />
          ) : (
            <ExpressCard
              type="cross"
              title="Football"
              icon={<BettingESportFootballIcon />}
              selections={EXPRESS}
              oldTotal="4.22"
              total="4.64"
              addLabel={null}
              addAriaLabel="Add to betslip, odds 4.64"
              onAdd={add(i, 'Football', 'Express, 3 selections', '4.64')}
            />
          )}
        </Slot>
      ))}
    </ContentBox>
  );
}

const TOURNAMENTS = ['Ukraine. Premier League', 'England. Premier League', 'Spain. La Liga'];

function TopTournaments() {
  const event = useEvent();
  const [tab, setTab] = useState(TOURNAMENTS[0]!);
  return (
    <Section aria-labelledby="top-tournaments">
      <h2 id="top-tournaments">
        <CoreGeneralTournamentsIcon aria-hidden />
        Top tournaments
      </h2>
      <TournamentShowcase
        background={img('tournaments-bg.png')}
        tabs={
          <Row role="group" aria-label="Tournament">
            {TOURNAMENTS.map((t) => (
              <Chip key={t} icon={<BettingESportFootballIcon />} label={t} selected={tab === t} onClick={() => setTab(t)} />
            ))}
          </Row>
        }
        actionLabel="Go to tournament"
        actionVariant="secondary"
      >
        {MATCHES.slice(0, 3).map((m, i) => {
          // У вітрині турнір уже вибрано чипом — смуги ліги на картках немає, як у продукті.
          return <EventCard key={i} {...event(`top-${i}`, { ...m, league: tab, odds: [...m.odds], handicap: [...m.handicap] })} league={undefined} spacious />;
        })}
      </TournamentShowcase>
    </Section>
  );
}

function Promotions() {
  const toast = useToast();
  const [filter, setFilter] = useState<'casino' | 'sports' | 'all'>('casino');
  const [endsAt] = useState(() => Date.now() + ((8 * 24 + 10) * 60 + 17) * 60 * 1000);
  const promos = [
    { title: 'Opening League Tournament', prize: '1 000 000 UAH' },
    { title: 'Weekend Tournament', prize: '50 000 UAH' },
    { title: 'Magic Luck Tournament', prize: '200 000 UAH' },
    { title: 'Esports Cup', prize: '100 000 UAH' },
  ];
  return (
    <ContentBox
      title="Promotions"
      icon={<BonusIcon />}
      pagination
      actions={
        <Row role="group" aria-label="Product">
          <Chip size="sm" label="Casino" selected={filter === 'casino'} onClick={() => setFilter('casino')} />
          <Chip size="sm" label="Sports" selected={filter === 'sports'} onClick={() => setFilter('sports')} />
        </Row>
      }
      onShowAll={() => setFilter('all')}
      showAllLabel="All"
    >
      {promos.map((p, i) => (
        <Slot key={i} $w="promo">
          <PromoCard
            title={p.title}
            timer={<TimerSmall endsAt={endsAt} text="Ends in" units={['days', 'hours', 'minutes']} />}
            info={<Button variant="tertiary" size="md" icon={<InfoIcon />} aria-label="Tournament rules" />}
            image={img('promo-graphic.png')}
            prizeIcon={<BonusIcon />}
            prizeLabel="Prize fund"
            prize={p.prize}
            actionLabel="Participate"
            onAction={() => toast.show({ variant: 'success', title: 'You are in the tournament' })}
          />
        </Slot>
      ))}
    </ContentBox>
  );
}

function Heading({ id, icon, title, children }: { id: string; icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Section aria-labelledby={id}>
      <h2 id={id}>
        {icon}
        {title}
      </h2>
      {children}
    </Section>
  );
}

/**
 * Головна. guest — неавторизований відвідувач: шапка з Log in / Sign up і GG League-запрошення (Figma 12380:177255);
 * інакше — авторизований гравець з балансом і карткою GG League (12381:182907). balance — баланс у шапці (валюта флоу задачі);
 * onUser — іконка профілю в шапці (флоу задачі: перехід у «Personal information»); onMenu — «Menu» у Tab bar (mobile: меню профілю);
 * headerProps — інші властивості шапки у флоу задачі (іконка pre-hold, «Deposit»).
 * navExtra — додаткові плитки в кінці Quick navigation (GGPROD-14005: новорічні); decor — сезонні смуги по боках (HomeLayout decor).
 */
export function HomePage({
  guest = false,
  balance = '1 124.00 UAH',
  onUser,
  onMenu,
  headerProps,
  navExtra,
  decor,
}: {
  guest?: boolean;
  balance?: string;
  onUser?: () => void;
  onMenu?: () => void;
  headerProps?: Partial<ComponentProps<typeof Header>>;
  navExtra?: ReactNode;
  decor?: HomeLayoutDecor;
}) {
  const { goFlow } = useFlow();
  return (
    <HomeLayout
      header={
        // Гість — шапка без входу (Log in / Sign up), як у продукті для гостя; інакше — з балансом і профілем.
        <Header
          login={!guest}
          logoHref={LOGO_HREF}
          items={navItems}
          showGetApp
          getAppLabel="Get app"
          showLanguage
          language="greatbritain"
          languageLabel="Language: English"
          showNotifications={!guest}
          balance={balance}
          depositLabel="Deposit"
          showUser={!guest}
          onUserClick={onUser}
          userName="anna_anna"
          moreLabel="More"
          loginLabel="Log in"
          onLogin={() => goFlow('login', 'login')}
          signUpLabel="Sign up"
          onSignUp={() => goFlow('registration', 'sign-up')}
          {...headerProps}
        />
      }
      footer={
        <Footer {...homeFooter} />
      }
      tabBar={mobileTabBar('home', onMenu && ((id) => id === 'menu' && onMenu()))}
      timeBar
      decor={decor}
    >
      <Slider aria-label="Promotions" pagination>
        <Banner>
          <img src={img('banner.png')} alt="Freebet up to 25 000 UAH + 250 FS" />
        </Banner>
        <Banner>
          <img src={img('banner.png')} alt="Freebet up to 25 000 UAH + 250 FS" />
        </Banner>
        <Banner>
          <img src={img('banner.png')} alt="Freebet up to 25 000 UAH + 250 FS" />
        </Banner>
      </Slider>
      <Nav aria-label="Quick navigation">
        {/* Бібліотечна плитка tile/global-navigation (NavTile md): градієнтна обводка, іконка 34, бейдж New — як у продукті. */}
        <NavTile href="#bonuses" icon={<BonusIcon />} label="Bonuses" />
        <NavTile href="#tournaments" icon={<CoreGeneralTournamentsIcon />} label="Tournaments" />
        <NavTile href="#quests" icon={<CasinoGeneralQuestsIcon />} label="Quests" />
        <NavTile href="#gg-fan" icon={<ShakeBonusIcon />} label="GG.FAN" tag={<Badge variant="success">New</Badge>} />
        <NavTile href="#shop" icon={<BonusShopIcon />} label="Bonus shop" />
        <NavTile href="#piggy-bank" icon={<BankIcon />} label="GG Piggy bank" tag={<Badge variant="success">New</Badge>} />
        <NavTile href="#leagues" icon={<LeaguesIcon />} label="Leagues" />
        <NavTile href="#wheel" icon={<WheelIcon />} label="Wheel of fortune" />
        {navExtra}
      </Nav>
      <ContentBox title="Slots" icon={<FeaturedSlotsIcon />} onShowAll={() => {}} showAllLabel="All" pagination>
        {Array.from({ length: 12 }, (_, i) => (
          <Game key={i} i={i} />
        ))}
      </ContentBox>
      <PopularMatches />
      <Heading id="personal-area" icon={<NavigationProfileIcon aria-hidden />} title="Personal area">
        <Pair>
          <ActionCard image={img('shield.png')} label="Verification" title="Identity verification" description="Your account will be created after successful verification." actionLabel="Start verification" />
          <ActionCard image={img('ball.png')} label="Your bonus" title="Emotional welcome sports bonus" description="A super bonus is already available for you, plus a 200% discount" actionLabel="Get bonus" />
        </Pair>
      </Heading>
      <ContentBox title="New games" icon={<NewSlotsIcon />} onShowAll={() => {}} showAllLabel="All" pagination>
        {Array.from({ length: 12 }, (_, i) => (
          <Game key={i} i={i + 8} />
        ))}
      </ContentBox>
      <RecommendedExpresses />
      <TopTournaments />
      <ContentBox title="Providers" icon={<ProvidersIcon />} onShowAll={() => {}} showAllLabel="All" pagination>
        {PROVIDERS.map((p) => (
          <ProviderCard key={p} href="#provider" logo={img(`providers/${p}.png`)} name={p} />
        ))}
      </ContentBox>
      <Promotions />
      <Heading id="gg-leagues" icon={<LeaguesIcon aria-hidden />} title="GG Leagues">
        {guest ? (
        <LeagueCard
          state="guest"
          art={img('league-art.png')}
          image={img('league-avatar.png')}
          title="GG Leagues"
          description="Your time has come: play, compete, become a legend"
          actionLabel="Create an avatar"
          features={[
            {
              icon: <img src={img('league-top.png')} alt="" />,
              title: 'Enter the top league',
              description: 'Play, earn points, and climb the rankings. The higher the league, the greater the rewards',
            },
            {
              icon: <img src={img('league-achievements.png')} alt="" />,
              title: 'Collect achievements',
              description: 'Build your own trophy collection — from your first login to winning streaks — and track your progress',
            },
            {
              icon: <img src={img('league-mark.png')} alt="" />,
              title: 'Make your mark',
              description: 'Personalize your profile with unique avatars and frames — stand out!',
            },
          ]}
        />
        ) : (
          <LeagueCard
            avatar={img('avatar.png')}
            name="Smeasur_KIGVCF"
            league="Silver league"
            progress={50}
            progressMax={298}
            coins="23 330"
            stats={[
              { label: 'League Bonus', icon: <BonusIcon />, indicator: true, href: '#league-bonus' },
              { value: '12/35', label: 'Achievements', icon: <CoreGeneralTournamentsIcon />, href: '#achievements' },
              { value: 'Top 100', label: 'Leaderboard', icon: <LeaguesIcon />, href: '#leaderboard' },
              { value: '456', label: 'Days with GG.BET', icon: <NavigationProfileIcon /> },
            ]}
          />
        )}
      </Heading>
      <Heading id="apps" icon={<PhoneIcon aria-hidden />} title="Official apps">
        <AppBanner
          image={img('app.png')}
          label="Get 150 UAH / 150 FS"
          title={'Download the app\nggbet.ua'}
          stores={
            <>
              <StoreBadge market="android" href="#google-play" />
              <StoreBadge market="ios" href="#app-store" />
            </>
          }
        />
      </Heading>
    </HomeLayout>
  );
}

/** Кроки флоу «Головна». */
export const steps: FlowStep[] = [
  {
    id: 'authorized',
    label: 'Авторизований · PGT Mix',
    note: 'Головна після входу, реєстрації чи зміни пароля. Порядок і розміри — як у продукті ggbet.ua. Коефіцієнти натискаються (у купоні — фіолетові, тост), обране, експреси, «Participate».',
    Component: () => <HomePage />,
  },
  {
    id: 'guest',
    label: 'Гість (без входу)',
    note: 'Неавторизований відвідувач: шапка з Log in / Sign up (ведуть у відповідні флоу), GG League — запрошення «Create an avatar».',
    Component: () => <HomePage guest />,
  },
];
