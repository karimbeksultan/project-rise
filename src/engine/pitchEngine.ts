import { AbilityDef, KeyMoment, MomentOutcome, Player } from '../types/game';
import { getAbilityById } from '../data/abilities';
import { clamp, lerp } from './math';
import { soundEngine } from './audio';

export interface VirtualInputState {
  moveX: number; // -1..1
  moveY: number; // -1..1 (positive = forward toward goal)
  sprint: boolean;
  shoot: boolean;
  pass: boolean;
  dribble: boolean;
  ability: boolean;
  curve: boolean;
}

export interface HudSnapshot {
  timeLeft: number;
  stamina: number;
  abilityCooldown: number;
  abilityMaxCooldown: number;
  abilityActive: boolean;
  abilityName: string;
  shotPower: number;
  phase: 'play' | 'resolved';
  banner: string;
  subBanner: string;
  hasBall: boolean;
}

interface Defender {
  x: number;
  y: number;
  speed: number;
  role: string;
  stunTimer: number;
}

interface Teammate {
  x: number;
  y: number;
  vx: number;
  vy: number;
  role: string;
  hasBall: boolean;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  color: string;
  size: number;
}

const GOAL_Y = 60;
const GOAL_HALF_W = 4.6;
const GOAL_H = 2.75;
const PITCH_HALF_W = 24;

