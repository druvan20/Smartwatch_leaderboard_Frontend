import { MILESTONE_POINT_THRESHOLDS } from '../constants/gamification.constants';
import { MilestoneStatus, MilestoneTier } from '../models/gamification.models';

export function resolveMilestoneTier(totalPoints: number): MilestoneTier {
  if (totalPoints >= MILESTONE_POINT_THRESHOLDS.Champion) return 'Champion';
  if (totalPoints >= MILESTONE_POINT_THRESHOLDS.Athlete) return 'Athlete';
  return 'Novice';
}

export function computeMilestone(totalPoints: number): MilestoneStatus {
  const tier = resolveMilestoneTier(totalPoints);
  if (tier === 'Champion') {
    return { tier, progressPercent: 100, pointsToNext: 0, nextTier: null };
  }
  if (tier === 'Athlete') {
    const floor = MILESTONE_POINT_THRESHOLDS.Athlete;
    const ceiling = MILESTONE_POINT_THRESHOLDS.Champion;
    const span = ceiling - floor;
    const progress = totalPoints - floor;
    return {
      tier,
      progressPercent: Math.min(100, Math.round((progress / span) * 100)),
      pointsToNext: Math.max(0, ceiling - totalPoints),
      nextTier: 'Champion',
    };
  }
  const ceiling = MILESTONE_POINT_THRESHOLDS.Athlete;
  return {
    tier: 'Novice',
    progressPercent: Math.min(100, Math.round((totalPoints / ceiling) * 100)),
    pointsToNext: Math.max(0, ceiling - totalPoints),
    nextTier: 'Athlete',
  };
}
