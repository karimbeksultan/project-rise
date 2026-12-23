import { AIPlayer, Club, Fixture, League, Position } from '../types/game';
import { AI_FIRST_NAMES, AI_LAST_NAMES, LEAGUE_SEEDS, MANAGER_NAMES } from '../data/worldData';
import { clamp, pickRandom, randInt, uid } from './math';

export function generateWorld(): { leagues: League[]; clubs: Club[] } {
  const leagues: League[] = [];
  const clubs: Club[] = [];

  for (const lSeed of LEAGUE_SEEDS) {
    const clubIds: string[] = [];
    for (let i = 0; i < lSeed.clubs.length; i++) {
      const c = lSeed.clubs[i];
      const clubId = `${lSeed.id}_${i + 1}`;
      clubIds.push(clubId);

      const baseOvr = clamp(Math.round(c.rep - 8 + randInt(-2, 2)), 58, 91);
      const squad = generateSquad(clubId, baseOvr);

      clubs.push({
        id: clubId,
        name: c.name,
        shortName: c.shortName,
        leagueId: lSeed.id,
        country: lSeed.country,
        primaryColor: c.primaryColor,
        secondaryColor: c.secondaryColor,
        reputation: c.rep,
        attackRating: clamp(baseOvr + randInt(-2, 3), 55, 95),
        midfieldRating: clamp(baseOvr + randInt(-2, 2), 55, 95),
        defenseRating: clamp(baseOvr + randInt(-3, 2), 55, 95),
        budget: Math.round(Math.pow(c.rep / 50, 4.2) * 14),
        managerName: pickRandom(MANAGER_NAMES),
        playStyle: c.style,
        youthFocus: c.youth,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
        squad,
      });
    }

    leagues.push({
      id: lSeed.id,
      name: lSeed.name,
      country: lSeed.country,
      tier: lSeed.tier,
      prestige: lSeed.prestige,
      clubIds,
    });
  }

  return { leagues, clubs };
}

function generateSquad(clubId: string, baseOvr: number): AIPlayer[] {
  const positions: Array<Position | 'CM' | 'CB' | 'GK'> = [
    'ST', 'ST', 'CF', 'LW', 'RW', 'CAM', 'CM', 'CM', 'CB', 'CB', 'GK',
  ];
  return positions.map((pos, idx) => {
    const age = randInt(19, 31);
    const ovr = clamp(baseOvr + (idx < 5 ? randInt(-3, 4) : randInt(-5, 3)), 56, 94);
    const pot = clamp(ovr + (age < 24 ? randInt(3, 12) : randInt(0, 2)), ovr, 96);
    return {
      id: uid('aip'),
      name: `${pickRandom(AI_FIRST_NAMES)} ${pickRandom(AI_LAST_NAMES)}`,
      clubId,
      position: pos,
      age,
      overall: ovr,
      potential: pot,
      goals: 0,
      assists: 0,
      ratingSum: 0,
      apps: 0,
      value: Math.round(Math.pow(ovr / 55, 4.5) * 3),
    };
  });
}

/**
 * Generates a balanced double round-robin schedule using the circle method.
 * For 16 clubs, every club plays EXACTLY 30 league matches (15 home, 15 away).
 */
export function generateLeagueSchedule(league: League, clubs: Club[]): Fixture[] {
  const ids = [...league.clubIds];
  if (ids.length % 2 === 1) ids.push('BYE');
  const n = ids.length;
  const rounds = n - 1; // 15 rounds per half-season
  const fixtures: Fixture[] = [];

  const rot = [...ids];
  for (let r = 0; r < rounds; r++) {
    for (let i = 0; i < n / 2; i++) {
      const home = rot[i];
      const away = rot[n - 1 - i];
      if (home === 'BYE' || away === 'BYE') continue;

      const swap = (r + i) % 2 === 1;
      const h1 = swap ? away : home;
      const a1 = swap ? home : away;

      // First half matchday (1..15)
      fixtures.push({
        id: uid(`fx_${league.id}_${r + 1}`),
        matchday: r + 1,
        competition: 'League',
        homeClubId: h1,
        awayClubId: a1,
        played: false,
      });

      // Reverse fixture second half matchday (16..30)
      fixtures.push({
        id: uid(`fx_${league.id}_${r + 1 + rounds}`),
        matchday: r + 1 + rounds,
        competition: 'League',
        homeClubId: a1,
        awayClubId: h1,
        played: false,
      });
    }
    // Rotate all except index 0
    const last = rot.pop()!;
    rot.splice(1, 0, last);
  }

  // Also ensure club references exist (unused param sanity)
  void clubs;
  return fixtures.sort((a, b) => a.matchday - b.matchday);
}