export class PitchEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private moment: KeyMoment;
  private player: Player;
  private invincibility: boolean;
  private infiniteStamina: boolean;
  private graphics: 'low' | 'medium' | 'high';
  private onFinish: (outcome: MomentOutcome) => void;
  private onHud: (hud: HudSnapshot) => void;

  private rafId: number | null = null;
  private lastTs = 0;
  private paused = false;
  private finished = false;
  private resolveTimer = 0;
  private pendingOutcome: MomentOutcome | null = null;

  // Entities
  private px = 0;
  private py = 28;
  private pFacing = 0;
  private stamina = 100;
  private dribbleCooldown = 0;
  private dribbleBurst = 0;
  private ability: AbilityDef;
  private abilityLevel = 1;
  private abilityCooldown = 0;
  private abilityActiveTimer = 0;

  private bx = 0;
  private by = 30;
  private bz = 0;
  private bvx = 0;
  private bvy = 0;
  private bvz = 0;
  private bCurve = 0;
  private ballOwner: 'player' | 'teammate' | 'free' | 'gk' = 'player';
  private ballTrail: Array<{ x: number; y: number; z: number }> = [];

  private gkx = 0;
  private gky = 58.2;
  private gkDive = 0;

  private defenders: Defender[] = [];
  private teammates: Teammate[] = [];
  private particles: Particle[] = [];

  // Camera & Juice
  private camX = 0;
  private camY = 18;
  private shake = 0;
  private timeLeft = 14;
  private banner = '';
  private subBanner = '';

  // Shot charge & aim
  private aimX = 0; // -1..1 across goal
  private aimDir = 1;
  private shotPower = 0;
  private shotCharging = false;

  // Input
  private keys = new Set<string>();
  private virtualInput: VirtualInputState = {
    moveX: 0, moveY: 0, sprint: false, shoot: false, pass: false, dribble: false, ability: false, curve: false,
  };
  private prevVirtualShoot = false;
  private prevVirtualPass = false;
  private prevVirtualDribble = false;
  private prevVirtualAbility = false;

  private hudTick = 0;

  constructor(
    canvas: HTMLCanvasElement,
    moment: KeyMoment,
    player: Player,
    opts: {
      invincibility: boolean;
      infiniteStamina: boolean;
      graphics: 'low' | 'medium' | 'high';
      onFinish: (outcome: MomentOutcome) => void;
      onHud: (hud: HudSnapshot) => void;
    }
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.moment = moment;
    this.player = player;
    this.invincibility = opts.invincibility;
    this.infiniteStamina = opts.infiniteStamina;
    this.graphics = opts.graphics;
    this.onFinish = opts.onFinish;
    this.onHud = opts.onHud;

    const abDef = getAbilityById(player.equippedAbilityId) ?? getAbilityById('egoist_puzzle')!;
    this.ability = abDef;
    const owned = player.unlockedAbilities.find((u) => u.id === abDef.id);
    this.abilityLevel = owned?.level ?? 1;

    this.resetMoment();
    this.bindKeyboard();
  }

  private resetMoment() {
    const m = this.moment;
    this.px = m.playerStart.x;
    this.py = m.playerStart.y;
    this.bx = m.ballStart.x;
    this.by = m.ballStart.y;
    this.bz = 0;
    this.bvx = 0;
    this.bvy = 0;
    this.bvz = 0;
    this.bCurve = 0;
    this.gkx = m.gkStart.x;
    this.gky = m.gkStart.y;
    this.gkDive = 0;
    this.ballOwner = 'player';
    this.timeLeft = m.timeLimitSec;
    this.camX = this.px;
    this.camY = this.py - 10;
    this.defenders = m.defenders.map((d) => ({ ...d, stunTimer: 0 }));
    this.teammates = m.teammates.map((t) => ({ ...t, vx: 0, vy: 1.5, hasBall: false }));
    this.particles = [];
    this.ballTrail = [];
    soundEngine.playWhistle();
  }

  public start() {
    this.lastTs = performance.now();
    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
      this.lastTs = ts;
      if (!this.paused) {
        this.update(dt);
        this.render();
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public setPaused(p: boolean) {
    this.paused = p;
  }

  public setVirtualInput(input: Partial<VirtualInputState>) {
    this.virtualInput = { ...this.virtualInput, ...input };
  }

  public triggerShoot(curve = false) {
    if (this.finished) return;
    if (this.ballOwner === 'player' || this.moment.isSetPiece) {
      this.executeShot(curve ? 0.9 : 0, Math.max(0.76, this.shotPower || 0.85));
    }
  }

  public triggerPass() {
    if (!this.finished && this.ballOwner === 'player' && !this.moment.isSetPiece) {
      this.executePass();
    }
  }

  public triggerDribble() {
    if (!this.finished && this.dribbleCooldown <= 0 && !this.moment.isSetPiece) {
      this.executeDribbleMove();
    }
  }

  public triggerAbility() {
    if (!this.finished && this.abilityCooldown <= 0) {
      this.activateAbility();
    }
  }

  public destroy() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
  }

  private bindKeyboard() {
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'w', 'a', 's', 'd', 'j', 'k', 'l', 'shift'].includes(k)) {
      e.preventDefault();
    }
    const already = this.keys.has(k);
    this.keys.add(k);
    if (already || this.finished) return;

    if (k === 'j') {
      if (this.moment.isSetPiece) {
        this.shotCharging = true;
      } else if (this.ballOwner === 'player') {
        this.shotCharging = true;
        this.shotPower = 0.55;
      }
    } else if (k === 'k') {
      this.triggerPass();
    } else if (k === 'l') {
      this.triggerDribble();
    } else if (k === 'shift') {
      this.triggerAbility();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    this.keys.delete(k);
    if (k === 'j' && this.shotCharging && !this.finished) {
      this.shotCharging = false;
      this.executeShot(this.virtualInput.curve ? 0.85 : 0, Math.max(0.65, this.shotPower));
      this.shotPower = 0;
    }
  };

  private activateAbility() {
    this.abilityActiveTimer = 5.5 + this.abilityLevel * 0.6;
    this.abilityCooldown = Math.max(5, this.ability.cooldownSec - this.abilityLevel * 0.6);
    this.shake = 0.35;
    soundEngine.playAbility();
    this.spawnBurst(this.px, this.py, 0.8, this.ability.fxColor, 20);

    // Immediate stun burst for dribble/feint abilities
    if (this.ability.id === 'ankle_breaker' || this.ability.id === 'god_perfect_dribbling') {
      for (const d of this.defenders) {
        const dist = Math.hypot(d.x - this.px, d.y - this.py);
        if (dist < 10) d.stunTimer = 2.4;
      }
    }
  }

  private executeDribbleMove() {
    const moveX = this.getMoveX();
    const dashDir = Math.abs(moveX) > 0.2 ? Math.sign(moveX) : (this.px >= 0 ? -1 : 1);
    this.px = clamp(this.px + dashDir * 2.2, -PITCH_HALF_W + 2, PITCH_HALF_W - 2);
    this.py = Math.min(GOAL_Y - 3, this.py + 1.2);
    this.dribbleBurst = 0.5;
    this.dribbleCooldown = this.abilityActiveTimer > 0 ? 1.0 : 2.1;
    this.stamina = Math.max(0, this.stamina - (this.infiniteStamina ? 0 : 12));
    soundEngine.playKick(0.45);
    this.spawnBurst(this.px, this.py, 0.2, '#00d98b', 10);

    for (const d of this.defenders) {
      if (Math.hypot(d.x - this.px, d.y - this.py) < 4.5) {
        d.stunTimer = 1.1;
      }
    }
  }

  private executePass() {
    if (this.teammates.length === 0) return;
    // Choose best forward teammate
    const best = this.teammates.reduce((a, b) => (b.y > a.y ? b : a));
    const dx = best.x - this.bx;
    const dy = best.y + 3.2 - this.by;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = 26 + (this.player.attributes.shortPassing / 100) * 10;
    this.bvx = (dx / dist) * speed;
    this.bvy = (dy / dist) * speed;
    this.bvz = 1.2;
    this.ballOwner = 'free';
    this.bCurve = 0;
    soundEngine.playKick(0.55);
    this.spawnBurst(this.bx, this.by, 0.3, '#38bdf8', 8);

    // Teammate takes a first-time shot after receiving
    setTimeout(() => {
      if (this.finished) return;
      best.hasBall = true;
      const distGoal = Math.hypot(0 - best.x, GOAL_Y - best.y);
      const finishProb = clamp(0.42 + (this.player.attributes.vision / 220) + (this.abilityActiveTimer > 0 ? 0.2 : 0), 0.35, 0.9);
      const scored = Math.random() < finishProb && distGoal < 28;
      if (scored) {
        this.bvx = ((Math.random() < 0.5 ? -3.1 : 3.1) - best.x) * 2.2;
        this.bvy = (GOAL_Y - best.y) * 2.2;
        this.bvz = 3.2;
        soundEngine.playKick(0.9);
        this.resolveMoment('assist', 'ASSIST! WHAT A PASS!', `Clinical link-up play with your ${best.role}.`);
      } else {
        this.resolveMoment('key_pass', 'KEY PASS!', 'Created a dangerous chance for your teammate.');
      }
    }, 520);
  }

  private executeShot(extraCurve = 0, power = 0.85) {
    const attrs = this.player.attributes;
    const abActive = this.abilityActiveTimer > 0;
    const isPower = abActive && (this.ability.id === 'power_shot' || this.ability.id === 'god_unstoppable_finish');
    const isCurve = extraCurve > 0 || (abActive && this.ability.id === 'curve_shot');
    const isPredator = abActive && (this.ability.id === 'predator_eye' || this.ability.id === 'god_predator_instinct');

    let targetX = this.moment.isSetPiece
      ? this.aimX * (GOAL_HALF_W - 0.5)
      : clamp(this.aimX * 4.4 + this.getMoveX() * 2.2, -GOAL_HALF_W + 0.3, GOAL_HALF_W - 0.3);

    // Slight inaccuracy if low finishing & no ability
    const accError = abActive || this.invincibility
      ? 0.2
      : ((100 - attrs.finishing) / 100) * 1.45;
    targetX += (Math.random() * 2 - 1) * accError;

    // Predator eye auto-targets open corner
    if (isPredator) {
      targetX = this.gkx >= 0 ? -3.4 : 3.4;
    }

    const dx = targetX - this.bx;
    const dy = GOAL_Y - this.by;
    const dist = Math.hypot(dx, dy) || 1;
    const speed = (28 + (attrs.shotPower / 100) * 14 + power * 10) * (isPower ? 1.38 : 1.0);

    this.bvx = (dx / dist) * speed;
    this.bvy = (dy / dist) * speed;
    this.bvz = clamp(3.4 + dist * 0.085 + (this.moment.type === 'free_kick' ? 3.2 : 0), 2.5, 9.2);
    this.bCurve = isCurve ? (targetX >= 0 ? -7.5 : 7.5) : 0;
    this.ballOwner = 'free';
    this.shake = isPower ? 0.55 : 0.25;
    soundEngine.playKick(isPower ? 1.15 : 0.85);
    this.spawnBurst(this.bx, this.by, 0.3, isPower ? '#f43f5e' : '#f5b942', isPower ? 18 : 10);
  }

  private getMoveX(): number {
    let x = this.virtualInput.moveX;
    if (this.keys.has('a') || this.keys.has('arrowleft')) x -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) x += 1;
    return clamp(x, -1, 1);
  }

  private getMoveY(): number {
    let y = this.virtualInput.moveY;
    if (this.keys.has('w') || this.keys.has('arrowup')) y += 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) y -= 1;
    return clamp(y, -1, 1);
  }

  private update(dt: number) {
    // Handle virtual button edge triggers
    if (this.virtualInput.shoot && !this.prevVirtualShoot) this.triggerShoot(this.virtualInput.curve);
    if (this.virtualInput.pass && !this.prevVirtualPass) this.triggerPass();
    if (this.virtualInput.dribble && !this.prevVirtualDribble) this.triggerDribble();
    if (this.virtualInput.ability && !this.prevVirtualAbility) this.triggerAbility();
    this.prevVirtualShoot = this.virtualInput.shoot;
    this.prevVirtualPass = this.virtualInput.pass;
    this.prevVirtualDribble = this.virtualInput.dribble;
    this.prevVirtualAbility = this.virtualInput.ability;

    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.8);
    if (this.abilityCooldown > 0) this.abilityCooldown = Math.max(0, this.abilityCooldown - dt);
    if (this.abilityActiveTimer > 0) this.abilityActiveTimer = Math.max(0, this.abilityActiveTimer - dt);
    if (this.dribbleCooldown > 0) this.dribbleCooldown = Math.max(0, this.dribbleCooldown - dt);
    if (this.dribbleBurst > 0) this.dribbleBurst = Math.max(0, this.dribbleBurst - dt);

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z = Math.max(0, p.z + p.vz * dt);
      p.vz -= 12 * dt;
      p.life -= dt * 1.6;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    if (this.finished) {
      this.resolveTimer -= dt;
      if (this.resolveTimer <= 0 && this.pendingOutcome) {
        const out = this.pendingOutcome;
        this.pendingOutcome = null;
        this.onFinish(out);
      }
      this.emitHud();
      return;
    }

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.resolveMoment('timeout', 'TIME UP!', 'Opportunity slipped away before the shot.');
      return;
    }

    if (this.shotCharging) {
      this.shotPower = clamp(this.shotPower + dt * 0.95, 0.35, 1.0);
    }

    // Oscillate/control aim reticle
    if (this.moment.isSetPiece) {
      const mx = this.getMoveX();
      if (Math.abs(mx) > 0.1) this.aimX = clamp(this.aimX + mx * dt * 1.45, -1, 1);
      else {
        this.aimX += this.aimDir * dt * 0.65;
        if (Math.abs(this.aimX) >= 0.92) this.aimDir *= -1;
      }
    } else {
      this.aimX = lerp(this.aimX, clamp(this.getMoveX() * 0.85, -0.95, 0.95), dt * 4);
    }

    // Player Movement
    if (!this.moment.isSetPiece) {
      const mx = this.getMoveX();
      const my = this.getMoveY();
      const sprinting = (this.keys.has(' ') || this.virtualInput.sprint) && this.stamina > 6;
      const baseSpd = 8.4 + (this.player.attributes.sprintSpeed / 100) * 4.5;
      const flowMult = this.abilityActiveTimer > 0 ? 1.3 : 1.0;
      const burstMult = this.dribbleBurst > 0 ? 1.35 : 1.0;
      const spd = baseSpd * (sprinting ? 1.35 : 1.0) * flowMult * burstMult;

      if (Math.hypot(mx, my) > 0.05) {
        const len = Math.hypot(mx, my);
        this.px = clamp(this.px + (mx / len) * spd * dt, -PITCH_HALF_W + 1.5, PITCH_HALF_W - 1.5);
        this.py = clamp(this.py + (my / len) * spd * dt, 10, GOAL_Y - 1.5);
        this.pFacing = Math.atan2(mx, my);
        if (sprinting && !this.infiniteStamina) this.stamina = Math.max(0, this.stamina - dt * 22);
      } else if (!this.infiniteStamina) {
        this.stamina = Math.min(100, this.stamina + dt * 16);
      }
    }

    // Ball follows player if owned
    if (this.ballOwner === 'player') {
      this.bx = lerp(this.bx, this.px + Math.sin(this.pFacing) * 0.7, dt * 18);
      this.by = lerp(this.by, this.py + 1.35, dt * 18);
      this.bz = Math.abs(Math.sin(performance.now() * 0.01)) * 0.14;
    } else if (this.ballOwner === 'free') {
      // Ball flight physics
      this.bvx += this.bCurve * dt;
      this.bx += this.bvx * dt;
      this.by += this.bvy * dt;
      this.bz += this.bvz * dt;
      this.bvz -= 13.5 * dt;
      if (this.bz < 0) {
        this.bz = 0;
        this.bvz = Math.abs(this.bvz) * 0.45;
      }

      this.ballTrail.push({ x: this.bx, y: this.by, z: this.bz });
      if (this.ballTrail.length > 14) this.ballTrail.shift();

      // Check goal line
      if (this.by >= GOAL_Y) {
        const insideX = Math.abs(this.bx) <= GOAL_HALF_W;
        const insideZ = this.bz <= GOAL_H;
        const gkReach = Math.abs(this.bx - this.gkx) < (this.abilityActiveTimer > 0 ? 1.05 : 1.55) && this.bz < 2.2;

        if (insideX && insideZ && (!gkReach || this.invincibility)) {
          this.resolveMoment('goal', 'GOOOAAAL!!', `${this.player.lastName} buries it past the keeper!`);
        } else if (insideX && gkReach) {
          soundEngine.playSave();
          this.resolveMoment('saved', 'SAVED!', 'The goalkeeper stretched out to deny you.');
        } else {
          this.resolveMoment('missed', 'WIDE / OVER!', 'Inches off target — keep composure.');
        }
        return;
      }
    }

    // Defenders AI
    const slowMult = this.abilityActiveTimer > 0 && ['egoist_puzzle', 'meta_vision', 'god_genius_vision'].includes(this.ability.id) ? 0.52 : 1.0;
    for (const d of this.defenders) {
      if (d.stunTimer > 0) {
        d.stunTimer -= dt;
        continue;
      }
      if (this.moment.isSetPiece) continue;
      const dx = this.px - d.x;
      const dy = this.py - d.y;
      const dist = Math.hypot(dx, dy) || 1;
      const dSpd = d.speed * (0.72 + this.moment.difficulty * 0.08) * slowMult;
      if (dist < 22) {
        d.x += (dx / dist) * dSpd * dt;
        d.y += (dy / dist) * dSpd * dt;
      }
      if (this.ballOwner === 'player' && dist < 1.35 && this.dribbleBurst <= 0 && !this.invincibility) {
        soundEngine.playSave();
        this.resolveMoment('tackled', 'DISPOSSESSED!', 'Defender closed down the space and won the ball.');
        return;
      }
    }

    // Teammates run forward
    for (const t of this.teammates) {
      if (!this.moment.isSetPiece) {
        t.y = Math.min(GOAL_Y - 5, t.y + t.vy * dt);
      }
    }

    // Goalkeeper AI
    const trackX = this.ballOwner === 'free' ? this.bx : this.px * 0.55;
    const gkSpd = (3.1 + this.moment.difficulty * 0.5) * (this.abilityActiveTimer > 0 ? 0.7 : 1.0);
    this.gkx = lerp(this.gkx, clamp(trackX, -GOAL_HALF_W + 0.9, GOAL_HALF_W - 0.9), dt * gkSpd * 0.65);
    this.gkDive = clamp((trackX - this.gkx) * 0.4, -1, 1);

    // Camera smoothly follows behind the player
    this.camX = lerp(this.camX, this.px * 0.65, dt * 5);
    this.camY = lerp(this.camY, this.py - 11.5, dt * 5);

    this.hudTick += dt;
    if (this.hudTick >= 0.05) {
      this.hudTick = 0;
      this.emitHud();
    }
  }

  private resolveMoment(result: MomentOutcome['result'], banner: string, subBanner: string) {
    if (this.finished) return;
    this.finished = true;
    this.banner = banner;
    this.subBanner = subBanner;
    this.resolveTimer = 1.65;

    if (result === 'goal' || result === 'assist') {
      soundEngine.playGoal();
      this.shake = 0.65;
      this.spawnBurst(this.bx, GOAL_Y, 1.5, '#00d98b', 36);
      this.spawnBurst(this.bx, GOAL_Y, 1.8, '#f5b942', 24);
    }

    const ratingMap: Record<MomentOutcome['result'], number> = {
      goal: 0.9,
      assist: 0.7,
      recovered: 0.4,
      key_pass: 0.35,
      saved: 0.05,
      missed: -0.25,
      tackled: -0.35,
      timeout: -0.3,
    };
    const xpMap: Record<MomentOutcome['result'], number> = {
      goal: 170, assist: 135, recovered: 85, key_pass: 75, saved: 35, missed: 20, tackled: 15, timeout: 10,
    };
    const egoMap: Record<MomentOutcome['result'], number> = {
      goal: 8, assist: 5, recovered: 3, key_pass: 2, saved: 1, missed: 0, tackled: -1, timeout: 0,
    };

    this.pendingOutcome = {
      momentId: this.moment.id,
      type: this.moment.type,
      title: this.moment.title,
      result,
      ratingDelta: ratingMap[result],
      xpEarned: xpMap[result],
      egoEarned: egoMap[result],
      summary: subBanner,
    };
    this.emitHud();
  }

  private spawnBurst(x: number, y: number, z: number, color: string, count: number) {
    const mult = this.graphics === 'low' ? 0.4 : this.graphics === 'medium' ? 0.75 : 1;
    for (let i = 0; i < Math.round(count * mult); i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 8;
      this.particles.push({
        x, y, z,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd * 0.6,
        vz: 2 + Math.random() * 6,
        life: 0.7 + Math.random() * 0.5,
        color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  private emitHud() {
    this.onHud({
      timeLeft: Math.max(0, this.timeLeft),
      stamina: this.stamina,
      abilityCooldown: this.abilityCooldown,
      abilityMaxCooldown: this.ability.cooldownSec,
      abilityActive: this.abilityActiveTimer > 0,
      abilityName: this.ability.name,
      shotPower: this.shotPower,
      phase: this.finished ? 'resolved' : 'play',
      banner: this.banner,
      subBanner: this.subBanner,
      hasBall: this.ballOwner === 'player',
    });
  }

  // 2.5D Perspective Projection (Behind-the-player camera)
  private project(wx: number, wy: number, wz = 0): { sx: number; sy: number; scale: number } | null {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const relY = wy - this.camY;
    if (relY <= 1.2) return null;
    const relX = wx - this.camX;
    const camZ = 4.6;
    const fov = w * 0.66;
    const scale = fov / relY;
    const sx = w / 2 + relX * scale;
    const horizon = h * 0.30;
    const sy = horizon + (camZ - wz) * scale;
    return { sx, sy, scale };
  }

  private render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const horizon = h * 0.30;

    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake * 14, (Math.random() - 0.5) * this.shake * 14);
    }

    // 1. Night Stadium Sky & Floodlights
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, '#050a14');
    sky.addColorStop(0.6, '#0c1c2e');
    sky.addColorStop(1, '#122938');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizon + 4);

    // Crowd Stand tier
    ctx.fillStyle = '#09101a';
    ctx.fillRect(0, horizon - h * 0.14, w, h * 0.14);
    if (this.graphics !== 'low') {
      for (let i = 0; i < 65; i++) {
        const cx = ((i * 73) % w);
        const cy = horizon - 8 - ((i * 29) % Math.max(10, Math.round(h * 0.1)));
        ctx.fillStyle = i % 5 === 0 ? 'rgba(56,189,248,0.28)' : i % 3 === 0 ? 'rgba(241,245,249,0.18)' : 'rgba(0,217,139,0.16)';
        ctx.fillRect(cx, cy, 4, 4);
      }
    }

    // Stadium floodlight cones
    const drawLight = (lx: number) => {
      const grad = ctx.createRadialGradient(lx, horizon * 0.25, 4, lx, horizon * 0.25, w * 0.22);
      grad.addColorStop(0, 'rgba(220,245,255,0.45)');
      grad.addColorStop(1, 'rgba(220,245,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(lx, horizon * 0.25, w * 0.22, 0, Math.PI * 2);
      ctx.fill();
    };
    drawLight(w * 0.14);
    drawLight(w * 0.86);

    // 2. Pitch Turf with Perspective Stripes
    ctx.fillStyle = '#0d4a2d';
    ctx.fillRect(0, horizon, w, h - horizon);

    for (let y = 10; y < 66; y += 5) {
      const p1 = this.project(-PITCH_HALF_W, y);
      const p2 = this.project(PITCH_HALF_W, y);
      const p3 = this.project(PITCH_HALF_W, y + 5);
      const p4 = this.project(-PITCH_HALF_W, y + 5);
      if (!p1 || !p2 || !p3 || !p4) continue;
      ctx.fillStyle = (Math.floor(y / 5) % 2 === 0) ? '#11613b' : '#0d5131';
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.lineTo(p3.sx, p3.sy);
      ctx.lineTo(p4.sx, p4.sy);
      ctx.closePath();
      ctx.fill();
    }

    // Pitch Lines (Goal line, Penalty Box, 6-yd box)
    ctx.strokeStyle = 'rgba(255,255,255,0.68)';
    ctx.lineWidth = 2;
    this.drawLine(-PITCH_HALF_W, GOAL_Y, PITCH_HALF_W, GOAL_Y);
    this.drawLine(-16.5, GOAL_Y, -16.5, GOAL_Y - 16.5);
    this.drawLine(16.5, GOAL_Y, 16.5, GOAL_Y - 16.5);
    this.drawLine(-16.5, GOAL_Y - 16.5, 16.5, GOAL_Y - 16.5);
    this.drawLine(-8.5, GOAL_Y, -8.5, GOAL_Y - 5.5);
    this.drawLine(8.5, GOAL_Y, 8.5, GOAL_Y - 5.5);
    this.drawLine(-8.5, GOAL_Y - 5.5, 8.5, GOAL_Y - 5.5);

    // 3. Blue Lock Egoist Puzzle / Meta Vision Overlay
    if (this.abilityActiveTimer > 0) {
      ctx.save();
      ctx.strokeStyle = this.ability.fxColor;
      ctx.globalAlpha = 0.38;
      ctx.lineWidth = 2;
      for (let gx = -12; gx <= 12; gx += 4) {
        this.drawLine(this.px, this.py, gx, GOAL_Y);
      }
      // Subtle tint
      ctx.fillStyle = this.ability.fxColor;
      ctx.globalAlpha = 0.08;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 4. Goalposts & Net
    this.drawGoal();

    // 5. Aim Reticle on Goal (for set pieces or Predator Eye)
    if (this.moment.isSetPiece || (this.abilityActiveTimer > 0 && ['predator_eye', 'god_predator_instinct'].includes(this.ability.id))) {
      const targetX = this.moment.isSetPiece ? this.aimX * (GOAL_HALF_W - 0.5) : (this.gkx >= 0 ? -3.4 : 3.4);
      const rp = this.project(targetX, GOAL_Y, 1.5);
      if (rp) {
        ctx.save();
        ctx.strokeStyle = this.abilityActiveTimer > 0 ? '#f43f5e' : '#38bdf8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(rp.sx, rp.sy, Math.max(10, rp.scale * 0.7), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 6. Depth-sorted Entities (Defenders, Teammates, GK, Player, Ball)
    const drawList: Array<{ y: number; draw: () => void }> = [];

    // Goalkeeper
    drawList.push({
      y: this.gky,
      draw: () => this.drawCharacter(this.gkx, this.gky, '#f59e0b', '#111827', '1', false, this.gkDive),
    });

    for (const d of this.defenders) {
      drawList.push({
        y: d.y,
        draw: () => this.drawCharacter(d.x, d.y, this.moment.defendingTeamColor, '#1f2937', d.role === 'WALL' ? '4' : '5', false, 0, d.stunTimer > 0),
      });
    }

    for (const t of this.teammates) {
      drawList.push({
        y: t.y,
        draw: () => this.drawCharacter(t.x, t.y, this.moment.attackingTeamColor, '#ffffff', '10', true, 0, false),
      });
    }

    // Main Player (Back clearly visible!)
    drawList.push({
      y: this.py,
      draw: () => this.drawCharacter(
        this.px,
        this.py,
        this.moment.attackingTeamColor,
        '#f8fafc',
        String(this.player.shirtNumber),
        true,
        this.getMoveX() * 0.35,
        false,
        this.abilityActiveTimer > 0 ? this.ability.fxColor : undefined
      ),
    });

    // Ball
    drawList.push({
      y: this.by,
      draw: () => this.drawBall(),
    });

    drawList.sort((a, b) => b.y - a.y);
    for (const item of drawList) item.draw();

    // 7. Particles
    for (const p of this.particles) {
      const pp = this.project(p.x, p.y, p.z);
      if (!pp) continue;
      ctx.save();
      ctx.globalAlpha = clamp(p.life, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(pp.sx, pp.sy, Math.max(1.5, p.size * (pp.scale / 22)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawLine(x1: number, y1: number, x2: number, y2: number) {
    const a = this.project(x1, y1, 0);
    const b = this.project(x2, y2, 0);
    if (!a || !b) return;
    this.ctx.beginPath();
    this.ctx.moveTo(a.sx, a.sy);
    this.ctx.lineTo(b.sx, b.sy);
    this.ctx.stroke();
  }

  private drawGoal() {
    const ctx = this.ctx;
    const bl = this.project(-GOAL_HALF_W, GOAL_Y, 0);
    const br = this.project(GOAL_HALF_W, GOAL_Y, 0);
    const tl = this.project(-GOAL_HALF_W, GOAL_Y, GOAL_H);
    const tr = this.project(GOAL_HALF_W, GOAL_Y, GOAL_H);
    if (!bl || !br || !tl || !tr) return;

    // Net backdrop
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath();
    ctx.moveTo(bl.sx, bl.sy);
    ctx.lineTo(tl.sx, tl.sy);
    ctx.lineTo(tr.sx, tr.sy);
    ctx.lineTo(br.sx, br.sy);
    ctx.closePath();
    ctx.fill();

    // Net mesh lines
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 10; i++) {
      const t = i / 10;
      const nx = lerp(bl.sx, br.sx, t);
      ctx.beginPath();
      ctx.moveTo(nx, bl.sy);
      ctx.lineTo(nx, tl.sy);
      ctx.stroke();
    }
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      const ny = lerp(bl.sy, tl.sy, t);
      ctx.beginPath();
      ctx.moveTo(bl.sx, ny);
      ctx.lineTo(br.sx, ny);
      ctx.stroke();
    }

    // Thick white goalposts
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(3, bl.scale * 0.14);
    ctx.beginPath();
    ctx.moveTo(bl.sx, bl.sy);
    ctx.lineTo(tl.sx, tl.sy);
    ctx.lineTo(tr.sx, tr.sy);
    ctx.lineTo(br.sx, br.sy);
    ctx.stroke();
  }

  private drawCharacter(
    x: number,
    y: number,
    kitColor: string,
    accentColor: string,
    num: string,
    showBack: boolean,
    tilt = 0,
    stunned = false,
    auraColor?: string
  ) {
    const p = this.project(x, y, 0);
    if (!p) return;
    const ctx = this.ctx;
    const s = p.scale;

    ctx.save();
    ctx.translate(p.sx, p.sy);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 0.45, s * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Flow State / Ability Aura
    if (auraColor) {
      const g = ctx.createRadialGradient(0, -s * 0.85, s * 0.1, 0, -s * 0.85, s * 1.15);
      g.addColorStop(0, auraColor + '99');
      g.addColorStop(1, auraColor + '00');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -s * 0.85, s * 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.rotate(tilt * 0.25);

    // Legs & Boots
    const stride = showBack ? Math.sin(performance.now() * 0.012) * s * 0.08 : 0;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-s * 0.22, -s * 0.62 + stride, s * 0.16, s * 0.52);
    ctx.fillRect(s * 0.06, -s * 0.62 - stride, s * 0.16, s * 0.52);
    ctx.fillStyle = showBack ? this.player.appearance.bootColor : '#111827';
    ctx.fillRect(-s * 0.23, -s * 0.12 + stride, s * 0.18, s * 0.11);
    ctx.fillRect(s * 0.05, -s * 0.12 - stride, s * 0.18, s * 0.11);

    // Shorts
    ctx.fillStyle = showBack ? '#0f172a' : accentColor;
    ctx.fillRect(-s * 0.27, -s * 0.82, s * 0.54, s * 0.26);

    // Torso / Jersey
    ctx.fillStyle = kitColor;
    ctx.beginPath();
    ctx.roundRect(-s * 0.34, -s * 1.46, s * 0.68, s * 0.68, s * 0.12);
    ctx.fill();

    // Jersey Number on Back
    if (s > 10) {
      ctx.fillStyle = kitColor.toLowerCase() === '#f8fafc' || kitColor.toLowerCase() === '#ffffff' || kitColor.toLowerCase() === '#facc15'
        ? '#0f172a'
        : '#ffffff';
      ctx.font = `800 ${Math.max(8, Math.round(s * 0.36))}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(num, 0, -s * 1.1);
    }

    // Head (Hair visible from behind for player)
    ctx.fillStyle = showBack ? this.player.appearance.skinTone : '#e0ac69';
    ctx.beginPath();
    ctx.arc(0, -s * 1.68, s * 0.23, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = showBack ? this.player.appearance.hairColor : '#1f2937';
    ctx.beginPath();
    ctx.arc(0, -s * 1.72, s * 0.22, showBack ? 0 : Math.PI, showBack ? Math.PI * 2 : 0);
    ctx.fill();

    // Stunned indicator
    if (stunned) {
      ctx.fillStyle = '#facc15';
      ctx.font = `700 ${Math.max(10, Math.round(s * 0.34))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('★', 0, -s * 2.15);
    }

    ctx.restore();
  }

  private drawBall() {
    const ctx = this.ctx;
    // Trail
    for (let i = 0; i < this.ballTrail.length; i++) {
      const tr = this.ballTrail[i];
      const tp = this.project(tr.x, tr.y, tr.z);
      if (!tp) continue;
      ctx.fillStyle = this.abilityActiveTimer > 0 ? this.ability.fxColor : '#ffffff';
      ctx.globalAlpha = (i / this.ballTrail.length) * 0.38;
      ctx.beginPath();
      ctx.arc(tp.sx, tp.sy, Math.max(2, tp.scale * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const ground = this.project(this.bx, this.by, 0);
    const ball = this.project(this.bx, this.by, this.bz);
    if (!ball) return;

    if (ground) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(ground.sx, ground.sy, Math.max(2, ground.scale * 0.17), Math.max(1, ground.scale * 0.07), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const r = Math.max(3.5, ball.scale * 0.18);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(ball.sx, ball.sy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1, r * 0.22);
    ctx.stroke();
  }
}
