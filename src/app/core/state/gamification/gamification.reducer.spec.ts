import { GamificationActions } from './gamification.actions';
import { gamificationFeature, initialGamificationState } from './gamification.reducer';

describe('gamification reducer', () => {
  it('loads profile success', () => {
    const progress = { userId: 2, fullName: 'Jane', totalPoints: 100, rewards: [] } as never;
    const state = gamificationFeature.reducer(
      initialGamificationState,
      GamificationActions.loadProfileSuccess({ progress }),
    );
    expect(state.progress).toEqual(progress);
    expect(state.loading).toBeFalse();
  });

  it('marks loading and failure states', () => {
    const loading = gamificationFeature.reducer(
      initialGamificationState,
      GamificationActions.loadProfile({ userId: 1 }),
    );
    expect(loading.loading).toBeTrue();
    const failed = gamificationFeature.reducer(loading, GamificationActions.loadProfileFailure());
    expect(failed.error).toBeTrue();
    expect(failed.loading).toBeFalse();
  });

  it('records game trigger success', () => {
    const withJobs = {
      ...initialGamificationState,
      platformJobs: {
        rank: { lastRun: 'a', status: 'Success', detail: 'x' },
        game: { lastRun: 'b', status: 'Success', detail: 'y' },
      },
    };
    const state = gamificationFeature.reducer(
      withJobs,
      GamificationActions.triggerGameSuccess({ message: 'done', badgesAwarded: 3 }),
    );
    expect(state.lastGameMessage).toBe('done');
    expect(state.platformJobs?.game.detail).toContain('3');
  });
});
