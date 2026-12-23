import React from 'react';
import { ArrowRight, Star, Zap } from 'lucide-react';
import { MatchResultSummary } from '../../types/game';

interface Props {
  result: MatchResultSummary;
  playerClubName: string;
  onContinue: () => void;
}

export const MatchResultsScreen: React.FC<Props> = ({ result, playerClubName, onContinue }) => {
  const outcomeColor =
    result.outcome === 'W' ? 'var(--accent-pitch)' : result.outcome === 'D' ? 'var(--accent-gold)' : 'var(--accent-danger)';
  const outcomeLabel = result.outcome === 'W' ? 'VICTORY' : result.outcome === 'D' ? 'DRAW' : 'DEFEAT';

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <section className="panel" style={{ textAlign: 'center', marginBottom: 16, padding: 28 }}>
        <div className="chip" style={{ background: 'rgba(255,255,255,0.08)', color: outcomeColor, marginBottom: 10 }}>
          {result.competition} · {outcomeLabel}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, flexWrap: 'wrap' }}>
          <div className="font-display" style={{ fontSize: 28, fontWeight: 800 }}>
            {result.playerIsHome ? playerClubName : result.opponentName}
          </div>
          <div className="font-display" style={{ fontSize: 54, fontWeight: 800, color: outcomeColor, lineHeight: 1 }}>
            {result.homeScore} - {result.awayScore}
          </div>
          <div className="font-display" style={{ fontSize: 28, fontWeight: 800 }}>
            {result.playerIsHome ? result.opponentName : playerClubName}
          </div>
        </div>
      </section>

      <div className="grid-4" style={{ marginBottom: 16 }}>
        <div className="stat-tile">
          <div className="stat-tile-label">Match Rating</div>
          <div className="stat-tile-value" style={{ color: 'var(--accent-gold)' }}>
            <Star size={18} style={{ verticalAlign: 'middle', marginRight: 4 }} />
            {result.rating.toFixed(1)}
          </div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Goals / Assists</div>
          <div className="stat-tile-value">{result.playerGoals}G / {result.playerAssists}A</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">XP Earned</div>
          <div className="stat-tile-value" style={{ color: 'var(--accent-pitch)' }}>+{result.xpGained}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Ego / Trust</div>
          <div className="stat-tile-value" style={{ color: 'var(--accent-ego)' }}>
            <Zap size={16} style={{ verticalAlign: 'middle' }} />+{result.egoGained} / {result.trustDelta >= 0 ? `+${result.trustDelta}` : result.trustDelta}
          </div>
        </div>
      </div>

      <section className="panel" style={{ marginBottom: 16 }}>
        <div className="panel-title" style={{ marginBottom: 12 }}>Key Moments Breakdown</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {result.moments.map((m, idx) => (
            <div key={m.momentId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(9,14,22,0.55)', borderRadius: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>#{idx + 1} · {m.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{m.summary}</div>
              </div>
              <span className={`chip ${m.result === 'goal' || m.result === 'assist' ? 'chip-pitch' : m.result === 'saved' || m.result === 'key_pass' ? 'chip-ego' : 'chip-danger'}`}>
                {m.result.toUpperCase()}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div style={{ textAlign: 'right' }}>
        <button id="btn-results-continue" className="btn btn-primary btn-lg" onClick={onContinue}>
          Return to Career Hub <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
};
