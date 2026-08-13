export interface ActivityItem {
  id: number;
  activityDate: string;
  stepCountValue: number;
  goalStatus?: string;
  pointsEst?: number;
  hrm?: number;
  spo2?: number;
}

import { EarnedBadge, MilestoneStatus } from './gamification.models';
import { BadgeDefinition } from './gamification.models';

export interface UserProgressResponse {
  userId: number;
  fullName: string;
  email?: string;
  phone?: string;
  city?: string;
  region?: string;
  totalPoints: number;
  todaySteps: number;
  sevenDayAvg: number;
  currentStreak: number;
  globalRank: number;
  tasksCompleted: number;
  totalTasks: number;
  activeChallenges: number;
  activitiesLogged?: number;
  activities: ActivityItem[];
  rewards: string[];
  earnedBadges?: EarnedBadge[];
  lockedBadges?: BadgeDefinition[];
  milestone?: MilestoneStatus;
  deviceName: string;
  deviceSyncedAt: string;
}

export interface ActivityRequest {
  activityDate: string;
  stepCountValue: number;
  logValues?: Record<string, number>;
}

export interface ActivitySubmitResponse {
  message: string;
  activity: ActivityItem;
  totalPoints: number;
}

export const STEP_GOAL = 10000;

export type TelemetrySensorFormKey =
  | 'hrm'
  | 'steps'
  | 'respiratoryRate'
  | 'bloodPressure'
  | 'stress'
  | 'vo2Max'
  | 'hydration'
  | 'hrv';

export interface TelemetrySensorField {
  key: string;
  label: string;
  unit: string;
  formKey: TelemetrySensorFormKey;
}

export const SENSOR_FIELDS: readonly TelemetrySensorField[] = [
  { key: 'HRM', label: 'Heart Rate', unit: 'bpm', formKey: 'hrm' },
  { key: 'STEPS', label: 'Steps', unit: 'steps', formKey: 'steps' },
  { key: 'RESPIRATORY_RATE', label: 'Resp. Rate', unit: 'bpm', formKey: 'respiratoryRate' },
  { key: 'BLOOD_PRESSURE', label: 'Blood Pressure', unit: 'mmHg', formKey: 'bloodPressure' },
  { key: 'STRESS', label: 'Stress Score', unit: '0-100', formKey: 'stress' },
  { key: 'VO2_MAX', label: 'VO2 Max', unit: 'mL/kg/min', formKey: 'vo2Max' },
  { key: 'HYDRATION', label: 'Hydration', unit: '%', formKey: 'hydration' },
  { key: 'HRV', label: 'Heart Rate Var.', unit: 'ms', formKey: 'hrv' },
];
