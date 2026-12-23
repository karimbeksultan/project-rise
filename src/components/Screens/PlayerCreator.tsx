import React, { useState } from 'react';
import { ArrowLeft, Rocket, Sparkles } from 'lucide-react';
import {
  AgentType, EgoArchetype, PlayerAppearance, Position, PreferredFoot, TalentTier,
} from '../../types/game';
import {
  AGENT_OPTIONS, BOOT_COLORS, HAIR_COLORS, LEAGUE_SEEDS, NATIONALITIES, SKIN_TONES, TALENT_CONFIG,
} from '../../data/worldData';
import { ARCHETYPES } from '../../data/abilities';
import { PlayerCreationInput } from '../../engine/careerEngine';
import { PlayerPortrait } from '../PlayerPortrait';

interface Props {
  onBack: () => void;
  onCreate: (input: PlayerCreationInput) => void;
}

const POSITIONS: Position[] = ['ST', 'CF', 'LW', 'RW', 'CAM'];
const TALENT_TIERS: TalentTier[] = [
  'Normal Prospect',
  'High Potential',
  'Wonderkid',
  'Elite Prospect',
  'Generational Talent',
  'Football Genius',
  'God Mode',
];
const HAIR_STYLES: PlayerAppearance['hairStyle'][] = ['Short', 'Fade', 'Curly', 'Spiky', 'Long', 'Buzz', 'Undercut', 'Slick'];
const ACCESSORIES: PlayerAppearance['accessory'][] = ['None', 'Headband', 'Wrist Tape', 'Arm Sleeve', 'Neck Warmer'];

