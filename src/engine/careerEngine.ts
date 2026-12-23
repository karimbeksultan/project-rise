import {
  AgentType,
  CareerState,
  EgoArchetype,
  InjuryType,
  Player,
  PlayerAppearance,
  PlayerAttributes,
  Position,
  PreferredFoot,
  Rival,
  TalentTier,
} from '../types/game';
import { AGENT_OPTIONS, RIVAL_SEEDS, TALENT_CONFIG } from '../data/worldData';
import { ALL_ABILITIES, ARCHETYPES } from '../data/abilities';
import { calculateOverall, clamp, pickRandom, randInt, uid } from './math';
import {
  evolveWorldAtSeasonEnd,
  generateAllLeagueFixtures,
  generateCupFixtures,
  generateWorld,
  getSortedTable,
  getTopScorers,
} from './worldEngine';
import { refreshTransferMarket } from './transferEngine';

export interface PlayerCreationInput {
  firstName: string;
  lastName: string;
  nationality: string;
  dateOfBirth: string;
  startingAge: number;
  heightCm: number;
  weightKg: number;
  preferredFoot: PreferredFoot;
  position: Position;
  shirtNumber: number;
  appearance: PlayerAppearance;
  talentTier: TalentTier;
  archetype: EgoArchetype;
  agentType: AgentType;
  preferredLeagueId: string;
}

export function buildBaseAttributes(position: Position, archetype: EgoArchetype, talentTier: TalentTier): PlayerAttributes {
  const tier = TALENT_CONFIG[talentTier];
  const base = 54 + tier.startOvrBonus;
  const r = (offset = 0) => clamp(base + offset + randInt(-2, 3), 42, 95);

  const attrs: PlayerAttributes = {
    pace: r(position === 'LW' || position === 'RW' ? 8 : 3),
    acceleration: r(position === 'LW' || position === 'RW' ? 9 : 4),
    sprintSpeed: r(position === 'LW' || position === 'RW' ? 9 : 4),
    stamina: r(4),
    strength: r(position === 'ST' ? 4 : -1),
    agility: r(5),
    balance: r(3),
    jumping: r(0),
    finishing: r(position === 'ST' || position === 'CF' ? 8 : 3),
    shotPower: r(5),
    longShots: r(1),
    positioning: r(position === 'ST' ? 7 : 3),
    volleys: r(0),
    penalties: r(2),
    ballControl: r(6),
    dribbling: r(position === 'LW' || position === 'RW' || position === 'CAM' ? 8 : 4),
    firstTouch: r(5),
    reactions: r(4),
    skillMoves: r(3),
    shortPassing: r(position === 'CAM' ? 9 : 2),
    longPassing: r(position === 'CAM' ? 5 : -2),
    vision: r(position === 'CAM' ? 10 : 1),
    crossing: r(position === 'LW' || position === 'RW' ? 7 : -2),
    curve: r(2),
    composure: r(2),
    awareness: r(3),
    decisionMaking: r(2),
    offBallMovement: r(5),
    workRate: r(4),
    weakFoot: r(0),
  };

  // Apply archetype bonus
  const arch = ARCHETYPES.find((a) => a.id === archetype);
  if (arch) {
    for (const key of arch.bonusAttrs) {
      const k = key as keyof PlayerAttributes;
      if (typeof attrs[k] === 'number') attrs[k] = clamp(attrs[k] + 5, 42, 99);
    }
  }

  return attrs;
}

