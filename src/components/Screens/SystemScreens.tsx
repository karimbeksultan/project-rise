import React, { useRef } from 'react';
import { Download, Save, Sparkles, Trash2, Upload } from 'lucide-react';
import { CareerState, CheatSettings, GameSettings, SaveSlotMeta } from '../../types/game';
import { exportCareerJson } from '../../storage/saveSystem';

export const SettingsScreen: React.FC<{
  career: CareerState;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onToggleCheat: (key: keyof CheatSettings, val: boolean) => void;
  onApplyMaxAttrs: () => void;
}> = ({ career, onUpdateSettings, onToggleCheat, onApplyMaxAttrs }) => {
  const { settings } = career;
  const mobile = settings.mobile;

  const cheatLabels: Array<[keyof CheatSettings, string, string]> = [
    ['godMode', 'God Mode', '99–100 potential + 8 exclusive God Mode abilities'],
    ['maxPotential', 'Maximum Potential', 'Remove normal attribute cap'],
    ['unlimitedSkillPoints', 'Unlimited Skill Points', 'Upgrade attributes & abilities freely'],
    ['infiniteStamina', 'Infinite Stamina', 'Never tire in Key Moments or training'],
    ['noInjuries', 'No Injuries', 'Disable training & match injuries'],
    ['maxReputation', 'Maximum Reputation', 'Global superstar fame'],
    ['guaranteedTransfers', 'Guaranteed Transfers', 'Any club bids & accepts terms'],
    ['invincibilityMoments', 'Invincibility in Moments', 'Unstoppable on tackles & shots'],
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings & God Mode</h1>
          <div className="page-subtitle">Audio, graphics, mobile multitouch layout, and optional sandbox cheats.</div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 16 }}>
        <section className="panel">
          <div className="panel-title" style={{ marginBottom: 12 }}>Gameplay & Graphics</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Sound Effects (Web Audio)</span>
              <input type="checkbox" checked={settings.soundEnabled} onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })} />
            </label>
            <label className="field">
              <span className="field-label">Difficulty</span>
              <select className="select" value={settings.difficulty} onChange={(e) => onUpdateSettings({ difficulty: e.target.value as GameSettings['difficulty'] })}>
                {['Amateur', 'Semi-Pro', 'Pro', 'World Class', 'Egoist'].map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </label>
            <label className="field">
              <span className="field-label">Graphics Quality</span>
              <select className="select" value={settings.graphics} onChange={(e) => onUpdateSettings({ graphics: e.target.value as GameSettings['graphics'] })}>
                <option value="low">Low (Max FPS)</option>
                <option value="medium">Medium</option>
                <option value="high">High (Crowd & Particles)</option>
              </select>
            </label>
          </div>
        </section>

        <section className="panel">
          <div className="panel-title" style={{ marginBottom: 12 }}>Mobile Controls</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label className="field">
              <span className="field-label">Touch Overlay Mode</span>
              <select className="select" value={mobile.enabled} onChange={(e) => onUpdateSettings({ mobile: { ...mobile, enabled: e.target.value as GameSettings['mobile']['enabled'] } })}>
                <option value="auto">Auto (Mobile / Touch Devices)</option>
                <option value="always">Always Show</option>
                <option value="off">Off</option>
              </select>
            </label>
            <label className="field">
              <span className="field-label">Layout Handedness</span>
              <select className="select" value={mobile.handedness} onChange={(e) => onUpdateSettings({ mobile: { ...mobile, handedness: e.target.value as 'left' | 'right' } })}>
                <option value="right">Right-Handed (Joystick Left)</option>
                <option value="left">Left-Handed (Joystick Right)</option>
              </select>
            </label>
            <label className="field">
              <span className="field-label">Button Size ({Math.round(mobile.buttonSize * 100)}%)</span>
              <input type="range" min={0.8} max={1.35} step={0.05} value={mobile.buttonSize} onChange={(e) => onUpdateSettings({ mobile: { ...mobile, buttonSize: Number(e.target.value) } })} />
            </label>
            <label className="field">
              <span className="field-label">Joystick Sensitivity ({mobile.sensitivity.toFixed(1)}x)</span>
              <input type="range" min={0.6} max={1.6} step={0.1} value={mobile.sensitivity} onChange={(e) => onUpdateSettings({ mobile: { ...mobile, sensitivity: Number(e.target.value) } })} />
            </label>
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Show Curve Shot Button</span>
              <input type="checkbox" checked={mobile.showCurveButton} onChange={(e) => onUpdateSettings({ mobile: { ...mobile, showCurveButton: e.target.checked } })} />
            </label>
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div className="panel-title"><Sparkles size={18} color="var(--accent-gold)" /> God Mode & Optional Cheats</div>
          <button className="btn btn-gold btn-sm" onClick={onApplyMaxAttrs}>Set All Attributes to 99</button>
        </div>
        <div className="grid-2" style={{ gap: 10 }}>
          {cheatLabels.map(([key, label, desc]) => (
            <label key={key} className="panel panel-compact" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{label}</div>
                <div style={{ fontSize: 11.5, color: 'var(--text-secondary)' }}>{desc}</div>
              </div>
              <input type="checkbox" checked={settings.cheats[key]} onChange={(e) => onToggleCheat(key, e.target.checked)} />
            </label>
          ))}
        </div>
      </section>
    </div>
  );
};

export const SaveLoadScreen: React.FC<{
  slots: SaveSlotMeta[];
  currentCareer: CareerState | null;
  onSaveSlot: (slotId: string) => void;
  onLoadSlot: (slotId: string) => void;
  onDeleteSlot: (slotId: string) => void;
  onImportJson: (raw: string) => void;
  onBack?: () => void;
}> = ({ slots, currentCareer, onSaveSlot, onLoadSlot, onDeleteSlot, onImportJson, onBack }) => {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    if (!currentCareer) return;
    const blob = new Blob([exportCareerJson(currentCareer)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `project-rise-${currentCareer.player.lastName.toLowerCase()}-s${currentCareer.seasonNumber}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Save & Load</h1>
          <div className="page-subtitle">Stored persistently via IndexedDB with JSON backup export/import.</div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onBack && <button className="btn btn-secondary btn-sm" onClick={onBack}>Back</button>}
          {currentCareer && (
            <>
              <button className="btn btn-primary btn-sm" onClick={() => onSaveSlot(`slot_${Date.now()}`)}>
                <Save size={14} /> New Manual Save
              </button>
              <button className="btn btn-ego btn-sm" onClick={handleExport}>
                <Download size={14} /> Export JSON
              </button>
            </>
          )}
          <button className="btn btn-secondary btn-sm" onClick={() => fileRef.current?.click()}>
            <Upload size={14} /> Import JSON
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') onImportJson(reader.result);
              };
              reader.readAsText(f);
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {slots.length === 0 ? (
          <div className="panel" style={{ color: 'var(--text-secondary)' }}>No saved careers found yet. Start a new career to autosave automatically.</div>
        ) : slots.map((s) => (
          <div key={s.slotId} className="panel panel-compact" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div className="font-display" style={{ fontSize: 20, fontWeight: 700 }}>
                {s.careerName} {s.isAutosave && <span className="chip chip-pitch" style={{ marginLeft: 6 }}>AUTOSAVE</span>}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                {s.clubName} · {s.overall} OVR · Age {s.age} · Season {s.seasonNumber} W{s.week} · {new Date(s.updatedAt).toLocaleString()}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => onLoadSlot(s.slotId)}>Load</button>
              <button className="btn btn-danger btn-sm" onClick={() => onDeleteSlot(s.slotId)}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