export const PlayerCreator: React.FC<Props> = ({ onBack, onCreate }) => {
  const [firstName, setFirstName] = useState('Yoichi');
  const [lastName, setLastName] = useState('Isagi');
  const [nationality, setNationality] = useState('Japan');
  const [startingAge, setStartingAge] = useState(16);
  const [heightCm, setHeightCm] = useState(178);
  const [weightKg, setWeightKg] = useState(71);
  const [preferredFoot, setPreferredFoot] = useState<PreferredFoot>('Right');
  const [position, setPosition] = useState<Position>('ST');
  const [shirtNumber, setShirtNumber] = useState(11);
  const [talentTier, setTalentTier] = useState<TalentTier>('Wonderkid');
  const [archetype, setArchetype] = useState<EgoArchetype>('Spatial Manipulator');
  const [agentType, setAgentType] = useState<AgentType>('Career-Focused');
  const [preferredLeagueId, setPreferredLeagueId] = useState('eng');
  const [appearance, setAppearance] = useState<PlayerAppearance>({
    skinTone: SKIN_TONES[1],
    hairStyle: 'Spiky',
    hairColor: HAIR_COLORS[0],
    faceStyle: 'Intense',
    bootColor: BOOT_COLORS[0],
    accessory: 'None',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const birthYear = 2026 - startingAge;
    onCreate({
      firstName,
      lastName,
      nationality,
      dateOfBirth: `${birthYear}-04-01`,
      startingAge,
      heightCm,
      weightKg,
      preferredFoot,
      position,
      shirtNumber,
      appearance,
      talentTier,
      archetype,
      agentType,
      preferredLeagueId,
    });
  };

  return (
    <div style={{ maxWidth: 1120, margin: '0 auto', padding: '20px 16px 60px' }}>
      <div className="page-header">
        <div>
          <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: 10 }}>
            <ArrowLeft size={14} /> Back
          </button>
          <h1 className="page-title">Create Your <span style={{ color: 'var(--accent-pitch)' }}>Egoist</span></h1>
          <div className="page-subtitle">Forge your appearance, position, ego archetype, agent, and talent potential.</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="hub-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Identity */}
          <section className="panel">
            <div className="panel-title" style={{ marginBottom: 12 }}>1. Identity & Physical</div>
            <div className="grid-2">
              <label className="field">
                <span className="field-label">First Name</span>
                <input className="input" value={firstName} onChange={(e) => setFirstName(e.target.value)} required maxLength={20} />
              </label>
              <label className="field">
                <span className="field-label">Last Name</span>
                <input className="input" value={lastName} onChange={(e) => setLastName(e.target.value)} required maxLength={20} />
              </label>
              <label className="field">
                <span className="field-label">Nationality</span>
                <select className="select" value={nationality} onChange={(e) => setNationality(e.target.value)}>
                  {NATIONALITIES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Starting League</span>
                <select className="select" value={preferredLeagueId} onChange={(e) => setPreferredLeagueId(e.target.value)}>
                  {LEAGUE_SEEDS.map((l) => <option key={l.id} value={l.id}>{l.name} ({l.country})</option>)}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Starting Age ({startingAge})</span>
                <input type="range" min={16} max={21} value={startingAge} onChange={(e) => setStartingAge(Number(e.target.value))} />
              </label>
              <label className="field">
                <span className="field-label">Shirt Number</span>
                <input className="input" type="number" min={1} max={99} value={shirtNumber} onChange={(e) => setShirtNumber(Number(e.target.value))} />
              </label>
              <label className="field">
                <span className="field-label">Height ({heightCm} cm)</span>
                <input type="range" min={162} max={198} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} />
              </label>
              <label className="field">
                <span className="field-label">Weight ({weightKg} kg)</span>
                <input type="range" min={58} max={95} value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} />
              </label>
            </div>

            <div className="grid-2" style={{ marginTop: 14 }}>
              <div className="field">
                <span className="field-label">Position</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {POSITIONS.map((pos) => (
                    <button
                      type="button"
                      key={pos}
                      className={`btn btn-sm ${position === pos ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setPosition(pos)}
                    >
                      {pos}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <span className="field-label">Preferred Foot</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['Right', 'Left', 'Both'] as PreferredFoot[]).map((f) => (
                    <button
                      type="button"
                      key={f}
                      className={`btn btn-sm ${preferredFoot === f ? 'btn-ego' : 'btn-secondary'}`}
                      onClick={() => setPreferredFoot(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Ego Archetype */}
          <section className="panel">
            <div className="panel-title" style={{ marginBottom: 12 }}>2. Ego Archetype</div>
            <div className="grid-2" style={{ gap: 10 }}>
              {ARCHETYPES.map((a) => (
                <button
                  type="button"
                  key={a.id}
                  className="panel panel-compact"
                  onClick={() => setArchetype(a.id)}
                  style={{
                    textAlign: 'left',
                    borderColor: archetype === a.id ? a.color : 'var(--border-subtle)',
                    background: archetype === a.id ? 'rgba(56,189,248,0.1)' : 'rgba(9,14,22,0.55)',
                  }}
                >
                  <div className="font-display" style={{ fontSize: 16, fontWeight: 700, color: archetype === a.id ? a.color : 'var(--text-primary)' }}>
                    {a.label}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>{a.tagline}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Talent Tier & God Mode */}
          <section className="panel">
            <div className="panel-title" style={{ marginBottom: 12 }}>
              <Sparkles size={18} color="var(--accent-gold)" /> 3. Talent Potential
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 8 }}>
              {TALENT_TIERS.map((t) => {
                const cfg = TALENT_CONFIG[t];
                const isGod = t === 'God Mode';
                const active = talentTier === t;
                return (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setTalentTier(t)}
                    className="panel panel-compact"
                    style={{
                      textAlign: 'left',
                      borderColor: active ? (isGod ? 'var(--accent-gold)' : 'var(--accent-pitch)') : 'var(--border-subtle)',
                      background: active ? (isGod ? 'rgba(245,185,66,0.16)' : 'var(--accent-pitch-dim)') : 'rgba(9,14,22,0.55)',
                    }}
                  >
                    <div className="font-display" style={{ fontSize: 15, fontWeight: 800, color: isGod ? 'var(--accent-gold)' : 'var(--text-primary)' }}>
                      {t}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>POT {cfg.potMin}–{cfg.potMax} · {cfg.xpMult}x XP</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Agent */}
          <section className="panel">
            <div className="panel-title" style={{ marginBottom: 12 }}>4. Choose Your Agent</div>
            <div className="grid-2" style={{ gap: 10 }}>
              {AGENT_OPTIONS.map((ag) => (
                <button
                  type="button"
                  key={ag.type}
                  onClick={() => setAgentType(ag.type)}
                  className="panel panel-compact"
                  style={{
                    textAlign: 'left',
                    borderColor: agentType === ag.type ? 'var(--accent-ego)' : 'var(--border-subtle)',
                    background: agentType === ag.type ? 'var(--accent-ego-dim)' : 'rgba(9,14,22,0.55)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="font-display" style={{ fontSize: 16, fontWeight: 700 }}>{ag.name}</span>
                    <span className="chip">{ag.type}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>{ag.desc}</div>
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Live Preview & Appearance */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <section className="panel" style={{ position: 'sticky', top: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 14 }}>
              <PlayerPortrait appearance={appearance} kitColor="#00d98b" secondaryColor="#071913" shirtNumber={shirtNumber} size={118} />
              <PlayerPortrait appearance={appearance} kitColor="#00d98b" secondaryColor="#071913" shirtNumber={shirtNumber} size={118} showBack />
            </div>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div className="font-display" style={{ fontSize: 28, fontWeight: 800, textTransform: 'uppercase' }}>
                {firstName || 'First'} {lastName || 'Last'}
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                <span className="chip chip-pitch">{position}</span>
                <span className="chip chip-ego">{archetype}</span>
                <span className="chip chip-gold">{talentTier}</span>
              </div>
            </div>

            <div className="field" style={{ marginBottom: 10 }}>
              <span className="field-label">Skin Tone</span>
              <div style={{ display: 'flex', gap: 8 }}>
                {SKIN_TONES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setAppearance({ ...appearance, skinTone: c })}
                    style={{
                      width: 26, height: 26, borderRadius: '50%', background: c,
                      border: appearance.skinTone === c ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="field" style={{ marginBottom: 10 }}>
              <span className="field-label">Hair Color</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {HAIR_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setAppearance({ ...appearance, hairColor: c })}
                    style={{
                      width: 24, height: 24, borderRadius: '50%', background: c,
                      border: appearance.hairColor === c ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="grid-2" style={{ gap: 8, marginBottom: 10 }}>
              <label className="field">
                <span className="field-label">Hair Style</span>
                <select className="select" value={appearance.hairStyle} onChange={(e) => setAppearance({ ...appearance, hairStyle: e.target.value as PlayerAppearance['hairStyle'] })}>
                  {HAIR_STYLES.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
              <label className="field">
                <span className="field-label">Accessory</span>
                <select className="select" value={appearance.accessory} onChange={(e) => setAppearance({ ...appearance, accessory: e.target.value as PlayerAppearance['accessory'] })}>
                  {ACCESSORIES.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <span className="field-label">Boots Color</span>
              <div style={{ display: 'flex', gap: 8 }}>
                {BOOT_COLORS.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setAppearance({ ...appearance, bootColor: c })}
                    style={{
                      width: 24, height: 24, borderRadius: 6, background: c,
                      border: appearance.bootColor === c ? '2px solid #fff' : '1px solid rgba(255,255,255,0.2)',
                    }}
                  />
                ))}
              </div>
            </div>

            <button id="btn-start-career" type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
              <Rocket size={18} /> Begin Career
            </button>
          </section>
        </div>
      </form>
    </div>
  );
};