export function createNewCareer(input: PlayerCreationInput): CareerState {
  const { leagues, clubs } = generateWorld();
  const tier = TALENT_CONFIG[input.talentTier];
  const isGod = input.talentTier === 'God Mode';

  const attributes = buildBaseAttributes(input.position, input.archetype, input.talentTier);
  const overall = calculateOverall(attributes, input.position);
  const potential = isGod ? 100 : randInt(tier.potMin, tier.potMax);

  // Pick a fitting starting club in the chosen league (youth academy pathway)
  const league = leagues.find((l) => l.id === input.preferredLeagueId) ?? leagues[0];
  const leagueClubs = clubs.filter((c) => c.leagueId === league.id).sort((a, b) => a.reputation - b.reputation);
  const startClub = isGod
    ? leagueClubs[Math.min(leagueClubs.length - 1, leagueClubs.length - 4)]
    : leagueClubs[Math.min(4, Math.max(0, Math.floor(leagueClubs.length * 0.25)))];

  const unlockedAbilities = [{ id: 'egoist_puzzle', level: 1 }];
  if (isGod) {
    for (const a of ALL_ABILITIES.filter((ab) => ab.category === 'god')) {
      unlockedAbilities.push({ id: a.id, level: 1 });
    }
  }

  const agentSeed = AGENT_OPTIONS.find((a) => a.type === input.agentType) ?? AGENT_OPTIONS[0];

  const player: Player = {
    firstName: input.firstName.trim() || 'Isagi',
    lastName: input.lastName.trim() || 'Yoichi',
    nationality: input.nationality,
    dateOfBirth: input.dateOfBirth,
    age: input.startingAge,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    preferredFoot: input.preferredFoot,
    position: input.position,
    shirtNumber: input.shirtNumber,
    appearance: input.appearance,
    talentTier: input.talentTier,
    archetype: input.archetype,
    attributes,
    overall,
    potential,
    xp: 0,
    xpToNext: 1000,
    level: 1,
    skillPoints: isGod ? 25 : 4,
    form: 68,
    morale: 80,
    fitness: 100,
    fatigue: 0,
    reputation: isGod ? 48 : 22,
    mediaAttention: isGod ? 42 : 15,
    managerTrust: isGod ? 70 : 52,
    fanLove: 45,
    egoScore: isGod ? 45 : 25,
    injury: null,
    unlockedAbilities,
    equippedAbilityId: isGod ? 'god_flow_mastery' : 'egoist_puzzle',
  };

  const fixtures = generateAllLeagueFixtures(leagues, clubs);
  const cupFixtures = generateCupFixtures(startClub.id, league, clubs);

  // Create rivals at other clubs
  const rivalClubs = clubs.filter((c) => c.id !== startClub.id && c.reputation >= 80);
  const rivals: Rival[] = RIVAL_SEEDS.map((r, i) => {
    const rc = rivalClubs[i % rivalClubs.length] ?? clubs[0];
    return {
      id: uid('riv'),
      name: r.name,
      nationality: r.nationality,
      clubId: rc.id,
      position: r.pos,
      age: input.startingAge + (i % 2),
      overall: clamp(overall + randInt(2, 9), 64, 88),
      archetype: r.archetype,
      seasonGoals: 0,
      seasonAssists: 0,
      careerGoals: 0,
      relationship: -20,
      rivalryLevel: 30 + i * 10,
      eventsSeen: ['first_meeting'],
      lastQuote: r.quote,
    };
  });

  const state: CareerState = {
    id: uid('career'),
    version: 1,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    seasonNumber: 1,
    year: 2026,
    week: 1,
    transferWindow: 'summer',
    player,
    clubId: startClub.id,
    leagueId: league.id,
    contract: {
      clubId: startClub.id,
      yearsRemaining: 3,
      weeklySalary: isGod ? 12000 : 2800,
      signingBonus: isGod ? 150000 : 25000,
      goalBonus: isGod ? 2500 : 500,
      assistBonus: isGod ? 1500 : 300,
      trophyBonus: 50000,
      releaseClause: isGod ? 85_000_000 : 12_000_000,
      squadRole: isGod ? 'Regular Starter' : 'Prospect',
      isLoan: false,
    },
    agent: {
      name: agentSeed.name,
      type: agentSeed.type,
      trust: 65,
      commissionPct: agentSeed.fee,
      negotiationSkill: agentSeed.skill,
      lastAdvice: `Welcome to ${startClub.name}. Earn your minutes in the Key Moments and watch Europe take notice.`,
    },
    leagues,
    clubs,
    fixtures,
    cupFixtures,
    transferInterest: [],
    offers: [],
    transferHistory: [
      {
        season: 1,
        fromClubName: 'Youth Academy',
        toClubName: startClub.name,
        feeMillions: 0,
        type: 'academy',
        salary: isGod ? 12000 : 2800,
      },
    ],
    news: [
      {
        id: uid('news'),
        week: 1,
        season: 1,
        category: 'milestone',
        headline: `${player.firstName} ${player.lastName} promoted to ${startClub.name} senior squad`,
        body: `At just ${player.age} years old, the ${input.talentTier} (${input.archetype}) enters a 30-match ${league.name} campaign with everything to prove.`,
      },
    ],
    rivals,
    stats: {
      matches: 0,
      goals: 0,
      assists: 0,
      chancesCreated: 0,
      hatTricks: 0,
      cleanSheetsOrRecoveries: 0,
      ratingSum: 0,
      highestOverall: overall,
      totalEarnings: isGod ? 150000 : 25000,
      seasonMatches: 0,
      seasonGoals: 0,
      seasonAssists: 0,
      seasonChances: 0,
      seasonRatingSum: 0,
      recentRatings: [],
      trophies: [],
      awards: [],
    },
    history: [],
    lastMatchResult: null,
    pendingMatch: null,
    trainedThisWeek: false,
    retired: false,
    legacyTitle: null,
    settings: {
      soundEnabled: true,
      graphics: 'high',
      difficulty: 'Semi-Pro',
      mobile: {
        handedness: 'right',
        buttonSize: 1.0,
        sensitivity: 1.0,
        joystickX: 12,
        joystickY: 16,
        showCurveButton: true,
        enabled: 'auto',
      },
      cheats: {
        godMode: isGod,
        maxPotential: isGod,
        unlimitedSkillPoints: false,
        maxAttributes: false,
        infiniteStamina: false,
        noInjuries: false,
        maxReputation: false,
        guaranteedTransfers: false,
        invincibilityMoments: false,
      },
    },
  };

  refreshTransferMarket(state);
  return state;
}

