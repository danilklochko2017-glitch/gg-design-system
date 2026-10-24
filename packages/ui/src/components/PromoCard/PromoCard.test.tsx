import { fireEvent, render, screen } from '@testing-library/react';
import { DSProvider } from '../../provider';
import { ActionCard } from '../ActionCard/ActionCard';
import { AppBanner } from '../AppBanner/AppBanner';
import { LeagueCard } from '../LeagueCard/LeagueCard';
import { TournamentShowcase } from '../TournamentShowcase/TournamentShowcase';
import { PromoCard } from './PromoCard';

// Блоки головної, зроблені за макетом команди «Main Page» (у «🧩 Components» їх немає).

describe('PromoCard', () => {
  it('назва, призовий фонд і дія', () => {
    const onAction = vi.fn();
    render(<PromoCard title="Magic Luck" prizeLabel="Prize fund" prize="200 000 UAH" actionLabel="Participate" onAction={onAction} />, { wrapper: DSProvider });
    expect(screen.getByRole('heading', { name: 'Magic Luck' })).toBeInTheDocument();
    expect(screen.getByText('200 000 UAH')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Participate' }));
    expect(onAction).toHaveBeenCalledOnce();
  });
});

describe('ActionCard', () => {
  it('бейдж, назва, опис і дія', () => {
    const onAction = vi.fn();
    render(<ActionCard label="Verification" title="Identity verification" description="Required" actionLabel="Start" onAction={onAction} />, { wrapper: DSProvider });
    expect(screen.getByRole('heading', { name: 'Identity verification' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(onAction).toHaveBeenCalledOnce();
  });
});

describe('LeagueCard', () => {
  it('гість — запрошення з дією й плитками можливостей', () => {
    render(
      <LeagueCard state="guest" image="a.png" title="GG Leagues" actionLabel="Create an avatar" features={[{ icon: <svg />, title: 'Enter the top league', description: 'Climb' }]} />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('heading', { name: 'GG Leagues' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create an avatar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Enter the top league' })).toBeInTheDocument();
  });

  it('нік, прогрес ліги й плитки-посилання', () => {
    render(
      <LeagueCard
        avatar="a.png"
        name="Smeasur"
        league="Silver league"
        progress={50}
        progressMax={200}
        progressLabel="50 / 200"
        stats={[{ value: '12/35', label: 'Achievements', href: '#a' }]}
      />,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('heading', { name: 'Smeasur' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'League points' })).toHaveAttribute('aria-valuetext', '50 / 200');
    expect(screen.getByRole('link', { name: 'Achievements' })).toHaveAttribute('href', '#a');
  });
});

describe('AppBanner', () => {
  it('заголовок і слот сторів', () => {
    render(<AppBanner image="app.png" title="Install GGBET app" stores={<a href="#gp">Google Play</a>} />, { wrapper: DSProvider });
    expect(screen.getByRole('heading', { name: 'Install GGBET app' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Google Play' })).toBeInTheDocument();
  });
});

describe('TournamentShowcase', () => {
  it('заголовок, картки й дія', () => {
    const onAction = vi.fn();
    render(
      <TournamentShowcase background="bg.png" title="Hottest Tournaments" actionLabel="Join tournament" onAction={onAction}>
        <article aria-label="Match" />
      </TournamentShowcase>,
      { wrapper: DSProvider },
    );
    expect(screen.getByRole('heading', { name: 'Hottest Tournaments' })).toBeInTheDocument();
    expect(screen.getByRole('article', { name: 'Match' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Join tournament' }));
    expect(onAction).toHaveBeenCalledOnce();
  });
});
