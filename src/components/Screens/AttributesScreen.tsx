import React from 'react';
import { Plus, TrendingUp } from 'lucide-react';
import { CareerState, PlayerAttributes } from '../../types/game';

interface Props {
  career: CareerState;
  onUpgradeAttr: (key: keyof PlayerAttributes) => void;
}

const GROUPS: Array<{ title: string; keys: Array<[keyof PlayerAttributes, string]> }> = [
  {
    title: 'Physical',
    keys: [
      ['pace', 'Pace'], ['acceleration', 'Acceleration'], ['sprintSpeed', 'Sprint Speed'],
      ['stamina', 'Stamina'], ['strength', 'Strength'], ['agility', 'Agility'],
      ['balance', 'Balance'], ['jumping', 'Jumping'],
    ],
  },
  {
    title: 'Shooting',
    keys: [
      ['finishing', 'Finishing'], ['shotPower', 'Shot Power'], ['longShots', 'Long Shots'],
      ['positioning', 'Positioning'], ['volleys', 'Volleys'], ['penalties', 'Penalties'],
    ],
  },
  {
    title: 'Dribbling',
    keys: [
      ['ballControl', 'Ball Control'], ['dribbling', 'Dribbling'], ['firstTouch', 'First Touch'],
      ['reactions', 'Reactions'], ['skillMoves', 'Skill Moves'],
    ],
  },
  {
    title: 'Passing',
    keys: [
      ['shortPassing', 'Short Passing'], ['longPassing', 'Long Passing'],
      ['vision', 'Vision'], ['crossing', 'Crossing'], ['curve', 'Curve'],
    ],
  },
  {
    title: 'Mental & Other',
    keys: [
      ['composure', 'Composure'], ['awareness', 'Awareness'], ['decisionMaking', 'Decision Making'],
      ['offBallMovement', 'Off-Ball Movement'], ['workRate', 'Work Rate'], ['weakFoot', 'Weak Foot'],
    ],
  },
];

export const AttributesScreen: React.FC<Props> = ({ career, onUpgradeAttr }) => {
  const { player, settings } = career;
  const unlimited = settings.cheats.unlimitedSkillPoints;
  const canSpend = unlimited || player.skillPoints > 0;
  const cap = settings.cheats.maxPotential || settings.cheats.godMode ? 100 : Math.min(99, player.potential + 3);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Attributes & Growth</h1>
          <div className="page-subtitle">
            Overall <b>{player.overall}</b> · Potential <b>{player.potential}</b> · Cap <b>{cap}</b>
          </div>
        </div>
        <div className="chip chip-gold num" style={{ fontSize: 16, padding: '8px 14px' }}>
          <TrendingUp size={16} /> {unlimited ? 'UNLIMITED' : player.skillPoints} Skill Points
        </div>
      </div>

      <div className="grid-2">
        {GROUPS.map((g) => (
          <section key={g.title} className="panel">
            <div className="panel-title" style={{ marginBottom: 12 }}>{g.title}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {g.keys.map(([key, label]) => {
                const val = player.attributes[key];
                const colorClass = val >= 85 ? '' : val >= 72 ? 'ego' : val >= 60 ? 'gold' : 'warn';
                return (
                  <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 130, fontSize: 13, color: 'var(--text-secondary)' }}>{label}</div>
                    <div className="bar-track" style={{ flex: 1 }}>
                      <div className={`bar-fill ${colorClass}`} style={{ width: `${val}%` }} />
                    </div>
                    <div className="num" style={{ width: 28, textAlign: 'right', fontSize: 17, fontWeight: 700 }}>{val}</div>
                    <button
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '4px 7px' }}
                      disabled={!canSpend || val >= cap}
                      onClick={() => onUpgradeAttr(key)}
                      title={`Upgrade ${label}`}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
