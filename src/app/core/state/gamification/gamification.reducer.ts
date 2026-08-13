import { createFeature, createReducer, on } from '@ngrx/store';
import { PlatformJobStatus } from '../../models/gamification.models';
import { UserProgressResponse } from '../../models/telemetry.models';
import { GamificationActions } from './gamification.actions';

export interface GamificationState {
  progress: UserProgressResponse | null;
  loading: boolean;
  error: boolean;
  platformJobs: PlatformJobStatus | null;
  lastGameMessage: string | null;
}

export const initialGamificationState: GamificationState = {
  progress: null,
  loading: false,
  error: false,
  platformJobs: null,
  lastGameMessage: null,
};

export const gamificationFeature = createFeature({
  name: 'gamification',
  reducer: createReducer(
    initialGamificationState,
    on(GamificationActions.loadProfile, (state) => ({
      ...state,
      loading: true,
      error: false,
    })),
    on(GamificationActions.loadProfileSuccess, (state, { progress }) => ({
      ...state,
      progress,
      loading: false,
      error: false,
    })),
    on(GamificationActions.loadProfileFailure, (state) => ({
      ...state,
      loading: false,
      error: true,
    })),
    on(GamificationActions.clearProfile, () => initialGamificationState),
    on(GamificationActions.setPlatformJobs, (state, { jobs }) => ({
      ...state,
      platformJobs: jobs,
    })),
    on(GamificationActions.triggerGameSuccess, (state, { message, badgesAwarded }) => ({
      ...state,
      lastGameMessage: message,
      platformJobs: state.platformJobs
        ? {
            ...state.platformJobs,
            game: {
              lastRun: new Date().toISOString(),
              status: 'Success',
              detail: `${badgesAwarded} badges awarded`,
            },
          }
        : state.platformJobs,
    })),
  ),
});
