import { BadgeDefinition } from '../models/gamification.models';

export const BADGE_CATALOG: BadgeDefinition[] = [
  { id: 'early-bird', name: 'Early Bird', description: 'Log 5 activities before 9 AM', color: 'orange' },
  {
    id: 'weekend-warrior',
    name: 'Weekend Warrior',
    description: 'Log activity on 3 consecutive weekends',
    color: 'purple',
  },
  {
    id: 'consistent-performer',
    name: 'Consistent Performer',
    description: 'Log activity 14 consecutive days',
    color: 'green',
  },
  { id: 'goal-getter', name: 'Goal-Getter', description: 'Hit 10,000-step goal 10 days/month', color: 'blue' },
  { id: 'night-owl', name: 'Night Owl', description: 'Log activity after 9 PM, 5 times', color: 'indigo' },
  { id: 'step-master', name: 'Step Master', description: 'Log 15,000 steps in a single day', color: 'teal' },
];

export const MILESTONE_TIERS = ['Novice', 'Athlete', 'Champion'] as const;
export type MilestoneTier = (typeof MILESTONE_TIERS)[number];

export const MILESTONE_POINT_THRESHOLDS = {
  Athlete: 2500,
  Champion: 5000,
} as const;
