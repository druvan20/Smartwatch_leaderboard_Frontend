import { computeMilestone, resolveMilestoneTier } from './milestone.util';

describe('milestone.util', () => {
  it('resolves tiers from points', () => {
    expect(resolveMilestoneTier(100)).toBe('Novice');
    expect(resolveMilestoneTier(3000)).toBe('Athlete');
    expect(resolveMilestoneTier(6000)).toBe('Champion');
  });

  it('computes progress toward next tier', () => {
    const novice = computeMilestone(1250);
    expect(novice.tier).toBe('Novice');
    expect(novice.nextTier).toBe('Athlete');
    expect(novice.pointsToNext).toBe(1250);

    const champion = computeMilestone(8000);
    expect(champion.tier).toBe('Champion');
    expect(champion.progressPercent).toBe(100);
    expect(champion.nextTier).toBeNull();

    const athlete = computeMilestone(3000);
    expect(athlete.tier).toBe('Athlete');
    expect(athlete.nextTier).toBe('Champion');
    expect(athlete.progressPercent).toBeGreaterThan(0);
  });
});
