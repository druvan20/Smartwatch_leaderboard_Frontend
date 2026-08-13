import { gamificationFeature } from './gamification.reducer';

export const {
  selectGamificationState,
  selectProgress,
  selectLoading,
  selectError,
  selectPlatformJobs,
  selectLastGameMessage,
} = gamificationFeature;
