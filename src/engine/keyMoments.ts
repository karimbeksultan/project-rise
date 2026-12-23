import {
  CareerState,
  Club,
  Fixture,
  KeyMoment,
  MatchResultSummary,
  MomentOutcome,
  MomentType,
} from '../types/game';
import { clamp, pickRandom, randInt, uid } from './math';
import { grantXp } from './careerEngine';
import { recordMatchInTable, simulateMatchdayAI, simulateMatchScore } from './worldEngine';
import { refreshTransferMarket } from './transferEngine';

const MOMENT_TEMPLATES: Record<MomentType, { title: string; objective: string; time: number; setPiece?: boolean }> = {
  one_on_one: { title: 'One-on-One vs Keeper', objective: 'Beat the goalkeeper and score!', time: 14 },
  through_ball: { title: 'Through-Ball Break', objective: 'Sprint past the back line and finish.', time: 15 },
  counterattack: { title: 'Lightning Counterattack', objective: 'Exploit the open space — score or assist.', time: 16 },
  dribble_run: { title: 'Dribble Past Defenders', objective: 'Weave through the defense and shoot.', time: 16 },
  long_shot: { title: 'Long-Range Opportunity', objective: 'Unleash a strike from outside the box.', time: 12 },
  free_kick: { title: 'Direct Free Kick', objective: 'Bend the ball past the wall into the net.', time: 15, setPiece: true },
  penalty: { title: 'Penalty Kick', objective: 'Ice in your veins. Bury the penalty!', time: 12, setPiece: true },
  last_minute_equalizer: { title: 'Last-Minute Equalizer', objective: 'Stoppage time! Score to save the match.', time: 14 },
  winning_goal: { title: 'Winning Goal Chance', objective: 'Make yourself a legend — win it here.', time: 15 },
  defensive_recovery: { title: 'Press & Recover', objective: 'Win the ball back and launch a strike.', time: 15 },
  assist_teammate: { title: 'Create for Teammate', objective: 'Slip a killer pass (K) or finish yourself.', time: 14 },
  under_pressure: { title: 'Chance Under Pressure', objective: 'Two defenders closing in. Escape and score!', time: 14 },
};

export function generateMatchMoments(
  _fixture: Fixture,
  playerClub: Club,
  oppClub: Club,
  playerIsHome: boolean,
  difficultyStr: string
): KeyMoment[] {
  const diffBase = { Amateur: 1, 'Semi-Pro': 2, Pro: 3, 'World Class': 4, Egoist: 5 }[difficultyStr] ?? 2;
  const count = randInt(2, 4);
  const pool: MomentType[] = [
    'one_on_one', 'through_ball', 'counterattack', 'dribble_run',
    'long_shot', 'free_kick', 'penalty', 'assist_teammate', 'under_pressure',
    'defensive_recovery',
  ];

  let hScore = 0;
  let aScore = 0;
  const minutes = [14, 34, 58, 76, 89].slice(0, count);
  const chosen: MomentType[] = [];

  for (let i = 0; i < count; i++) {
    let type: MomentType;
    if (i === count - 1 && hScore === aScore) {
      type = 'winning_goal';
    } else if (i === count - 1 && (playerIsHome ? hScore < aScore : aScore < hScore)) {
      type = 'last_minute_equalizer';
    } else {
      const avail = pool.filter((p) => !chosen.includes(p));
      type = pickRandom(avail.length ? avail : pool);
    }
    chosen.push(type);

    // Slight score drift between moments
    if (i > 0 && Math.random() < 0.35) {
      if (Math.random() < 0.5) hScore++;
      else aScore++;
    }
  }

  return chosen.map((type, i) => {
    const tpl = MOMENT_TEMPLATES[type];
    const diff = clamp(diffBase + (oppClub.defenseRating >= 84 ? 1 : 0) - (i === 0 ? 1 : 0), 1, 5);
    const { playerStart, ballStart, defenders, teammates, gkStart } = buildFormation(type);
    return {
      id: uid('km'),
      type,
      title: tpl.title,
      objective: tpl.objective,
      minute: minutes[i] + randInt(-3, 2),
      difficulty: diff,
      homeScoreBefore: i === 0 ? 0 : hScore,
      awayScoreBefore: i === 0 ? 0 : aScore,
      timeLimitSec: tpl.time,
      isSetPiece: Boolean(tpl.setPiece),
      playerIsHome,
      attackingTeamColor: playerClub.primaryColor,
      defendingTeamColor: oppClub.primaryColor,
      defenders,
      teammates,
      playerStart,
      ballStart,
      gkStart,
    };
  });
}