export function grantXp(state: CareerState, baseXp: number): number {
  const { player, settings } = state;
  const tierMult = TALENT_CONFIG[player.talentTier].xpMult;
  const godMult = settings.cheats.godMode ? 1.8 : 1.0;
  const ageMult = player.age <= 20 ? 1.35 : player.age <= 24 ? 1.15 : player.age <= 28 ? 1.0 : 0.72;
  const gained = Math.round(baseXp * tierMult * godMult * ageMult);

  player.xp += gained;
  while (player.xp >= player.xpToNext) {
    player.xp -= player.xpToNext;
    player.level += 1;
    player.xpToNext = Math.round(900 + player.level * 180);
    player.skillPoints += settings.cheats.godMode ? 5 : 3;
    state.news.unshift({
      id: uid('news'),
      week: state.week,
      season: state.seasonNumber,
      category: 'ego',
      headline: `Level Up! ${player.lastName} reached Level ${player.level}`,
      body: `Earned ${settings.cheats.godMode ? 5 : 3} Skill Points to upgrade attributes and ego abilities.`,
    });
  }

  checkAbilityUnlocks(state);
  return gained;
}

export function upgradeAttribute(state: CareerState, key: keyof PlayerAttributes): { ok: boolean; message: string } {
  const { player, settings } = state;
  const cap = settings.cheats.maxPotential || settings.cheats.godMode ? 100 : Math.min(99, player.potential + 3);
  if (player.attributes[key] >= cap) {
    return { ok: false, message: `Reached potential cap (${cap}).` };
  }
  if (!settings.cheats.unlimitedSkillPoints && player.skillPoints <= 0) {
    return { ok: false, message: 'No skill points available.' };
  }
  if (!settings.cheats.unlimitedSkillPoints) player.skillPoints -= 1;
  player.attributes[key] = clamp(player.attributes[key] + 1, 40, Math.min(99, cap));
  player.overall = calculateOverall(player.attributes, player.position);
  if (player.overall > state.stats.highestOverall) state.stats.highestOverall = player.overall;
  checkAbilityUnlocks(state);
  return { ok: true, message: `${key} increased to ${player.attributes[key]}.` };
}

