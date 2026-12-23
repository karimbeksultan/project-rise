import React from 'react';
import { Dumbbell, HeartPulse, ShieldAlert } from 'lucide-react';
import { CareerState } from '../../types/game';
import { TRAINING_DRILLS, TrainingResult } from '../../engine/careerEngine';

interface Props {
  career: CareerState;
  lastResult: TrainingResult | null;
  onTrain: (drillId: string) => void;
  onRest: () => void;
}

export const TrainingScreen: React.FC<Props> = ({ career, lastResult, onTrain, onRest }) => {
  const { player } = career;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Training & Recovery</h1>
          <div className="page-subtitle">Balance growth against fatigue. Overworking increases injury risk.</div>
        </div>
        <button className="btn btn-primary" onClick={onRest} disabled={career.trainedThisWeek}>
          <HeartPulse size={16} /> {player.injury ? 'Attend Rehab' : 'Rest & Recover'}
        </button>
      </div>

      {player.injury && (
        <div className="panel panel-compact" style={{ marginBottom: 16, borderColor: 'var(--accent-danger)', background: 'var(--accent-danger-dim)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldAlert size={20} color="#fda4af" />
            <div>
              <div style={{ fontWeight: 700, color: '#ffe4e6' }}>Active Injury: {player.injury.type}</div>
              <div style={{ fontSize: 12, color: '#fecdd3' }}>{player.injury.weeksRemaining} week(s) remaining · Severity: {player.injury.severity}</div>
            </div>
          </div>
        </div>
      )}

      <div className="grid-3" style={{ marginBottom: 16 }}>
        <div className="stat-tile">
          <div className="stat-tile-label">Fitness</div>
          <div className="stat-tile-value" style={{ color: player.fitness < 50 ? 'var(--accent-danger)' : 'var(--accent-pitch)' }}>{player.fitness}%</div>
          <div className="bar-track" style={{ marginTop: 6 }}><div className={`bar-fill ${player.fitness < 50 ? 'danger' : ''}`} style={{ width: `${player.fitness}%` }} /></div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Fatigue</div>
          <div className="stat-tile-value" style={{ color: player.fatigue > 70 ? 'var(--accent-danger)' : 'var(--accent-gold)' }}>{player.fatigue}%</div>
          <div className="bar-track" style={{ marginTop: 6 }}><div className={`bar-fill ${player.fatigue > 70 ? 'danger' : 'gold'}`} style={{ width: `${player.fatigue}%` }} /></div>
        </div>
        <div className="stat-tile">
          <div className="stat-tile-label">Weekly Session</div>
          <div className="stat-tile-value" style={{ fontSize: 20, marginTop: 6 }}>{career.trainedThisWeek ? 'COMPLETED' : 'AVAILABLE'}</div>
        </div>
      </div>

      {lastResult && (
        <div className="panel panel-compact" style={{ marginBottom: 16, borderColor: 'var(--accent-pitch)' }}>
          <div style={{ fontWeight: 700, color: 'var(--accent-pitch)' }}>Last Session: {lastResult.focus}</div>
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>
            +{lastResult.xpEarned} XP · {lastResult.attrImproved} now <b>{lastResult.newVal}</b> · Fatigue +{lastResult.fitnessCost}%
            {lastResult.injuryTriggered && <span style={{ color: '#fda4af' }}> · INJURY: {lastResult.injuryTriggered}!</span>}
          </div>
        </div>
      )}

      <div className="grid-2">
        {TRAINING_DRILLS.map((drill) => (
          <div key={drill.id} className="panel panel-compact" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <div className="font-display" style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Dumbbell size={15} color="var(--accent-ego)" /> {drill.label}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                Focus: {drill.attrs.join(', ')} · Fatigue +{drill.fatigueCost}%
              </div>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              disabled={career.trainedThisWeek || Boolean(player.injury)}
              onClick={() => onTrain(drill.id)}
            >
              Train
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
