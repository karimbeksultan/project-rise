import React, { useState } from 'react';
import { Trophy } from 'lucide-react';
import { CareerState } from '../../types/game';
import { getSortedTable, getTopScorers } from '../../engine/worldEngine';

interface Props {
  career: CareerState;
}

export const LeagueTableScreen: React.FC<Props> = ({ career }) => {
  const [leagueId, setLeagueId] = useState(career.leagueId);
  const league = career.leagues.find((l) => l.id === leagueId) ?? career.leagues[0];
  const table = getSortedTable(league.id, career.clubs);
  const scorers = getTopScorers(career.clubs, league.id, 8);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{league.name}</h1>
          <div className="page-subtitle">{league.country} · 16 Clubs · 30-Match Double Round-Robin</div>
        </div>
        <select className="select" value={leagueId} onChange={(e) => setLeagueId(e.target.value)}>
          {career.leagues.map((l) => <option key={l.id} value={l.id}>{l.name} ({l.country})</option>)}
        </select>
      </div>

      <div className="hub-grid">
        <section className="panel">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Club</th>
                  <th className="num-col">MP</th>
                  <th className="num-col">W</th>
                  <th className="num-col">D</th>
                  <th className="num-col">L</th>
                  <th className="num-col">GD</th>
                  <th className="num-col">PTS</th>
                </tr>
              </thead>
              <tbody>
                {table.map((c, idx) => (
                  <tr key={c.id} className={c.id === career.clubId ? 'is-player-club' : ''}>
                    <td className="num" style={{ fontWeight: 700, color: idx < 4 ? 'var(--accent-pitch)' : idx >= 13 ? 'var(--accent-danger)' : 'var(--text-secondary)' }}>
                      {idx + 1}
                    </td>
                    <td>
                      <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: '50%', background: c.primaryColor, marginRight: 8 }} />
                      {c.name}
                    </td>
                    <td className="num-col">{c.played}</td>
                    <td className="num-col">{c.won}</td>
                    <td className="num-col">{c.drawn}</td>
                    <td className="num-col">{c.lost}</td>
                    <td className="num-col">{c.goalsFor - c.goalsAgainst >= 0 ? `+${c.goalsFor - c.goalsAgainst}` : c.goalsFor - c.goalsAgainst}</td>
                    <td className="num-col" style={{ fontWeight: 800, color: 'var(--accent-gold)' }}>{c.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title" style={{ marginBottom: 12 }}><Trophy size={18} color="var(--accent-gold)" /> Top Scorers</div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Player</th>
                  <th>Club</th>
                  <th className="num-col">G</th>
                  <th className="num-col">A</th>
                </tr>
              </thead>
              <tbody>
                {league.id === career.leagueId && (
                  <tr className="is-player-club">
                    <td>{career.player.firstName} {career.player.lastName}</td>
                    <td>{career.clubs.find((c) => c.id === career.clubId)?.shortName}</td>
                    <td className="num-col">{career.stats.seasonGoals}</td>
                    <td className="num-col">{career.stats.seasonAssists}</td>
                  </tr>
                )}
                {scorers.map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{s.clubShort}</td>
                    <td className="num-col">{s.goals}</td>
                    <td className="num-col">{s.assists}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};
