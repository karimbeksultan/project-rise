import {
  CareerState,
  Club,
  SquadRole,
  TransferInterest,
  TransferInterestLevel,
  TransferOffer,
} from '../types/game';
import { clamp, uid } from './math';

export function interestLevelFromScore(score: number): TransferInterestLevel {
  if (score >= 92) return 'Preparing an Offer';
  if (score >= 82) return 'Serious Interest';
  if (score >= 68) return 'Initial Interest';
  if (score >= 52) return 'Scouting';
  if (score >= 38) return 'Monitoring';
  return 'No Interest';
}

export function determineSquadRole(playerOvr: number, club: Club, positionCompetitionOvr: number): SquadRole {
  const diff = playerOvr - positionCompetitionOvr;
  if (playerOvr >= club.attackRating + 6 && diff >= 4) return 'Key Player';
  if (playerOvr >= club.attackRating + 2 && diff >= 1) return 'Star Player';
  if (diff >= -1) return 'Regular Starter';
  if (diff >= -5) return 'Important Player';
  if (diff >= -10) return 'Rotation Player';
  return 'Prospect';
}

export function evaluateClubInterest(state: CareerState, club: Club): TransferInterest {
  const { player, stats, contract } = state;
  const samePosPlayers = club.squad.filter((p) => {
    if (player.position === 'ST' || player.position === 'CF') return p.position === 'ST' || p.position === 'CF';
    return p.position === player.position;
  });
  const bestInPos = samePosPlayers.reduce((max, p) => Math.max(max, p.overall), club.attackRating - 8);
  const eliteDepthCount = samePosPlayers.filter((p) => p.overall >= 82).length;

  // 1. Ability & Potential fit against club stature
  const targetOvr = club.reputation - 5;
  const ovrGap = player.overall - targetOvr;
  let score = 46;
  if (ovrGap >= -2 && ovrGap <= 10) score += 22;
  else if (ovrGap > 10) score += 16; // superstar slightly above club
  else if (ovrGap >= -8) score += 10; // project signing
  else score -= Math.abs(ovrGap + 8) * 3.8;

  // Potential bonus especially for youth-focused clubs
  const potBonus = Math.max(0, player.potential - player.overall) * (club.youthFocus / 160);
  if (player.age <= 22) score += potBonus * 2.1;

  // 2. Performance (goals, assists, match rating, form)
  const avgRating = stats.seasonMatches > 0 ? stats.seasonRatingSum / stats.seasonMatches : 6.7;
  score += (avgRating - 6.6) * 14;
  score += Math.min(20, stats.seasonGoals * 1.1 + stats.seasonAssists * 0.9);
  score += (player.form - 60) * 0.16;
  score += (player.reputation - 45) * 0.22;

  // 3. Squad depth penalty (real clubs avoid stacking 3 elite strikers)
  let reason = '';
  if (eliteDepthCount >= 2 && player.overall < bestInPos + 3) {
    score -= 18;
    reason = `Already stacked at ${player.position}; monitoring only.`;
  } else if (player.overall > bestInPos + 2) {
    score += 13;
    reason = `Immediate upgrade needed at ${player.position}.`;
  } else if (player.age <= 20 && club.youthFocus >= 82) {
    score += 10;
    reason = `Matches club’s youth development project.`;
  } else if (stats.seasonGoals >= 10) {
    reason = `Impressed scouts with prolific scoring form.`;
  } else {
    reason = `Tracking tactical fit for ${club.playStyle.toLowerCase()} system.`;
  }

  // 4. Tactical / Archetype synergy
  if (club.playStyle === 'Attacking' && ['Predator', 'Complete Striker', 'Destroyer'].includes(player.archetype)) score += 6;
  if (club.playStyle === 'Possession' && ['Playmaker', 'Genius', 'Spatial Manipulator'].includes(player.archetype)) score += 6;
  if (club.playStyle === 'Counter' && player.archetype === 'Speedster') score += 7;

  // 5. Financial affordability
  const estimatedFee = estimateTransferFeeMillions(player.overall, player.potential, player.age, player.reputation);
  if (club.budget < estimatedFee * 0.7 && player.overall > club.reputation - 2) {
    score -= 22;
    reason = `Transfer fee likely exceeds current club budget.`;
  }

  // 6. Contract situation & God Mode reputation boost
  if (contract.yearsRemaining <= 1) score += 8;
  if (state.settings.cheats.godMode) score += 10;
  if (state.settings.cheats.guaranteedTransfers) score = Math.max(score, 94);

  // Small dynamic variance so interest shifts organically
  score = clamp(Math.round(score + (Math.random() * 8 - 4)), 5, 99);

  const preferredRole = determineSquadRole(player.overall, club, bestInPos);

  return {
    clubId: club.id,
    score,
    level: interestLevelFromScore(score),
    reason,
    preferredRole,
    lastUpdatedWeek: state.week,
    scoutedMatches: Math.min(12, Math.max(1, Math.round(score / 12))),
  };
}

