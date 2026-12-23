import React from 'react';
import { Briefcase, Calendar, Play, Swords, Trophy, Zap } from 'lucide-react';
import { AgentType, CareerState, Fixture } from '../../types/game';
import { AGENT_OPTIONS } from '../../data/worldData';
import { formatMoney, formatWage, getOvrTierClass } from '../../engine/math';
import { computeLegacyTitle } from '../../engine/careerEngine';
import { PlayerPortrait } from '../PlayerPortrait';

export const PlayerProfileScreen: React.FC<{ career: CareerState }> = ({ career }) => {
  const { player, contract, stats } = career;
  const club = career.clubs.find((c) => c.id === career.clubId)!;
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Player Profile</h1>
          <div className="page-subtitle">{club.name} · #{player.shirtNumber} · {player.nationality}</div>
        </div>
      </div>
      <div className="hub-grid">
        <section className="panel" style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <PlayerPortrait appearance={player.appearance} kitColor={club.primaryColor} secondaryColor={club.secondaryColor} shirtNumber={player.shirtNumber} size={120} />
          <PlayerPortrait appearance={player.appearance} kitColor={club.primaryColor} secondaryColor={club.secondaryColor} shirtNumber={player.shirtNumber} size={120} showBack />
          <div>
            <div className="font-display" style={{ fontSize: 32, fontWeight: 800 }}>{player.firstName} {player.lastName}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              <span className="chip chip-pitch">{player.position}</span>
              <span className="chip chip-ego">{player.archetype}</span>
              <span className="chip chip-gold">{player.talentTier}</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 10 }}>
              Age {player.age} · {player.heightCm} cm · {player.weightKg} kg · {player.preferredFoot} Foot
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              Media Attention: <b>{player.mediaAttention}%</b> · Fan Love: <b>{player.fanLove}%</b>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title" style={{ marginBottom: 12 }}>Current Contract</div>
          <div className="grid-2" style={{ gap: 10 }}>
            <div className="stat-tile"><div className="stat-tile-label">Squad Role</div><div className="stat-tile-value" style={{ fontSize: 18 }}>{contract.squadRole}</div></div>
            <div className="stat-tile"><div className="stat-tile-label">Weekly Wage</div><div className="stat-tile-value" style={{ fontSize: 20, color: 'var(--accent-gold)' }}>{formatWage(contract.weeklySalary)}</div></div>
            <div className="stat-tile"><div className="stat-tile-label">Release Clause</div><div className="stat-tile-value" style={{ fontSize: 19 }}>{formatMoney(contract.releaseClause)}</div></div>
            <div className="stat-tile"><div className="stat-tile-label">Years Left</div><div className="stat-tile-value">{contract.yearsRemaining} yr{contract.yearsRemaining === 1 ? '' : 's'}</div></div>
          </div>
        </section>
      </div>
      <section className="panel" style={{ marginTop: 16 }}>
        <div className="panel-title" style={{ marginBottom: 10 }}>Career Ratings & Career High</div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>
          <div className={`ovr-badge ${getOvrTierClass(stats.highestOverall)}`}>
            <span className="ovr-num">{stats.highestOverall}</span>
            <span className="ovr-label">PEAK</span>
          </div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Total Career Earnings: <b style={{ color: 'var(--accent-gold)' }}>{formatMoney(stats.totalEarnings)}</b></div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Projected Legacy: <b style={{ color: 'var(--accent-pitch)' }}>{computeLegacyTitle(career)}</b></div>
          </div>
        </div>
      </section>
    </div>
  );
};