export function checkAbilityUnlocks(state: CareerState): void {
  const { player, stats, settings } = state;
  const owned = new Set(player.unlockedAbilities.map((a) => a.id));
  for (const ab of ALL_ABILITIES) {
    if (owned.has(ab.id)) continue;
    const req = ab.unlockRequirement;
    if (req.godOnly) {
      if (settings.cheats.godMode) player.unlockedAbilities.push({ id: ab.id, level: 1 });
      continue;
    }
    const okOvr = !req.minOvr || player.overall >= req.minOvr;
    const okGoals = !req.minGoals || stats.goals >= req.minGoals;
    const okAssists = !req.minAssists || stats.assists >= req.minAssists;
    const okMatches = !req.minMatches || stats.matches >= req.minMatches;
    if (okOvr && okGoals && okAssists && okMatches) {
      player.unlockedAbilities.push({ id: ab.id, level: 1 });
      state.news.unshift({
        id: uid('news'),
        week: state.week,
        season: state.seasonNumber,
        category: 'ego',
        headline: `New Ego Ability Unlocked: ${ab.name}!`,
        body: ab.description,
      });
    }
  }
}

export function applyGodModeToggle(state: CareerState, enabled: boolean): void {
  state.settings.cheats.godMode = enabled;
  if (enabled) {
    state.player.potential = 100;
    state.player.talentTier = 'God Mode';
    for (const ab of ALL_ABILITIES.filter((a) => a.category === 'god')) {
      if (!state.player.unlockedAbilities.some((u) => u.id === ab.id)) {
        state.player.unlockedAbilities.push({ id: ab.id, level: 1 });
      }
    }
  }
  refreshTransferMarket(state);
}

export function applyMaxAttributesCheat(state: CareerState): void {
  const keys = Object.keys(state.player.attributes) as Array<keyof PlayerAttributes>;
  for (const k of keys) state.player.attributes[k] = 99;
  state.player.potential = 100;
  state.player.overall = 99;
  state.stats.highestOverall = 99;
  checkAbilityUnlocks(state);
}

export interface TrainingResult {
  focus: string;
  xpEarned: number;
  attrImproved: string;
  newVal: number;
  fitnessCost: number;
  injuryTriggered: InjuryType | null;
}

export const TRAINING_DRILLS: Array<{ id: string; label: string; attrs: Array<keyof PlayerAttributes>; fatigueCost: number }> = [
  { id: 'finishing', label: 'Finishing Drills', attrs: ['finishing', 'positioning', 'volleys'], fatigueCost: 12 },
  { id: 'power', label: 'Shooting Power', attrs: ['shotPower', 'longShots', 'penalties'], fatigueCost: 14 },
  { id: 'dribbling', label: 'Close Dribbling', attrs: ['dribbling', 'ballControl', 'firstTouch'], fatigueCost: 13 },
  { id: 'passing', label: 'Vision & Passing', attrs: ['shortPassing', 'longPassing', 'vision'], fatigueCost: 10 },
  { id: 'pace', label: 'Sprint Mechanics', attrs: ['pace', 'acceleration', 'sprintSpeed'], fatigueCost: 16 },
  { id: 'strength', label: 'Strength & Balance', attrs: ['strength', 'balance', 'jumping'], fatigueCost: 15 },
  { id: 'stamina', label: 'Endurance Run', attrs: ['stamina', 'workRate'], fatigueCost: 17 },
  { id: 'tactical', label: 'Tactical Awareness', attrs: ['awareness', 'decisionMaking', 'offBallMovement'], fatigueCost: 8 },
  { id: 'weakfoot', label: 'Weak Foot Mastery', attrs: ['weakFoot', 'curve'], fatigueCost: 11 },
  { id: 'skills', label: 'Skill Moves Lab', attrs: ['skillMoves', 'agility', 'reactions'], fatigueCost: 12 },
];