function buildFormation(type: MomentType) {
  // Normalized pitch coords: x in [-26, 26] (meters), y in [0, 62] (goal is at y = 60)
  switch (type) {
    case 'penalty':
      return {
        playerStart: { x: 0, y: 46.5 },
        ballStart: { x: 0, y: 49 },
        gkStart: { x: 0, y: 58.6 },
        defenders: [{ x: -12, y: 42, speed: 0, role: 'CB' }, { x: 12, y: 42, speed: 0, role: 'CB' }],
        teammates: [{ x: -10, y: 40, role: 'FW' }, { x: 10, y: 40, role: 'MF' }],
      };
    case 'free_kick':
      return {
        playerStart: { x: -3, y: 34.5 },
        ballStart: { x: -2.2, y: 36 },
        gkStart: { x: 1.8, y: 58.6 },
        defenders: [
          { x: -3.2, y: 45, speed: 0.4, role: 'WALL' },
          { x: -1.6, y: 45, speed: 0.4, role: 'WALL' },
          { x: 0.0, y: 45, speed: 0.4, role: 'WALL' },
          { x: 1.6, y: 45, speed: 0.4, role: 'WALL' },
        ],
        teammates: [{ x: 9, y: 49, role: 'ST' }, { x: -10, y: 48, role: 'LW' }],
      };
    case 'one_on_one':
      return {
        playerStart: { x: 0, y: 34 },
        ballStart: { x: 0, y: 35.8 },
        gkStart: { x: 0, y: 57.5 },
        defenders: [{ x: -7, y: 29, speed: 7.4, role: 'CB' }, { x: 8, y: 30, speed: 7.2, role: 'CB' }],
        teammates: [{ x: 12, y: 40, role: 'RW' }],
      };
    case 'dribble_run':
      return {
        playerStart: { x: 0, y: 22 },
        ballStart: { x: 0, y: 23.6 },
        gkStart: { x: 0, y: 58.2 },
        defenders: [
          { x: -2.5, y: 32, speed: 6.4, role: 'CDM' },
          { x: 4.5, y: 38, speed: 6.8, role: 'CB' },
          { x: -5.5, y: 45, speed: 6.8, role: 'CB' },
        ],
        teammates: [{ x: 13, y: 44, role: 'RW' }, { x: -13, y: 40, role: 'LW' }],
      };
    case 'long_shot':
      return {
        playerStart: { x: -2, y: 31 },
        ballStart: { x: -1.4, y: 32.8 },
        gkStart: { x: 0.6, y: 58.4 },
        defenders: [
          { x: -3.5, y: 41, speed: 5.8, role: 'CB' },
          { x: 2.5, y: 40, speed: 5.8, role: 'CB' },
          { x: 6.5, y: 35, speed: 6.5, role: 'CDM' },
        ],
        teammates: [{ x: 11, y: 47, role: 'ST' }, { x: -11, y: 44, role: 'LW' }],
      };
    case 'assist_teammate':
      return {
        playerStart: { x: -8, y: 30 },
        ballStart: { x: -7.2, y: 31.6 },
        gkStart: { x: -1.0, y: 58.2 },
        defenders: [
          { x: -1, y: 40, speed: 6.6, role: 'CB' },
          { x: 5, y: 45, speed: 6.5, role: 'CB' },
          { x: -12, y: 39, speed: 6.8, role: 'RB' },
        ],
        teammates: [{ x: 5, y: 48, role: 'ST' }, { x: 12, y: 43, role: 'RW' }],
      };
    default:
      return {
        playerStart: { x: randInt(-4, 4), y: 26 },
        ballStart: { x: 0, y: 28 },
        gkStart: { x: 0, y: 58.2 },
        defenders: [
          { x: -5, y: 38, speed: 6.6, role: 'CB' },
          { x: 5, y: 40, speed: 6.7, role: 'CB' },
          { x: 0, y: 46, speed: 6.9, role: 'CB' },
        ],
        teammates: [{ x: 11, y: 45, role: 'RW' }, { x: -11, y: 46, role: 'LW' }],
      };
  }
}