export function estimateTransferFeeMillions(ovr: number, pot: number, age: number, rep: number): number {
  const base = Math.pow(Math.max(50, ovr) / 56, 5.2) * 2.2;
  const potFactor = age <= 23 ? 1 + (pot - ovr) * 0.045 : 1;
  const ageFactor = age >= 30 ? Math.max(0.35, 1 - (age - 29) * 0.1) : 1;
  const repFactor = 0.85 + rep / 200;
  return Math.max(0.8, Math.round(base * potFactor * ageFactor * repFactor * 10) / 10);
}

export function estimateWeeklySalary(ovr: number, clubRep: number, role: SquadRole): number {
  const base = Math.pow(Math.max(55, ovr) / 58, 5.1) * 3200;
  const clubMult = 0.7 + clubRep / 120;
  const roleMult: Record<SquadRole, number> = {
    Prospect: 0.65,
    'Rotation Player': 0.85,
    'Important Player': 1.0,
    'Regular Starter': 1.15,
    'Star Player': 1.35,
    'Key Player': 1.6,
  };
  return Math.round((base * clubMult * roleMult[role]) / 100) * 100;
}

export function refreshTransferMarket(state: CareerState): void {
  const currentClub = state.clubs.find((c) => c.id === state.clubId);
  const candidates = state.clubs.filter((c) => c.id !== state.clubId);

  const interests: TransferInterest[] = [];
  for (const club of candidates) {
    const ti = evaluateClubInterest(state, club);
    if (ti.score >= 38) interests.push(ti);
  }
  interests.sort((a, b) => b.score - a.score);
  state.transferInterest = interests.slice(0, 24);

  // Decrement existing offer timers
  state.offers = state.offers
    .map((o) => ({ ...o, expiresInWeeks: o.expiresInWeeks - 1 }))
    .filter((o) => o.expiresInWeeks > 0 && o.status !== 'rejected');

  // Generate official bids during open transfer windows (or if guaranteedTransfers cheat is on)
  const windowOpen = state.transferWindow !== 'closed' || state.settings.cheats.guaranteedTransfers;
  if (!windowOpen) return;

  const existingOfferClubIds = new Set(state.offers.map((o) => o.clubId));
  const topInterested = interests.filter((i) => i.score >= 76 && !existingOfferClubIds.has(i.clubId));

  for (const ti of topInterested.slice(0, 3)) {
    const prob = state.settings.cheats.guaranteedTransfers ? 0.9 : clamp((ti.score - 65) / 80, 0.12, 0.55);
    if (Math.random() < prob && state.offers.length < 5) {
      const club = state.clubs.find((c) => c.id === ti.clubId);
      if (!club) continue;
      const isLoan = state.player.age <= 20 && currentClub && club.reputation <= currentClub.reputation + 2 && Math.random() < 0.35;
      state.offers.push(createOfferFromClub(state, club, ti.preferredRole, isLoan ? 'loan' : 'permanent'));
      state.news.unshift({
        id: uid('news'),
        week: state.week,
        season: state.seasonNumber,
        category: 'transfer',
        headline: `${club.name} submits ${isLoan ? 'loan proposal' : 'official bid'}`,
        body: `${club.name} (${ti.preferredRole}) has officially entered talks with ${state.agent.name}. ${ti.reason}`,
      });
    }
  }
}

export function createOfferFromClub(
  state: CareerState,
  club: Club,
  role: SquadRole,
  type: 'permanent' | 'loan' | 'loan_to_buy'
): TransferOffer {
  const fee = type === 'loan' ? 0 : estimateTransferFeeMillions(state.player.overall, state.player.potential, state.player.age, state.player.reputation);
  const salary = estimateWeeklySalary(state.player.overall, club.reputation, role);
  return {
    id: uid('off'),
    clubId: club.id,
    type,
    feeMillions: fee,
    weeklySalary: salary,
    years: type === 'loan' ? 1 : 4,
    signingBonus: type === 'loan' ? 0 : Math.round(salary * 18),
    goalBonus: Math.round(salary * 0.12),
    assistBonus: Math.round(salary * 0.08),
    trophyBonus: Math.round(salary * 4),
    releaseClause: Math.round(Math.max(12, fee * 2.1) * 1_000_000),
    squadRole: role,
    expiresInWeeks: 4,
    status: 'pending',
    counterCount: 0,
  };
}