export function runTrainingSession(state: CareerState, drillId: string): TrainingResult {
  const drill = TRAINING_DRILLS.find((d) => d.id === drillId) ?? TRAINING_DRILLS[0];
  const { player, settings } = state;

  const targetAttr = pickRandom(drill.attrs);
  const boostChance = settings.cheats.godMode ? 0.95 : 0.65;
  if (Math.random() < boostChance && player.attributes[targetAttr] < Math.min(99, player.potential + 2)) {
    player.attributes[targetAttr] = clamp(player.attributes[targetAttr] + 1, 40, 99);
    player.overall = calculateOverall(player.attributes, player.position);
    if (player.overall > state.stats.highestOverall) state.stats.highestOverall = player.overall;
  }

  const xpEarned = grantXp(state, 190 + randInt(10, 75));
  const fitnessCost = settings.cheats.infiniteStamina ? 0 : drill.fatigueCost;
  player.fitness = clamp(player.fitness - Math.round(fitnessCost * 0.7), 20, 100);
  player.fatigue = clamp(player.fatigue + fitnessCost, 0, 100);
  player.form = clamp(player.form + 2, 0, 100);
  player.egoScore = clamp(player.egoScore + 1, 0, 100);
  state.trainedThisWeek = true;

  let injuryTriggered: InjuryType | null = null;
  if (!settings.cheats.noInjuries && player.fatigue >= 78 && Math.random() < 0.22) {
    const roll = Math.random();
    if (roll < 0.5) {
      injuryTriggered = 'Minor Muscle Strain';
      player.injury = { type: injuryTriggered, weeksRemaining: 1, severity: 'Minor', rehabBoost: false };
    } else if (roll < 0.85) {
      injuryTriggered = 'Hamstring Injury';
      player.injury = { type: injuryTriggered, weeksRemaining: 3, severity: 'Moderate', rehabBoost: false };
    } else {
      injuryTriggered = 'Ankle Sprain';
      player.injury = { type: injuryTriggered, weeksRemaining: 2, severity: 'Moderate', rehabBoost: false };
    }
    state.news.unshift({
      id: uid('news'),
      week: state.week,
      season: state.seasonNumber,
      category: 'injury',
      headline: `Training Injury: ${player.lastName} suffers ${injuryTriggered}`,
      body: `Medical staff advise resting for ${player.injury.weeksRemaining} week(s) or starting rehab.`,
    });
  }

  return {
    focus: drill.label,
    xpEarned,
    attrImproved: targetAttr,
    newVal: player.attributes[targetAttr],
    fitnessCost,
    injuryTriggered,
  };
}

export function restOrRehab(state: CareerState): string {
  const { player } = state;
  player.fitness = clamp(player.fitness + 22, 0, 100);
  player.fatigue = clamp(player.fatigue - 28, 0, 100);
  player.morale = clamp(player.morale + 3, 0, 100);
  state.trainedThisWeek = true;
  if (player.injury) {
    player.injury.rehabBoost = true;
    player.injury.weeksRemaining = Math.max(0, player.injury.weeksRemaining - 1);
    if (player.injury.weeksRemaining === 0) {
      const recoveredType = player.injury.type;
      player.injury = null;
      return `Recovered from ${recoveredType}! Back in full training.`;
    }
    return `Rehab complete. ${player.injury.weeksRemaining} week(s) remaining.`;
  }
  return 'Rest session complete. Fitness boosted and fatigue cleared.';
}

export function computeLegacyTitle(state: CareerState): string {
  const s = state.stats;
  const trophyScore = s.trophies.length * 14 + s.awards.length * 18;
  const statScore = s.goals * 0.25 + s.assists * 0.2 + s.highestOverall * 0.8;
  const total = trophyScore + statScore;
  if (total >= 340 || (s.highestOverall >= 96 && s.goals >= 400)) return 'GOAT — Greatest of All Time';
  if (total >= 260) return 'All-Time Great';
  if (total >= 195) return 'Football Icon';
  if (total >= 135) return 'World Superstar';
  if (total >= 80) return 'National Hero';
  return 'Club Legend';
}