export function generateAllLeagueFixtures(leagues: League[], clubs: Club[]): Fixture[] {
  return leagues.flatMap((l) => generateLeagueSchedule(l, clubs));
}

export function generateCupFixtures(playerClubId: string, league: League, clubs: Club[]): Fixture[] {
  const others = clubs
    .filter((c) => c.id !== playerClubId && (c.leagueId === league.id || c.reputation >= 84))
    .sort(() => Math.random() - 0.5);
  const matchdays = [5, 11, 18, 24, 29];
  const comps = ['Domestic Cup', 'Champions Cup', 'Domestic Cup', 'Champions Cup', 'Champions Cup'] as const;
  return matchdays.map((md, idx) => {
    const opp = others[idx % others.length];
    const isHome = idx % 2 === 0;
    return {
      id: uid('cup'),
      matchday: md,
      competition: comps[idx],
      homeClubId: isHome ? playerClubId : opp.id,
      awayClubId: isHome ? opp.id : playerClubId,
      played: false,
    };
  });
}

export function getSortedTable(leagueId: string, clubs: Club[]): Club[] {
  return clubs
    .filter((c) => c.leagueId === leagueId)
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      const gdB = b.goalsFor - b.goalsAgainst;
      const gdA = a.goalsFor - a.goalsAgainst;
      if (gdB !== gdA) return gdB - gdA;
      return b.goalsFor - a.goalsFor;
    });
}

export function recordMatchInTable(home: Club, away: Club, homeScore: number, awayScore: number): void {
  home.played += 1;
  away.played += 1;
  home.goalsFor += homeScore;
  home.goalsAgainst += awayScore;
  away.goalsFor += awayScore;
  away.goalsAgainst += homeScore;

  if (homeScore > awayScore) {
    home.won += 1;
    home.points += 3;
    away.lost += 1;
  } else if (awayScore > homeScore) {
    away.won += 1;
    away.points += 3;
    home.lost += 1;
  } else {
    home.drawn += 1;
    away.drawn += 1;
    home.points += 1;
    away.points += 1;
  }

  // Credit AI squad stats
  creditSquadGoals(home, homeScore);
  creditSquadGoals(away, awayScore);
}

function creditSquadGoals(club: Club, goals: number): void {
  if (club.squad.length === 0) return;
  for (const p of club.squad) {
    p.apps += 1;
    p.ratingSum += 6.1 + Math.random() * 1.4;
  }
  const attackers = club.squad.filter((p) =>
    ['ST', 'CF', 'LW', 'RW', 'CAM'].includes(p.position)
  );
  const pool = attackers.length > 0 ? attackers : club.squad;
  for (let i = 0; i < goals; i++) {
    const scorer = pickRandom(pool);
    scorer.goals += 1;
    if (Math.random() < 0.72) {
      const assister = pickRandom(club.squad);
      if (assister.id !== scorer.id) assister.assists += 1;
    }
  }
}

export function simulateMatchScore(home: Club, away: Club): { homeScore: number; awayScore: number } {
  const homeStr = home.attackRating * 0.55 + home.midfieldRating * 0.3 + home.defenseRating * 0.15 + 3.5; // home advantage
  const awayStr = away.attackRating * 0.55 + away.midfieldRating * 0.3 + away.defenseRating * 0.15;
  const diff = (homeStr - awayStr) / 14;

  const hExp = clamp(1.38 + diff * 0.65, 0.35, 3.8);
  const aExp = clamp(1.08 - diff * 0.55, 0.25, 3.3);

  return {
    homeScore: samplePoisson(hExp),
    awayScore: samplePoisson(aExp),
  };
}