export function acceptOffer(state: CareerState, offerId: string): { ok: boolean; message: string } {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return { ok: false, message: 'Offer not found.' };
  const newClub = state.clubs.find((c) => c.id === offer.clubId);
  const oldClub = state.clubs.find((c) => c.id === state.clubId);
  if (!newClub) return { ok: false, message: 'Destination club missing.' };

  const parentId = offer.type === 'loan' ? state.clubId : undefined;

  state.transferHistory.unshift({
    season: state.seasonNumber,
    fromClubName: oldClub ? oldClub.name : 'Academy',
    toClubName: newClub.name,
    feeMillions: offer.feeMillions,
    type: offer.type === 'loan' ? 'loan' : 'permanent',
    salary: offer.weeklySalary,
  });

  state.clubId = newClub.id;
  state.leagueId = newClub.leagueId;
  state.contract = {
    clubId: newClub.id,
    yearsRemaining: offer.years,
    weeklySalary: offer.weeklySalary,
    signingBonus: offer.signingBonus,
    goalBonus: offer.goalBonus,
    assistBonus: offer.assistBonus,
    trophyBonus: offer.trophyBonus,
    releaseClause: offer.releaseClause,
    squadRole: offer.squadRole,
    isLoan: offer.type === 'loan',
    parentClubId: parentId,
  };
  state.stats.totalEarnings += offer.signingBonus;
  state.player.managerTrust = offer.squadRole === 'Key Player' ? 78 : offer.squadRole === 'Star Player' ? 72 : 58;
  state.player.reputation = clamp(state.player.reputation + (newClub.reputation - (oldClub?.reputation ?? 65)) * 0.4, 15, 100);
  state.player.mediaAttention = clamp(state.player.mediaAttention + 10, 0, 100);
  state.agent.trust = clamp(state.agent.trust + 6, 0, 100);

  offer.status = 'accepted';
  state.offers = [];

  state.news.unshift({
    id: uid('news'),
    week: state.week,
    season: state.seasonNumber,
    category: 'transfer',
    headline: `HERE WE GO! ${state.player.lastName} signs for ${newClub.name}`,
    body: `${offer.type === 'loan' ? 'Season-long loan deal' : `€${offer.feeMillions}M permanent transfer`} confirmed as a ${offer.squadRole} on €${offer.weeklySalary.toLocaleString()}/wk.`,
  });

  return { ok: true, message: `Signed for ${newClub.name} as ${offer.squadRole}!` };
}

export function negotiateOffer(
  state: CareerState,
  offerId: string,
  terms: { salaryPctIncrease: number; requestedRole: SquadRole; releaseClauseMillions: number }
): { accepted: boolean; message: string } {
  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) return { accepted: false, message: 'Offer expired.' };
  offer.counterCount += 1;
  offer.status = 'negotiating';

  const agentBonus = (state.agent.negotiationSkill - 70) * 0.4;
  const maxGreed = state.settings.cheats.guaranteedTransfers ? 100 : 18 + agentBonus;

  if (terms.salaryPctIncrease <= maxGreed) {
    offer.weeklySalary = Math.round((offer.weeklySalary * (1 + terms.salaryPctIncrease / 100)) / 100) * 100;
    offer.squadRole = terms.requestedRole;
    offer.releaseClause = Math.round(terms.releaseClauseMillions * 1_000_000);
    return { accepted: true, message: 'The club accepted your revised contract terms!' };
  }

  if (offer.counterCount >= 3) {
    offer.status = 'rejected';
    state.offers = state.offers.filter((o) => o.id !== offerId);
    return { accepted: false, message: 'Talks broke down. The club withdrew its offer.' };
  }

  // Club counters halfway
  const half = Math.round(terms.salaryPctIncrease * 0.45);
  offer.weeklySalary = Math.round((offer.weeklySalary * (1 + half / 100)) / 100) * 100;
  return { accepted: false, message: `Club countered at +${half}% salary instead. Try again or accept.` };
}