export const MatchPrepScreen: React.FC<{
  career: CareerState;
  fixture: Fixture | null;
  onStartMatch: () => void;
}> = ({ career, fixture, onStartMatch }) => {
  if (!fixture) {
    return (
      <div className="panel">
        <h1 className="page-title">Season Complete</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>Return to the Career Hub to advance to the next season.</p>
      </div>
    );
  }
  const club = career.clubs.find((c) => c.id === career.clubId)!;
  const oppId = fixture.homeClubId === club.id ? fixture.awayClubId : fixture.homeClubId;
  const opp = career.clubs.find((c) => c.id === oppId)!;
  const isHome = fixture.homeClubId === club.id;

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Match Preparation</h1>
          <div className="page-subtitle">{fixture.competition} · Matchday {fixture.matchday} / 30</div>
        </div>
      </div>
      <section className="panel" style={{ textAlign: 'center', padding: 28, marginBottom: 16 }}>
        <div className="chip chip-ego" style={{ marginBottom: 10 }}>{isHome ? 'HOME FIXTURE' : 'AWAY FIXTURE'}</div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
          <div>
            <div className="font-display" style={{ fontSize: 28, fontWeight: 800, color: club.primaryColor }}>{club.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>ATT {club.attackRating} · MID {club.midfieldRating}</div>
          </div>
          <div className="font-display" style={{ fontSize: 36, fontWeight: 800, color: 'var(--text-muted)' }}>VS</div>
          <div>
            <div className="font-display" style={{ fontSize: 28, fontWeight: 800, color: opp.primaryColor }}>{opp.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>DEF {opp.defenseRating} · Style: {opp.playStyle}</div>
          </div>
        </div>
        <div style={{ marginTop: 22 }}>
          <button id="btn-prep-kickoff" className="btn btn-primary btn-lg" onClick={onStartMatch} disabled={Boolean(career.player.injury)}>
            <Play size={18} /> {career.player.injury ? 'Unavailable (Injured)' : 'Kick Off Key Moments'}
          </button>
        </div>
      </section>
      <div className="panel panel-compact">
        <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          <span><Zap size={13} color="var(--accent-ego)" /> Equipped Ability: <b>{career.player.equippedAbilityId.replace(/_/g, ' ')}</b></span>
          <span>Difficulty: <b>{career.settings.difficulty}</b></span>
          <span>Fitness: <b>{career.player.fitness}%</b></span>
        </div>
      </div>
    </div>
  );
};

export const FixturesScreen: React.FC<{ career: CareerState }> = ({ career }) => {
  const clubFixtures = career.fixtures
    .filter((f) => f.homeClubId === career.clubId || f.awayClubId === career.clubId)
    .sort((a, b) => a.matchday - b.matchday);
  const clubMap = new Map(career.clubs.map((c) => [c.id, c]));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Fixtures ({clubFixtures.length} League Matches)</h1>
          <div className="page-subtitle">Guaranteed 30-match domestic double round-robin schedule.</div>
        </div>
      </div>
      <section className="panel">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>MD</th>
                <th>Opponent</th>
                <th>Venue</th>
                <th className="num-col">Score</th>
                <th className="num-col">G/A</th>
                <th className="num-col">RTG</th>
              </tr>
            </thead>
            <tbody>
              {clubFixtures.map((f) => {
                const isHome = f.homeClubId === career.clubId;
                const opp = clubMap.get(isHome ? f.awayClubId : f.homeClubId);
                return (
                  <tr key={f.id}>
                    <td className="num"><Calendar size={12} style={{ marginRight: 5, opacity: 0.6 }} />{f.matchday}</td>
                    <td style={{ fontWeight: 600 }}>{opp?.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{isHome ? 'HOME' : 'AWAY'}</td>
                    <td className="num-col">{f.played ? `${f.homeScore} - ${f.awayScore}` : '—'}</td>
                    <td className="num-col">{f.played ? `${f.playerGoals ?? 0}/${f.playerAssists ?? 0}` : '—'}</td>
                    <td className="num-col" style={{ color: 'var(--accent-gold)' }}>{f.played && f.playerRating ? f.playerRating.toFixed(1) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export const AgentScreen: React.FC<{
  career: CareerState;
  onChangeAgent: (type: AgentType) => void;
}> = ({ career, onChangeAgent }) => {
  const { agent } = career;
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent & Representation</h1>
          <div className="page-subtitle">Manage your career advisor and contract negotiator.</div>
        </div>
      </div>
      <section className="panel" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
          <Briefcase size={34} color="var(--accent-ego)" />
          <div>
            <div className="font-display" style={{ fontSize: 26, fontWeight: 800 }}>{agent.name}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Style: <b>{agent.type}</b> · Negotiation: <b>{agent.negotiationSkill}</b> · Trust: <b>{agent.trust}%</b> · Commission: <b>{agent.commissionPct}%</b>
            </div>
          </div>
        </div>
        <p style={{ marginTop: 12, fontSize: 13, color: 'var(--accent-pitch)', fontStyle: 'italic' }}>
          &ldquo;{agent.lastAdvice}&rdquo;
        </p>
      </section>
      <div className="grid-2">
        {AGENT_OPTIONS.map((opt) => (
          <div key={opt.type} className="panel panel-compact" style={{ borderColor: agent.type === opt.type ? 'var(--accent-ego)' : 'var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="font-display" style={{ fontSize: 18, fontWeight: 700 }}>{opt.name}</div>
              <span className="chip">{opt.type}</span>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', margin: '6px 0 10px' }}>{opt.desc}</p>
            <button
              className={`btn btn-sm ${agent.type === opt.type ? 'btn-primary' : 'btn-secondary'}`}
              disabled={agent.type === opt.type}
              onClick={() => onChangeAgent(opt.type)}
            >
              {agent.type === opt.type ? 'Current Agent' : `Switch Agent (${opt.fee}% Fee)`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NewsScreen: React.FC<{ career: CareerState }> = ({ career }) => (
  <div>
    <div className="page-header">
      <div>
        <h1 className="page-title">News & Media</h1>
        <div className="page-subtitle">Media Attention: <b>{career.player.mediaAttention}%</b></div>
      </div>
    </div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {career.news.map((n) => (
        <article key={n.id} className="panel panel-compact">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
            <span className={`chip ${n.category === 'transfer' ? 'chip-gold' : n.category === 'ego' ? 'chip-ego' : n.category === 'injury' ? 'chip-danger' : 'chip-pitch'}`}>
              {n.category.toUpperCase()}
            </span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>S{n.season} · W{n.week}</span>
          </div>
          <div className="font-display" style={{ fontSize: 19, fontWeight: 700 }}>{n.headline}</div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>{n.body}</div>
        </article>
      ))}
    </div>
  </div>
);

export const RivalsScreen: React.FC<{ career: CareerState }> = ({ career }) => (
  <div>
    <div className="page-header">
      <div>
        <h1 className="page-title">Rivals</h1>
        <div className="page-subtitle">Elite competitors chasing the Golden Boot, trophies, and the Egoist d&apos;Or.</div>
      </div>
    </div>
    <div className="grid-2">
      {career.rivals.map((r) => {
        const club = career.clubs.find((c) => c.id === r.clubId);
        return (
          <div key={r.id} className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="font-display" style={{ fontSize: 22, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Swords size={16} color="var(--accent-danger)" /> {r.name}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  {club?.name} · {r.position} · Age {r.age} · {r.archetype}
                </div>
              </div>
              <div className={`ovr-badge ${getOvrTierClass(r.overall)}`}>
                <span className="ovr-num">{r.overall}</span>
                <span className="ovr-label">OVR</span>
              </div>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--accent-ego)', fontStyle: 'italic', margin: '10px 0' }}>&ldquo;{r.lastQuote}&rdquo;</p>
            <div style={{ display: 'flex', gap: 12, fontSize: 12.5 }}>
              <span>Season: <b>{r.seasonGoals}G {r.seasonAssists}A</b></span>
              <span>Career Goals: <b>{r.careerGoals + r.seasonGoals}</b></span>
              <span>Intensity: <b>{r.rivalryLevel}%</b></span>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);

export const AwardsScreen: React.FC<{ career: CareerState }> = ({ career }) => (
  <div>
    <div className="page-header">
      <div>
        <h1 className="page-title">Awards, Trophies & Legacy</h1>
        <div className="page-subtitle">Projected Status: <b style={{ color: 'var(--accent-gold)' }}>{computeLegacyTitle(career)}</b></div>
      </div>
    </div>
    <div className="grid-2">
      <section className="panel">
        <div className="panel-title" style={{ marginBottom: 12 }}><Trophy size={18} color="var(--accent-gold)" /> Club Trophies ({career.stats.trophies.length})</div>
        {career.stats.trophies.length === 0 ? (
          <div style={{ color: 'var(--text-muted)' }}>No trophies won yet. Finish 1st in the league or win a Cup!</div>
        ) : career.stats.trophies.map((t, i) => (
          <div key={i} className="chip chip-gold" style={{ margin: '0 6px 6px 0' }}>{t}</div>
        ))}
      </section>
      <section className="panel">
        <div className="panel-title" style={{ marginBottom: 12 }}><Trophy size={18} color="var(--accent-ego)" /> Individual Awards ({career.stats.awards.length})</div>
        {career.stats.awards.length === 0 ? (
          <div style={{ color: 'var(--text-muted)' }}>Score 20+ goals or post elite ratings to claim Golden Boot, Golden Boy, or Egoist d&apos;Or.</div>
        ) : career.stats.awards.map((a, i) => (
          <div key={i} className="chip chip-ego" style={{ margin: '0 6px 6px 0' }}>{a}</div>
        ))}
      </section>
    </div>
  </div>
);

export const CareerStatsScreen: React.FC<{ career: CareerState }> = ({ career }) => {
  const s = career.stats;
  const avg = s.matches > 0 ? (s.ratingSum / s.matches).toFixed(2) : '—';
  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Career Statistics</h1>
          <div className="page-subtitle">Lifetime totals and season-by-season progression.</div>
        </div>
      </div>
      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="stat-tile"><div className="stat-tile-label">Matches</div><div className="stat-tile-value">{s.matches}</div></div>
        <div className="stat-tile"><div className="stat-tile-label">Goals</div><div className="stat-tile-value" style={{ color: 'var(--accent-pitch)' }}>{s.goals}</div></div>
        <div className="stat-tile"><div className="stat-tile-label">Assists</div><div className="stat-tile-value" style={{ color: 'var(--accent-ego)' }}>{s.assists}</div></div>
        <div className="stat-tile"><div className="stat-tile-label">Avg Rating</div><div className="stat-tile-value" style={{ color: 'var(--accent-gold)' }}>{avg}</div></div>
      </div>
      <section className="panel">
        <div className="panel-title" style={{ marginBottom: 12 }}>Season History</div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Season</th><th>Club</th><th className="num-col">Age</th><th className="num-col">OVR</th><th className="num-col">MP</th><th className="num-col">G</th><th className="num-col">A</th><th className="num-col">RTG</th><th className="num-col">Pos</th></tr>
            </thead>
            <tbody>
              {career.history.length === 0 ? (
                <tr><td colSpan={9} style={{ color: 'var(--text-muted)', textAlign: 'center' }}>Complete Season 1 to record your first history entry.</td></tr>
              ) : career.history.map((h) => (
                <tr key={h.season}>
                  <td>{h.yearLabel}</td>
                  <td>{h.clubName}</td>
                  <td className="num-col">{h.age}</td>
                  <td className="num-col">{h.overall}</td>
                  <td className="num-col">{h.apps}</td>
                  <td className="num-col">{h.goals}</td>
                  <td className="num-col">{h.assists}</td>
                  <td className="num-col">{h.avgRating.toFixed(2)}</td>
                  <td className="num-col">#{h.leaguePos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
