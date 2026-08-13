import { PageResponse } from './pagination.models';

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  region: string;
  totalPoints: number;
  activities: number;
  badges: number;
  trend: 'up' | 'down';
}

export type LeaderboardPage = PageResponse<LeaderboardEntry>;

export interface RankJobResponse {
  message: string;
  recordsUpdated: number;
}