function samplePoisson(lambda: number): number {
  const L = Math.exp(-lambda);
  let k = 0;
  let p = 1;
  do {
    k++;
    p *= Math.random();
  } while (p > L && k < 8);
  return Math.max(0, k - 1);
}

export function simulateMatchdayAI(
  matchday: number,
  fixtures: Fixture[],
  clubs: Club[],
  skipFixtureId?: string
): void {
  const clubMap = new Map(clubs.map((c) => [c.id, c]));
  for (const fx of fixtures) {
    if (fx.matchday !== matchday || fx.played || fx.id === skipFixtureId) continue;
    const home = clubMap.get(fx.homeClubId);
    const away = clubMap.get(fx.awayClubId);
    if (!home || !away) continue;
    const { homeScore, awayScore } = simulateMatchScore(home, away);
    fx.homeScore = homeScore;
    fx.awayScore = awayScore;
    fx.played = true;
    recordMatchInTable(home, away, homeScore, awayScore);
  }
}

export function evolveWorldAtSeasonEnd(clubs: Club[]): void {
  for (const club of clubs) {
    // Reset league table stats
    club.played = 0;
    club.won = 0;
    club.drawn = 0;
    club.lost = 0;
    club.goalsFor = 0;
    club.goalsAgainst = 0;
    club.points = 0;

    // Evolve AI players (improve, decline, retire & regenerate)
    for (let i = 0; i < club.squad.length; i++) {
      const p = club.squad[i];
      p.age += 1;
      p.goals = 0;
      p.assists = 0;
      p.apps = 0;
      p.ratingSum = 0;

      if (p.age <= 24 && p.overall < p.potential) {
        p.overall = Math.min(p.potential, p.overall + randInt(1, 3));
      } else if (p.age >= 30) {
        p.overall = Math.max(55, p.overall - randInt(0, 2));
      }

      if (p.age >= 36 && Math.random() < 0.6) {
        // Retire and replace with youth regen
        const baseOvr = clamp(club.reputation - 14 + randInt(-3, 3), 56, 76);
        club.squad[i] = {
          id: uid('aip'),
          name: `${pickRandom(AI_FIRST_NAMES)} ${pickRandom(AI_LAST_NAMES)}`,
          clubId: club.id,
          position: p.position,
          age: randInt(17, 20),
          overall: baseOvr,
          potential: clamp(baseOvr + randInt(8, 18), 72, 95),
          goals: 0,
          assists: 0,
          ratingSum: 0,
          apps: 0,
          value: Math.round(Math.pow(baseOvr / 55, 4.2) * 2),
        };
      } else {
        p.value = Math.round(Math.pow(p.overall / 55, 4.5) * 3);
      }
    }

    // Recompute club ratings loosely from squad
    const avg = club.squad.reduce((acc, s) => acc + s.overall, 0) / Math.max(1, club.squad.length);
    club.attackRating = clamp(Math.round(avg + randInt(-2, 3)), 55, 96);
    club.midfieldRating = clamp(Math.round(avg + randInt(-2, 2)), 55, 96);
    club.defenseRating = clamp(Math.round(avg + randInt(-2, 2)), 55, 96);
  }
}

export function getTopScorers(clubs: Club[], leagueId?: string, limit = 10): Array<AIPlayer & { clubName: string; clubShort: string }> {
  const list: Array<AIPlayer & { clubName: string; clubShort: string }> = [];
  for (const c of clubs) {
    if (leagueId && c.leagueId !== leagueId) continue;
    for (const p of c.squad) {
      list.push({ ...p, clubName: c.name, clubShort: c.shortName });
    }
  }
  return list.sort((a, b) => b.goals - a.goals || b.assists - a.assists).slice(0, limit);
}
