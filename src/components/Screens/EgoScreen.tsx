import React from 'react';
import { Check, Lock, Sparkles, Zap } from 'lucide-react';
import { CareerState } from '../../types/game';
import { ARCHETYPES, GOD_MODE_ABILITIES, SIGNATURE_ABILITIES } from '../../data/abilities';

interface Props {
  career: CareerState;
  onEquip: (abilityId: string) => void;
  onUpgrade: (abilityId: string) => void;
  onToggleGodMode: (enabled: boolean) => void;
}

export const EgoScreen: React.FC<Props> = ({ career, onEquip, onUpgrade, onToggleGodMode }) => {
  const { player, settings } = career;
  const arch = ARCHETYPES.find((a) => a.id === player.archetype);
  const ownedMap = new Map(player.unlockedAbilities.map((u) => [u.id, u.level]));

  const renderCard = (ab: typeof SIGNATURE_ABILITIES[number]) => {
    const level = ownedMap.get(ab.id) ?? 0;
    const unlocked = level > 0;
    const equipped = player.equippedAbilityId === ab.id;
    const canUpgrade = unlocked && level < ab.maxLevel && (settings.cheats.unlimitedSkillPoints || player.skillPoints >= 2);

    return (
      <div
        key={ab.id}
        className="panel panel-compact"
        style={{
          borderColor: equipped ? ab.fxColor : unlocked ? 'var(--border-medium)' : 'var(--border-subtle)',
          opacity: unlocked ? 1 : 0.62,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div>
            <div className="font-display" style={{ fontSize: 18, fontWeight: 800, color: unlocked ? ab.fxColor : 'var(--text-secondary)' }}>
              {ab.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              {ab.gameplayTag} · CD {ab.cooldownSec}s · {unlocked ? `LVL ${level}/${ab.maxLevel}` : 'LOCKED'}
            </div>
          </div>
          {unlocked ? (
            equipped ? <span className="chip chip-pitch"><Check size={12} /> Equipped</span> : null
          ) : (
            <Lock size={15} color="var(--text-muted)" />
          )}
        </div>
        <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', margin: '8px 0 10px' }}>{ab.description}</p>
        {unlocked ? (
          <div style={{ display: 'flex', gap: 8 }}>
            {!equipped && (
              <button className="btn btn-ego btn-sm" onClick={() => onEquip(ab.id)}>Equip</button>
            )}
            {level < ab.maxLevel && (
              <button className="btn btn-secondary btn-sm" disabled={!canUpgrade} onClick={() => onUpgrade(ab.id)}>
                Upgrade (2 SP)
              </button>
            )}
          </div>
        ) : (
          <div className="chip">{ab.unlockHint}</div>
        )}
      </div>
    );
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Ego & <span style={{ color: 'var(--accent-ego)' }}>Abilities</span></h1>
          <div className="page-subtitle">
            Archetype: <b style={{ color: arch?.color }}>{player.archetype}</b> · Ego Score <b>{player.egoScore}/100</b> · Skill Points <b>{settings.cheats.unlimitedSkillPoints ? '∞' : player.skillPoints}</b>
          </div>
        </div>
        <button
          id="btn-toggle-godmode"
          className={`btn ${settings.cheats.godMode ? 'btn-gold' : 'btn-secondary'}`}
          onClick={() => onToggleGodMode(!settings.cheats.godMode)}
        >
          <Sparkles size={16} /> God Mode: {settings.cheats.godMode ? 'ACTIVE' : 'OFF'}
        </button>
      </div>

      <section style={{ marginBottom: 24 }}>
        <div className="panel-title" style={{ marginBottom: 12 }}><Zap size={18} color="var(--accent-ego)" /> Signature Abilities (12)</div>
        <div className="grid-3">{SIGNATURE_ABILITIES.map(renderCard)}</div>
      </section>

      <section>
        <div className="panel-title" style={{ marginBottom: 12 }}>
          <Sparkles size={18} color="var(--accent-gold)" /> God Mode Exclusive Abilities (8)
        </div>
        <div className="grid-3">{GOD_MODE_ABILITIES.map(renderCard)}</div>
      </section>
    </div>
  );
};
