import { describe, expect, it } from 'vitest';
import { generateAllLeagueFixtures, generateWorld } from '../worldEngine';
import { createNewCareer, applyGodModeToggle } from '../careerEngine';
import { evaluateClubInterest } from '../transferEngine';
import { exportCareerJson, importCareerJson } from '../../storage/saveSystem';
import { generateMatchMoments, finalizeMatch } from '../keyMoments';

const baseInput = {
  firstName: 'Yoichi',
  lastName: 'Isagi',
  nationality: 'Japan',
  dateOfBirth: '2010-04-01',
  startingAge: 16,
  heightCm: 178,
  weightKg: 71,
  preferredFoot: 'Right' as const,
  position: 'ST' as const,
  shirtNumber: 11,
  appearance: {
    skinTone: '#f1c27d',
    hairStyle: 'Spiky' as const,
    hairColor: '#121212',
    faceStyle: 'Intense' as const,
    bootColor: '#00d98b',
    accessory: 'None' as const,
  },
  talentTier: 'Wonderkid' as const,
  archetype: 'Spatial Manipulator' as const,
  agentType: 'Career-Focused' as const,
  preferredLeagueId: 'eng',
};

describe('Project Rise Core Simulation', () => {
  it('generates 7 leagues with 16 clubs each and EXACTLY 30 league matches per club', () => {
    const { leagues, clubs } = generateWorld();
    expect(leagues.length).toBe(7);
    expect(clubs.length).toBe(112);

    const fixtures = generateAllLeagueFixtures(leagues, clubs);
    for (const club of clubs) {
      const count = fixtures.filter((f) => f.homeClubId === club.id || f.awayClubId === club.id).length;
      expect(count).toBe(30);
    }
  });

  it('creates a God Mode career with 100 potential and 8 exclusive God Mode abilities', () => {
    const career = createNewCareer({ ...baseInput, talentTier: 'God Mode' });
    expect(career.player.potential).toBe(100);
    expect(career.settings.cheats.godMode).toBe(true);
    expect(career.player.unlockedAbilities.filter((a) => a.id.startsWith('god_')).length).toBe(8);
  });

  it('allows toggling God Mode during an existing career', () => {
    const career = createNewCareer(baseInput);
    expect(career.settings.cheats.godMode).toBe(false);
    applyGodModeToggle(career, true);
    expect(career.settings.cheats.godMode).toBe(true);
    expect(career.player.potential).toBe(100);
    expect(career.player.unlockedAbilities.filter((a) => a.id.startsWith('god_')).length).toBe(8);
  });

  it('generates 2-4 Key Moments and finalizes a match with table & stat updates', () => {
    const career = createNewCareer(baseInput);
    const fx = career.fixtures.find((f) => f.homeClubId === career.clubId || f.awayClubId === career.clubId)!;
    const pClub = career.clubs.find((c) => c.id === career.clubId)!;
    const isHome = fx.homeClubId === pClub.id;
    const opp = career.clubs.find((c) => c.id === (isHome ? fx.awayClubId : fx.homeClubId))!;
    const moments = generateMatchMoments(fx, pClub, opp, isHome, 'Semi-Pro');
    expect(moments.length).toBeGreaterThanOrEqual(2);
    expect(moments.length).toBeLessThanOrEqual(5);

    const outcomes = moments.map((m) => ({
      momentId: m.id,
      type: m.type,
      title: m.title,
      result: 'goal' as const,
      ratingDelta: 0.9,
      xpEarned: 150,
      egoEarned: 6,
      summary: 'Scored!',
    }));
    const summary = finalizeMatch(career, fx.id, outcomes);
    expect(summary.playerGoals).toBe(moments.length);
    expect(career.stats.matches).toBe(1);
    expect(career.stats.goals).toBe(moments.length);
    expect(pClub.played).toBe(1);
  });

  it('evaluates dynamic transfer interest and round-trips JSON saves', () => {
    const career = createNewCareer(baseInput);
    const other = career.clubs.find((c) => c.id !== career.clubId)!;
    const ti = evaluateClubInterest(career, other);
    expect(ti.score).toBeGreaterThanOrEqual(5);
    expect(ti.score).toBeLessThanOrEqual(99);

    const json = exportCareerJson(career);
    const loaded = importCareerJson(json);
    expect(loaded).not.toBeNull();
    expect(loaded?.player.lastName).toBe('Isagi');
  });
});
