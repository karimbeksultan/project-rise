import { PlayerAttributes, Position } from '../types/game';

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function randBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function randInt(min: number, max: number): number {
  return Math.floor(randBetween(min, max + 0.9999));
}

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function createSeededRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function calculateOverall(attrs: PlayerAttributes, position: Position): number {
  const weights: Record<Position, Array<[keyof PlayerAttributes, number]>> = {
    ST: [
      ['finishing', 0.18], ['positioning', 0.12], ['shotPower', 0.1], ['sprintSpeed', 0.08],
      ['acceleration', 0.07], ['ballControl', 0.08], ['dribbling', 0.07], ['composure', 0.07],
      ['reactions', 0.06], ['volleys', 0.05], ['strength', 0.05], ['heading' as keyof PlayerAttributes, 0], ['firstTouch', 0.07],
    ],
    CF: [
      ['finishing', 0.14], ['positioning', 0.11], ['shortPassing', 0.1], ['ballControl', 0.1],
      ['dribbling', 0.1], ['vision', 0.08], ['acceleration', 0.07], ['composure', 0.07],
      ['firstTouch', 0.07], ['shotPower', 0.06], ['reactions', 0.05], ['longShots', 0.05],
    ],
    LW: [
      ['acceleration', 0.12], ['sprintSpeed', 0.12], ['dribbling', 0.14], ['ballControl', 0.1],
      ['crossing', 0.09], ['finishing', 0.09], ['agility', 0.08], ['shortPassing', 0.07],
      ['curve', 0.06], ['positioning', 0.06], ['firstTouch', 0.07],
    ],
    RW: [
      ['acceleration', 0.12], ['sprintSpeed', 0.12], ['dribbling', 0.14], ['ballControl', 0.1],
      ['crossing', 0.09], ['finishing', 0.09], ['agility', 0.08], ['shortPassing', 0.07],
      ['curve', 0.06], ['positioning', 0.06], ['firstTouch', 0.07],
    ],
    CAM: [
      ['vision', 0.14], ['shortPassing', 0.14], ['ballControl', 0.12], ['dribbling', 0.11],
      ['firstTouch', 0.09], ['longPassing', 0.07], ['finishing', 0.07], ['longShots', 0.06],
      ['decisionMaking', 0.07], ['composure', 0.07], ['agility', 0.06],
    ],
  };

  let sum = 0;
  let wSum = 0;
  for (const [key, weight] of weights[position]) {
    if (weight <= 0) continue;
    const val = attrs[key] ?? 60;
    sum += val * weight;
    wSum += weight;
  }
  return clamp(Math.round(sum / (wSum || 1)), 40, 99);
}

export function formatMoney(amountEur: number): string {
  if (amountEur >= 1_000_000) return `€${(amountEur / 1_000_000).toFixed(2)}M`;
  if (amountEur >= 1_000) return `€${Math.round(amountEur / 1_000)}K`;
  return `€${Math.round(amountEur)}`;
}

export function formatWage(weeklyEur: number): string {
  if (weeklyEur >= 1_000_000) return `€${(weeklyEur / 1_000_000).toFixed(2)}M/wk`;
  if (weeklyEur >= 1_000) return `€${Math.round(weeklyEur / 1_000)}K/wk`;
  return `€${Math.round(weeklyEur)}/wk`;
}

export function getOvrTierClass(ovr: number): string {
  if (ovr >= 94) return 'tier-god';
  if (ovr >= 86) return 'tier-elite';
  if (ovr >= 75) return 'tier-gold';
  return '';
}

export function attrStars(val: number): number {
  if (val >= 88) return 5;
  if (val >= 76) return 4;
  if (val >= 62) return 3;
  if (val >= 48) return 2;
  return 1;
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
