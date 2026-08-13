import { PageResponse } from './pagination.models';
import type { MilestoneTier } from '../constants/gamification.constants';

export type { MilestoneTier };

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface EarnedBadge {
  name: string;
  description: string;
  color: string;
  earnedAt: string;
  challengeName?: string;
}

export interface MilestoneStatus {
  tier: MilestoneTier;
  progressPercent: number;
  pointsToNext: number;
  nextTier: MilestoneTier | null;
}

export interface GameJobResponse {
  message: string;
  badgesAwarded: number;
}

export interface JobRunMeta {
  lastRun: string;
  status: string;
  detail: string;
}

export interface PlatformJobStatus {
  rank: JobRunMeta;
  game: JobRunMeta;
}

export interface AdminUserRow {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  region: string;
  totalPoints: number;
  globalRank: number;
  badges: number;
}

export type AdminUsersPage = PageResponse<AdminUserRow>;
