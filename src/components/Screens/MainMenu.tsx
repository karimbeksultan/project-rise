import React from 'react';
import { Play, PlusCircle, FolderOpen, Zap, Trophy, Globe, Smartphone } from 'lucide-react';
import { SaveSlotMeta } from '../../types/game';

interface Props {
  latestSave: SaveSlotMeta | null;
  onContinue: () => void;
  onNewCareer: () => void;
  onOpenSaves: () => void;
}

export const MainMenu: React.FC<Props> = ({ latestSave, onContinue, onNewCareer, onOpenSaves }) => {
  return (
    <div className="main-menu-wrap">
      <div style={{ maxWidth: 680, width: '100%', textAlign: 'center' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 14px',
            borderRadius: 99,
            background: 'rgba(0,217,139,0.12)',
            border: '1px solid rgba(0,217,139,0.32)',
            color: 'var(--accent-pitch)',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            marginBottom: 18,
          }}
        >
          <Zap size={14} /> Career RPG · Key Moments Engine
        </div>

        <h1 className="menu-hero-title">
          PROJECT <span style={{ color: 'var(--accent-pitch)' }}>RISE</span>
        </h1>
        <div className="menu-hero-sub">The Egoist</div>

        <p style={{ color: 'var(--text-secondary)', maxWidth: 500, margin: '18px auto 30px', fontSize: 15, lineHeight: 1.55 }}>
          Start at age 16 as an unknown academy prospect. Master Blue Lock-inspired ego abilities,
          dominate 30-match seasons in 2.5D Key Moments, trigger dynamic European transfers, and claim GOAT status.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 340, margin: '0 auto' }}>
          {latestSave && (
            <button id="btn-continue-career" className="btn btn-primary btn-lg" onClick={onContinue}>
              <Play size={18} /> Continue Career
              <span style={{ fontSize: 12, opacity: 0.85, fontFamily: 'var(--font-body)' }}>
                ({latestSave.careerName} · {latestSave.overall} OVR)
              </span>
            </button>
          )}
          <button id="btn-new-career" className={latestSave ? 'btn btn-ego btn-lg' : 'btn btn-primary btn-lg'} onClick={onNewCareer}>
            <PlusCircle size={18} /> New Career
          </button>
          <button id="btn-load-saves" className="btn btn-secondary btn-lg" onClick={onOpenSaves}>
            <FolderOpen size={18} /> Load / Import Save
          </button>
        </div>

        <div className="grid-3" style={{ marginTop: 44, textAlign: 'left' }}>
          <div className="panel panel-compact">
            <Trophy size={18} color="var(--accent-gold)" style={{ marginBottom: 6 }} />
            <div className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>30-Match Seasons</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              7 leagues, 112 original clubs, cups, awards & 15–20 year career arc.
            </div>
          </div>
          <div className="panel panel-compact">
            <Globe size={18} color="var(--accent-ego)" style={{ marginBottom: 6 }} />
            <div className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>Dynamic Transfers</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              Real scouting, squad depth competition, windows, loans & contracts.
            </div>
          </div>
          <div className="panel panel-compact">
            <Smartphone size={18} color="var(--accent-pitch)" style={{ marginBottom: 6 }} />
            <div className="font-display" style={{ fontSize: 17, fontWeight: 700 }}>Desktop & Mobile</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
              Behind-the-player 2.5D pitch with multitouch joystick & IndexedDB saves.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
