import React from 'react';
import { Play, Dumbbell, ArrowLeftRight, Zap, Trophy, TrendingUp, Calendar } from 'lucide-react';
import { CareerState, Fixture, ScreenId } from '../../types/game';
import { formatWage, getOvrTierClass } from '../../engine/math';
import { getSortedTable } from '../../engine/worldEngine';
import { PlayerPortrait } from '../PlayerPortrait';

interface Props {
  career: CareerState;
  nextFixture: Fixture | null;
  onNavigate: (s: ScreenId) => void;
  onStartMatch: () => void;
  onAdvanceSeason: () => void;
}

export const CareerHub: React.FC<Props> = ({
  career,
  nextFixture,
  onNavigate,
  onStartMatch,
  onAdvanceSeason,
}) => {
  const { player, contract, stats } = career;
  const club = career.clubs.find((c) => c.id === career.clubId)!;
  const league = career.leagues.find((l) => l.id === career.leagueId)!;
  const table = getSortedTable(league.id, career.clubs);
  const leaguePos = table.findIndex((c) => c.id === club.id) + 1;
  const oppClub = nextFixture
    ? career.clubs.find((c) => c.id === (nextFixture.homeClubId === club.id ? nextFixture.awayClubId : nextFixture.homeClubId))
    : null;
  const xpPct = Math.min(100, Math.round((player.xp / player.xpToNext) * 100));
  const avgRating = stats.seasonMatches > 0 ? (stats.seasonRatingSum / stats.seasonMatches).toFixed(1) : '—';
  const topInterests = career.transferInterest.slice(0, 3);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Career Hub</h1>
          <div className="page-subtitle">
            Season {career.seasonNumber} ({career.year}/{String(career.year + 1).slice(-2)}) · {league.name} ·{' '}
            <span style={{ color: career.transferWindow !== 'closed' ? 'var(--accent-pitch)' : 'var(--text-muted)', fontWeight: 600 }}>
              Window: {career.transferWindow.toUpperCase()}
            </span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {player.skillPoints > 0 && (
            <button className="btn btn-gold btn-sm" onClick={() => onNavigate('attributes')}>
              <TrendingUp size={15} /> {player.skillPoints} Skill Pts
            </button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('training')}>
            <Dumbbell size={15} /> Training
          </button>
          {nextFixture ? (
            <button id="btn-hub-play-match" className="btn btn-primary" onClick={onStartMatch} disabled={Boolean(player.injury)}>
              <Play size={16} /> {player.injury ? `Injured (${player.injury.weeksRemaining}w)` : 'Play Key Moments'}
            </button>
          ) : (
            <button id="btn-end-season" className="btn btn-gold" onClick={onAdvanceSeason}>
              <Trophy size={16} /> Complete Season {career.seasonNumber}
            </button>
          )}
        </div>
      </div>

      {/* Hero Player Strip */}
      <section className="panel" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <PlayerPortrait
          appearance={player.appearance}
          kitColor={club.primaryColor}
          secondaryColor={club.secondaryColor}
          shirtNumber={player.shirtNumber}
          size={92}
        />
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <h2 className="font-display" style={{ fontSize: 30, fontWeight: 800, lineHeight: 1, textTransform: 'uppercase' }}>
              {player.firstName} {player.lastName}
            </h2>
            <span className="chip chip-pitch">{player.position}</span>
            <span className="chip chip-ego">{player.archetype}</span>
            {career.settings.cheats.godMode && <span className="chip chip-gold">GOD MODE</span>}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
            {club.name} · Age {player.age} · {contract.squadRole} · {formatWage(contract.weeklySalary)}
          </div>
          <div style={{ marginTop: 10, maxWidth: 420 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)', marginBottom: 4 }}>
              <span>LVL {player.level} · {player.xp} / {player.xpToNext} XP</span>
              <span>POT {player.potential}</span>
            </div>
            <div className="bar-track">
              <div className="bar-fill ego" style={{ width: `${xpPct}%` }} />
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <div className={`ovr-badge ${getOvrTierClass(player.overall)}`}>
            <span className="ovr-num">{player.overall}</span>
            <span className="ovr-label">OVR</span>
          </div>
          <div className="ovr-badge">
            <span className="ovr-num" style={{ color: 'var(--accent-ego)' }}>{player.egoScore}</span>
            <span className="ovr-label">EGO</span>
          </div>
        </div>
      </section>

      {/* Quick KPIs */}
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="stat-tile">
          <div className="stat-tile-label">League Position</div>
          <div className="stat-tile-value" style={{ color: leaguePos <= 4 ? 'var(--accent-pitch)' : 'var(--text-primary)' }}>
            #{leaguePos} <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>({club.played}/30)</span>
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Season Output</div>
          <div className="stat-tile-value">
            {stats.seasonGoals}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>G</span>{' '}
            {stats.seasonAssists}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>A</span>
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Avg Match Rating</div>
          <div className="stat-tile-value" style={{ color: 'var(--accent-gold)' }}>{avgRating}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Manager Trust</div>
          <div className="stat-tile-value" style={{ color: 'var(--accent-ego)' }}>{Math.round(player.managerTrust)}%</div>
        </div>
      </div>

      <div className="hub-grid">
        {/* Left: Next Match + Status Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="panel">
            <div className="panel-header">
              <div className="panel-title"><Calendar size={18} color="var(--accent-pitch)" /> Upcoming Match</div>
              <span className="chip">{nextFixture ? `MD ${nextFixture.matchday} / 30` : 'Season Done'}</span>
            </div>
            {nextFixture && oppClub ? (
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0' }}>
                  <div>
                    <div className="font-display" style={{ fontSize: 22, fontWeight: 800 }}>
                      {nextFixture.homeClubId === club.id ? `${club.name} vs ${oppClub.name}` : `${oppClub.name} vs ${club.name}`}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {nextFixture.competition} · {nextFixture.homeClubId === club.id ? 'HOME' : 'AWAY'} · Opp Rating {oppClub.defenseRating} DEF
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('match_prep')}>Prep</button>
                    <button className="btn btn-primary btn-sm" onClick={onStartMatch} disabled={Boolean(player.injury)}>
                      <Play size={14} /> Play
                    </button>
                  </div>
                </div>
                {player.injury && (
                  <div className="chip chip-danger" style={{ marginTop: 6 }}>
                    Injured: {player.injury.type} ({player.injury.weeksRemaining}w left) — Visit Training & Rehab to recover.
                  </div>
                )}
              </div>
            ) : (
              <div style={{ padding: '10px 0' }}>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>
                  All 30 league matches are finished! Claim awards, trophies, and evolve the football world into Season {career.seasonNumber + 1}.
                </p>
                <button className="btn btn-gold" onClick={onAdvanceSeason}>
                  <Trophy size={16} /> End Season & View Awards
                </button>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-title" style={{ marginBottom: 12 }}><Zap size={18} color="var(--accent-ego)" /> Player Condition</div>
            <div className="grid-2" style={{ gap: 12 }}>
              {[
                { label: 'Form', val: player.form, cls: 'ego' },
                { label: 'Fitness', val: player.fitness, cls: player.fitness < 45 ? 'danger' : '' },
                { label: 'Morale', val: player.morale, cls: 'gold' },
                { label: 'Reputation', val: Math.round(player.reputation), cls: '' },
              ].map((m) => (
                <div key={m.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{m.label}</span>
                    <span className="num" style={{ fontWeight: 700 }}>{m.val}%</span>
                  </div>
                  <div className="bar-track"><div className={`bar-fill ${m.cls}`} style={{ width: `${m.val}%` }} /></div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Transfer Radar + Latest News */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="panel">
            <div className="panel-header">
              <div className="panel-title"><ArrowLeftRight size={18} color="var(--accent-gold)" /> Transfer Radar</div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('transfers')}>View All</button>
            </div>
            {career.offers.length > 0 && (
              <div style={{ background: 'var(--accent-gold-dim)', border: '1px solid rgba(245,185,66,0.3)', borderRadius: 8, padding: '8px 12px', marginBottom: 10, fontSize: 12, fontWeight: 600, color: 'var(--accent-gold)' }}>
                {career.offers.length} Official Offer(s) waiting for your decision!
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {topInterests.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Play matches to attract scouts across Europe.</div>
              ) : topInterests.map((ti) => {
                const c = career.clubs.find((x) => x.id === ti.clubId);
                if (!c) return null;
                return (
                  <div key={ti.clubId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', background: 'rgba(9,14,22,0.55)', borderRadius: 8 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{ti.preferredRole}</div>
                    </div>
                    <span className="chip chip-ego">{ti.level}</span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <div className="panel-header">
              <div className="panel-title">Latest Headlines</div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('news')}>All News</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {career.news.slice(0, 4).map((n) => (
                <div key={n.id} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 8 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{n.headline}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--text-secondary)', marginTop: 2 }}>{n.body}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
