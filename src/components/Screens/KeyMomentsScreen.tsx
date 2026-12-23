import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, X, Zap } from 'lucide-react';
import { CareerState, KeyMoment, MomentOutcome } from '../../types/game';
import { HudSnapshot, PitchEngine } from '../../engine/pitchEngine';

interface Props {
  career: CareerState;
  moments: KeyMoment[];
  playerClubName: string;
  oppClubName: string;
  onCompleteMatch: (outcomes: MomentOutcome[]) => void;
  onQuitToHub: () => void;
}

export const KeyMomentsScreen: React.FC<Props> = ({
  career,
  moments,
  playerClubName,
  oppClubName,
  onCompleteMatch,
  onQuitToHub,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<PitchEngine | null>(null);
  const joyBaseRef = useRef<HTMLDivElement | null>(null);

  const [momentIndex, setMomentIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<MomentOutcome[]>([]);
  const [paused, setPaused] = useState(false);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });
  const [hud, setHud] = useState<HudSnapshot>({
    timeLeft: moments[0]?.timeLimitSec ?? 14,
    stamina: 100,
    abilityCooldown: 0,
    abilityMaxCooldown: 12,
    abilityActive: false,
    abilityName: 'Egoist Puzzle',
    shotPower: 0,
    phase: 'play',
    banner: '',
    subBanner: '',
    hasBall: true,
  });

  const currentMoment = moments[momentIndex];
  const mobileCfg = career.settings.mobile;
  const showTouch =
    mobileCfg.enabled === 'always' ||
    (mobileCfg.enabled === 'auto' && typeof window !== 'undefined' && ('ontouchstart' in window || window.innerWidth <= 920));

  useEffect(() => {
    document.body.classList.add('playing-match');
    return () => document.body.classList.remove('playing-match');
  }, []);

  useEffect(() => {
    if (!currentMoment || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = 1280;
    canvas.height = 720;

    const engine = new PitchEngine(canvas, currentMoment, career.player, {
      invincibility: career.settings.cheats.invincibilityMoments,
      infiniteStamina: career.settings.cheats.infiniteStamina,
      graphics: career.settings.graphics,
      onHud: (snap) => setHud(snap),
      onFinish: (outcome) => {
        const nextOutcomes = [...outcomes, outcome];
        setOutcomes(nextOutcomes);
        if (momentIndex + 1 < moments.length) {
          setMomentIndex(momentIndex + 1);
        } else {
          onCompleteMatch(nextOutcomes);
        }
      },
    });
    engineRef.current = engine;
    engine.start();

    const onVisibility = () => {
      if (document.hidden) {
        engine.setPaused(true);
        setPaused(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [momentIndex]);

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    engineRef.current?.setPaused(next);
  };

  // Virtual Joystick Multitouch handlers
  const handleJoyMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    const base = joyBaseRef.current;
    const touch = e.targetTouches[0];
    if (!base || !touch) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.42;
    let dx = (touch.clientX - cx) * mobileCfg.sensitivity;
    let dy = (touch.clientY - cy) * mobileCfg.sensitivity;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    engineRef.current?.setVirtualInput({
      moveX: dx / maxR,
      moveY: -dy / maxR,
    });
  };

  const handleJoyEnd = () => {
    setJoyKnob({ x: 0, y: 0 });
    engineRef.current?.setVirtualInput({ moveX: 0, moveY: 0 });
  };

  const btnScale = mobileCfg.buttonSize;
  const isLeftHanded = mobileCfg.handedness === 'left';

  if (!currentMoment) return null;

  return (
    <div className="gameplay-shell">
      <div className="gameplay-stage">
        <canvas ref={canvasRef} className="gameplay-canvas" />

        {/* Top Broadcast HUD */}
        <div className="gameplay-hud-top">
          <div className="scoreboard-pill">
            <span style={{ color: 'var(--accent-pitch)' }}>{currentMoment.minute}&apos;</span>
            <span>{playerClubName.slice(0, 3).toUpperCase()}</span>
            <span style={{ color: 'var(--accent-gold)', fontSize: 18 }}>
              {currentMoment.homeScoreBefore} - {currentMoment.awayScoreBefore}
            </span>
            <span>{oppClubName.slice(0, 3).toUpperCase()}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              M{momentIndex + 1}/{moments.length}
            </span>
          </div>

          <div className="objective-banner">
            <div className="font-display" style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent-ego)', textTransform: 'uppercase' }}>
              {currentMoment.title}
            </div>
            <div style={{ fontSize: 11, color: '#e2e8f0' }}>{currentMoment.objective}</div>
          </div>

          <div style={{ display: 'flex', gap: 6, pointerEvents: 'auto' }}>
            <div className="scoreboard-pill" style={{ fontSize: 15, color: hud.timeLeft <= 4 ? 'var(--accent-danger)' : '#fff' }}>
              {hud.timeLeft.toFixed(1)}s
            </div>
            <button
              aria-label="Pause"
              onClick={togglePause}
              className="scoreboard-pill"
              style={{ padding: '6px 10px', cursor: 'pointer' }}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        </div>

        {/* Bottom Status Bar (Desktop Hints + Ability Meter) */}
        <div
          style={{
            position: 'absolute',
            bottom: 10,
            left: 12,
            right: 12,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            pointerEvents: 'none',
          }}
        >
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <div className="scoreboard-pill" style={{ fontSize: 12, gap: 8 }}>
              <Zap size={14} color={hud.abilityActive ? 'var(--accent-gold)' : 'var(--accent-ego)'} />
              <span>{hud.abilityName}</span>
              <span style={{ color: hud.abilityCooldown > 0 ? 'var(--text-muted)' : 'var(--accent-pitch)' }}>
                {hud.abilityActive ? 'ACTIVE' : hud.abilityCooldown > 0 ? `${Math.ceil(hud.abilityCooldown)}s` : 'SHIFT READY'}
              </span>
            </div>
            <div style={{ width: 90 }}>
              <div style={{ fontSize: 9, fontWeight: 700, color: '#cbd5e1', marginBottom: 2 }}>STAMINA</div>
              <div className="bar-track" style={{ height: 5 }}>
                <div className="bar-fill gold" style={{ width: `${hud.stamina}%` }} />
              </div>
            </div>
          </div>

          {!showTouch && (
            <div className="scoreboard-pill" style={{ fontSize: 11, color: '#cbd5e1', gap: 10 }}>
              <span><b>WASD</b> Move</span>
              <span><b>SPACE</b> Sprint</span>
              <span><b>J</b> Shoot</span>
              <span><b>K</b> Pass</span>
              <span><b>L</b> Dribble</span>
              <span><b>SHIFT</b> Ego</span>
            </div>
          )}
        </div>

        {/* Goal / Outcome Banner */}
        {hud.phase === 'resolved' && (
          <div className="gameplay-overlay-msg">
            <div className="font-display" style={{ fontSize: 'clamp(40px, 7vw, 76px)', fontWeight: 800, color: hud.banner.includes('GOOO') || hud.banner.includes('ASSIST') ? 'var(--accent-pitch)' : 'var(--accent-gold)' }}>
              {hud.banner}
            </div>
            <div style={{ fontSize: 16, color: '#f1f5f9', fontWeight: 500 }}>{hud.subBanner}</div>
          </div>
        )}

        {/* Pause Menu */}
        {paused && (
          <div className="gameplay-overlay-msg interactive">
            <div className="panel" style={{ minWidth: 260, textAlign: 'center' }}>
              <h2 className="font-display" style={{ fontSize: 28, fontWeight: 800, marginBottom: 14 }}>Match Paused</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button className="btn btn-primary" onClick={togglePause}><Play size={16} /> Resume</button>
                <button className="btn btn-secondary" onClick={onQuitToHub}><X size={16} /> Quit to Hub</button>
              </div>
            </div>
          </div>
        )}

        {/* Multitouch Mobile Controls */}
        {showTouch && (
          <div className="touch-layer">
            {/* Virtual Joystick */}
            <div
              ref={joyBaseRef}
              className="joystick-base"
              style={{
                width: 116 * btnScale,
                height: 116 * btnScale,
                bottom: `${mobileCfg.joystickY}%`,
                [isLeftHanded ? 'right' : 'left']: `${mobileCfg.joystickX}%`,
              }}
              onTouchStart={handleJoyMove}
              onTouchMove={handleJoyMove}
              onTouchEnd={handleJoyEnd}
              onTouchCancel={handleJoyEnd}
            >
              <div
                className="joystick-knob"
                style={{
                  width: 44 * btnScale,
                  height: 44 * btnScale,
                  left: `calc(50% + ${joyKnob.x}px)`,
                  top: `calc(50% + ${joyKnob.y}px)`,
                }}
              />
            </div>

            {/* Action Buttons */}
            <button
              className="touch-btn shoot"
              style={{ width: 68 * btnScale, height: 68 * btnScale, fontSize: 13 * btnScale, bottom: '12%', [isLeftHanded ? 'left' : 'right']: '5%' }}
              onTouchStart={(e) => { e.preventDefault(); engineRef.current?.triggerShoot(false); }}
              onClick={() => engineRef.current?.triggerShoot(false)}
            >
              Shoot
            </button>
            <button
              className="touch-btn pass"
              style={{ width: 56 * btnScale, height: 56 * btnScale, fontSize: 11 * btnScale, bottom: '10%', [isLeftHanded ? 'left' : 'right']: '19%' }}
              onTouchStart={(e) => { e.preventDefault(); engineRef.current?.triggerPass(); }}
              onClick={() => engineRef.current?.triggerPass()}
            >
              Pass
            </button>
            <button
              className="touch-btn dribble"
              style={{ width: 54 * btnScale, height: 54 * btnScale, fontSize: 11 * btnScale, bottom: '28%', [isLeftHanded ? 'left' : 'right']: '16%' }}
              onTouchStart={(e) => { e.preventDefault(); engineRef.current?.triggerDribble(); }}
              onClick={() => engineRef.current?.triggerDribble()}
            >
              Skill
            </button>
            <button
              className="touch-btn sprint"
              style={{ width: 52 * btnScale, height: 52 * btnScale, fontSize: 10 * btnScale, bottom: '32%', [isLeftHanded ? 'left' : 'right']: '5%' }}
              onTouchStart={(e) => { e.preventDefault(); engineRef.current?.setVirtualInput({ sprint: true }); }}
              onTouchEnd={() => engineRef.current?.setVirtualInput({ sprint: false })}
            >
              Run
            </button>
            <button
              className="touch-btn ego"
              style={{ width: 56 * btnScale, height: 56 * btnScale, fontSize: 11 * btnScale, bottom: '28%', [isLeftHanded ? 'left' : 'right']: '27%' }}
              onTouchStart={(e) => { e.preventDefault(); engineRef.current?.triggerAbility(); }}
              onClick={() => engineRef.current?.triggerAbility()}
            >
              Ego
            </button>
            {mobileCfg.showCurveButton && (
              <button
                className="touch-btn pass"
                style={{ width: 48 * btnScale, height: 48 * btnScale, fontSize: 10 * btnScale, bottom: '47%', [isLeftHanded ? 'left' : 'right']: '11%' }}
                onTouchStart={(e) => { e.preventDefault(); engineRef.current?.triggerShoot(true); }}
                onClick={() => engineRef.current?.triggerShoot(true)}
              >
                Curve
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