export function advanceToNextSeason(state: CareerState): { trophiesWon: string[]; awardsWon: string[]; retired: boolean } {
  const club = state.clubs.find((c) => c.id === state.clubId)!;
  const league = state.leagues.find((l) => l.id === state.leagueId)!;
  const table = getSortedTable(league.id, state.clubs);
  const leaguePos = table.findIndex((c) => c.id === club.id) + 1;
  const topScorers = getTopScorers(state.clubs, league.id, 3);
  const avgRating = state.stats.seasonMatches > 0 ? state.stats.seasonRatingSum / state.stats.seasonMatches : 6.5;

  const trophiesWon: string[] = [];
  const awardsWon: string[] = [];

  if (leaguePos === 1) {
    trophiesWon.push(`${league.name} Champion`);
    state.stats.totalEarnings += state.contract.trophyBonus;
  }
  if (state.stats.seasonGoals >= 20 && (!topScorers[0] || state.stats.seasonGoals >= topScorers[0].goals)) {
    awardsWon.push('Golden Boot');
  }
  if (state.player.age <= 21 && avgRating >= 7.2) awardsWon.push('Golden Boy');
  if (state.stats.seasonAssists >= 12) awardsWon.push('Top Assist Provider');
  if (avgRating >= 7.6 && state.stats.seasonGoals >= 15) awardsWon.push('Player of the Season');
  if (avgRating >= 7.9 && (state.stats.seasonGoals + state.stats.seasonAssists >= 28 || leaguePos === 1)) {
    awardsWon.push('World Player of the Year (Egoist d’Or)');
  }

  state.stats.trophies.push(...trophiesWon);
  state.stats.awards.push(...awardsWon);

  // Record history
  state.history.push({
    season: state.seasonNumber,
    yearLabel: `${state.year}/${(state.year + 1).toString().slice(-2)}`,
    clubName: club.name,
    leagueName: league.name,
    age: state.player.age,
    overall: state.player.overall,
    apps: state.stats.seasonMatches,
    goals: state.stats.seasonGoals,
    assists: state.stats.seasonAssists,
    avgRating: Number(avgRating.toFixed(2)),
    leaguePos,
    trophies: trophiesWon,
    awards: awardsWon,
    earnings: state.contract.weeklySalary * 42,
  });

  state.stats.totalEarnings += state.contract.weeklySalary * 42;

  // Age & decline curve
  state.player.age += 1;
  state.year += 1;
  state.seasonNumber += 1;
  state.week = 1;
  state.transferWindow = 'summer';
  state.contract.yearsRemaining = Math.max(0, state.contract.yearsRemaining - 1);

  if (state.player.age >= 31 && !state.settings.cheats.godMode) {
    state.player.attributes.pace = clamp(state.player.attributes.pace - 1, 45, 99);
    state.player.attributes.sprintSpeed = clamp(state.player.attributes.sprintSpeed - 1, 45, 99);
    state.player.attributes.stamina = clamp(state.player.attributes.stamina - 1, 45, 99);
    state.player.overall = calculateOverall(state.player.attributes, state.player.position);
  }

  // Evolve rivals
  for (const r of state.rivals) {
    r.age += 1;
    r.careerGoals += r.seasonGoals;
    r.seasonGoals = 0;
    r.seasonAssists = 0;
    if (r.age <= 25) r.overall = clamp(r.overall + randInt(1, 3), 60, 96);
    else if (r.age >= 31) r.overall = clamp(r.overall - randInt(0, 2), 60, 96);
  }

  // Reset season counters
  state.stats.seasonMatches = 0;
  state.stats.seasonGoals = 0;
  state.stats.seasonAssists = 0;
  state.stats.seasonChances = 0;
  state.stats.seasonRatingSum = 0;
  state.player.fitness = 100;
  state.player.fatigue = 0;
  state.player.injury = null;

  // Evolve world & regenerate 30-match schedules
  evolveWorldAtSeasonEnd(state.clubs);
  state.fixtures = generateAllLeagueFixtures(state.leagues, state.clubs);
  state.cupFixtures = generateCupFixtures(state.clubId, league, state.clubs);
  refreshTransferMarket(state);

  state.news.unshift({
    id: uid('news'),
    week: 1,
    season: state.seasonNumber,
    category: 'award',
    headline: `Season ${state.seasonNumber - 1} Complete — Finished #${leaguePos} in ${league.name}`,
    body: trophiesWon.length || awardsWon.length
      ? `Honors won: ${[...trophiesWon, ...awardsWon].join(', ')}.`
      : `A fierce campaign ended with ${state.history[state.history.length - 1].goals} goals and ${state.history[state.history.length - 1].assists} assists.`,
  });

  const retired = state.player.age >= 38 || state.seasonNumber > 20;
  if (retired) {
    state.retired = true;
    state.legacyTitle = computeLegacyTitle(state);
  }

  return { trophiesWon, awardsWon, retired };
}