export function finalizeMatch(
  state: CareerState,
  fixtureId: string,
  outcomes: MomentOutcome[]
): MatchResultSummary {
  const fixture = state.fixtures.find((f) => f.id === fixtureId) ?? state.cupFixtures.find((f) => f.id === fixtureId);
  const playerClub = state.clubs.find((c) => c.id === state.clubId)!;
  const playerIsHome = fixture ? fixture.homeClubId === state.clubId : true;
  const oppId = fixture ? (playerIsHome ? fixture.awayClubId : fixture.homeClubId) : state.clubs[0].id;
  const oppClub = state.clubs.find((c) => c.id === oppId)!;

  const playerGoals = outcomes.filter((o) => o.result === 'goal').length;
  const playerAssists = outcomes.filter((o) => o.result === 'assist').length;
  const chancesCreated = outcomes.filter((o) => ['goal', 'assist', 'key_pass', 'saved'].includes(o.result)).length;
  const recoveries = outcomes.filter((o) => o.result === 'recovered').length;

  // Base background match simulation + player's direct moment impact
  const sim = simulateMatchScore(playerIsHome ? playerClub : oppClub, playerIsHome ? oppClub : playerClub);
  let homeScore = sim.homeScore;
  let awayScore = sim.awayScore;
  if (playerIsHome) {
    homeScore = Math.max(homeScore, playerGoals + Math.floor(playerAssists * 0.8));
    if (playerGoals + playerAssists >= 1 && homeScore <= awayScore && Math.random() < 0.55) {
      homeScore = awayScore + 1;
    }
  } else {
    awayScore = Math.max(awayScore, playerGoals + Math.floor(playerAssists * 0.8));
    if (playerGoals + playerAssists >= 1 && awayScore <= homeScore && Math.random() < 0.55) {
      awayScore = homeScore + 1;
    }
  }

  const totalRatingDelta = outcomes.reduce((acc, o) => acc + o.ratingDelta, 0);
  const rating = clamp(Number((6.4 + totalRatingDelta).toFixed(1)), 4.5, 10.0);
  const totalMomentXp = outcomes.reduce((acc, o) => acc + o.xpEarned, 0);
  const xpGained = grantXp(state, 180 + totalMomentXp + playerGoals * 90 + playerAssists * 65);
  const egoGained = outcomes.reduce((acc, o) => acc + o.egoEarned, 0);

  const playerWon = playerIsHome ? homeScore > awayScore : awayScore > homeScore;
  const isDraw = homeScore === awayScore;
  const outcome: 'W' | 'D' | 'L' = playerWon ? 'W' : isDraw ? 'D' : 'L';

  // Record fixture & league table
  if (fixture) {
    fixture.played = true;
    fixture.homeScore = homeScore;
    fixture.awayScore = awayScore;
    fixture.playerGoals = playerGoals;
    fixture.playerAssists = playerAssists;
    fixture.playerRating = rating;
    fixture.playerMinutes = state.contract.squadRole === 'Prospect' ? randInt(55, 75) : randInt(78, 90);
    fixture.chancesCreated = chancesCreated;

    if (fixture.competition === 'League') {
      const h = state.clubs.find((c) => c.id === fixture.homeClubId)!;
      const a = state.clubs.find((c) => c.id === fixture.awayClubId)!;
      recordMatchInTable(h, a, homeScore, awayScore);
      simulateMatchdayAI(fixture.matchday, state.fixtures, state.clubs, fixture.id);
    }
  }

  // Update career stats
  const st = state.stats;
  st.matches += 1;
  st.seasonMatches += 1;
  st.goals += playerGoals;
  st.seasonGoals += playerGoals;
  st.assists += playerAssists;
  st.seasonAssists += playerAssists;
  st.chancesCreated += chancesCreated;
  st.seasonChances += chancesCreated;
  st.cleanSheetsOrRecoveries += recoveries;
  st.ratingSum += rating;
  st.seasonRatingSum += rating;
  st.recentRatings = [...st.recentRatings.slice(-9), rating];
  if (playerGoals >= 3) st.hatTricks += 1;
  st.totalEarnings += playerGoals * state.contract.goalBonus + playerAssists * state.contract.assistBonus;

  // Player consequences
  const trustDelta = rating >= 8 ? 5 : rating >= 7 ? 2 : rating >= 6 ? 0 : -4;
  const repDelta = rating >= 8.5 ? 3 : rating >= 7.5 ? 1 : rating < 5.5 ? -1 : 0;
  const mediaDelta = playerGoals >= 2 ? 6 : playerGoals === 1 ? 2 : 0;

  state.player.managerTrust = clamp(state.player.managerTrust + trustDelta, 10, 100);
  state.player.reputation = clamp(state.player.reputation + repDelta, 10, 100);
  state.player.mediaAttention = clamp(state.player.mediaAttention + mediaDelta, 5, 100);
  state.player.form = clamp(Math.round(state.player.form * 0.72 + rating * 10 * 0.28), 25, 100);
  state.player.morale = clamp(state.player.morale + (outcome === 'W' ? 4 : outcome === 'L' ? -3 : 0), 20, 100);
  state.player.egoScore = clamp(state.player.egoScore + egoGained, 0, 100);

  if (!state.settings.cheats.infiniteStamina) {
    state.player.fitness = clamp(state.player.fitness - randInt(10, 16), 30, 100);
    state.player.fatigue = clamp(state.player.fatigue + randInt(12, 18), 0, 100);
  }

  // Advance rivals
  for (const r of state.rivals) {
    if (Math.random() < 0.55) r.seasonGoals += Math.random() < 0.25 ? 2 : 1;
    if (Math.random() < 0.35) r.seasonAssists += 1;
  }

  // Advance week & transfer windows
  state.week += 1;
  state.trainedThisWeek = false;
  if (state.week <= 6) state.transferWindow = 'summer';
  else if (state.week >= 15 && state.week <= 18) state.transferWindow = 'winter';
  else state.transferWindow = 'closed';

  // Injury tick
  if (state.player.injury) {
    state.player.injury.weeksRemaining -= 1;
    if (state.player.injury.weeksRemaining <= 0) state.player.injury = null;
  }

  // Refresh dynamic transfer interest
  refreshTransferMarket(state);

  // Add headline news
  state.news.unshift({
    id: uid('news'),
    week: state.week - 1,
    season: state.seasonNumber,
    category: 'match',
    headline: playerGoals >= 3
      ? `HAT-TRICK! ${state.player.lastName} destroys ${oppClub.name}`
      : playerGoals >= 1
        ? `${state.player.lastName} on target (${rating}) as ${playerClub.shortName} ${outcome === 'W' ? 'wins' : outcome === 'D' ? 'draws' : 'falls'}`
        : `${playerClub.name} vs ${oppClub.name} ends ${homeScore}-${awayScore}`,
    body: `Match rating ${rating}/10 · ${playerGoals}G ${playerAssists}A · +${xpGained} XP · +${egoGained} Ego.`,
  });

  const summary: MatchResultSummary = {
    fixtureId,
    competition: fixture?.competition ?? 'League',
    opponentName: oppClub.name,
    opponentColor: oppClub.primaryColor,
    homeScore,
    awayScore,
    playerIsHome,
    outcome,
    playerGoals,
    playerAssists,
    chancesCreated,
    rating,
    xpGained,
    egoGained,
    trustDelta,
    reputationDelta: repDelta,
    mediaDelta,
    moments: outcomes,
  };

  state.lastMatchResult = summary;
  state.pendingMatch = null;
  return summary;
}
