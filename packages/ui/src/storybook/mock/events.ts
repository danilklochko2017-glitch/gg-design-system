// Демо-події для історій: команди з логотипами з Figma, коефіцієнти — довільні.
import type { EventTeam } from '../../components/EventCard/EventCard';
import type { MarketCellProps } from '../../components/Market/MarketCell';
import { teamLogos } from './teams';

export const teams: Record<string, EventTeam> = {
  chelsea: { name: 'Chelsea', logo: teamLogos.chelsea },
  mancity: { name: 'Manchester City', logo: teamLogos.mancity },
  psg: { name: 'Paris Saint-Germain', logo: teamLogos.psg },
  brugge: { name: 'Club Brugge', logo: teamLogos.brugge },
  navi: { name: 'Natus Vincere', logo: teamLogos.navi },
  fnatic: { name: 'Fnatic', logo: teamLogos.fnatic },
};

type Market = Omit<MarketCellProps, 'size' | 'edge'>;

/** Логотипи турнірів з Figma (card-2 type=cross): у експресі з різних турнірів — біля кожного вибору. */
export const tournamentLogos = {
  championsLeague: new URL('./tournaments/champions-league.png', import.meta.url).href,
  europaLeague: new URL('./tournaments/europa-league.png', import.meta.url).href,
};

/** Групи ринків, як на головній (ggbet.ua): «1x2» і «Handicap». */
export const homeMarketGroups: { title: string; markets: Market[] }[] = [
  { title: '1x2', markets: [{ label: 'Chelsea', odds: '1.41', trend: 'up' }, { label: 'Draw', odds: '5' }, { label: 'Manchester City', odds: '8.2' }] },
  { title: 'Handicap', markets: [{ label: '-1.5', odds: '2.15' }] },
];

export const winDrawWin: Market[] = [
  { label: '1', odds: '1.36', trend: 'up' },
  { label: 'X', odds: '4.16' },
  { label: '2', odds: '9.12', trend: 'down' },
];
