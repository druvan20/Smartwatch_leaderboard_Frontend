import { inject, Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { catchError, map, of, tap } from 'rxjs';
import { GamificationService } from '../../services/gamification.service';
import { UserProgressService } from '../../services/user-progress.service';
import { computeMilestone } from '../../utils/milestone.util';
import { BADGE_CATALOG } from '../../constants/gamification.constants';
import { EarnedBadge } from '../../models/gamification.models';
import { UserProgressResponse } from '../../models/telemetry.models';
import { GamificationActions } from './gamification.actions';
import {
  selectError,
  selectLastGameMessage,
  selectLoading,
  selectPlatformJobs,
  selectProgress,
} from './gamification.selectors';

@Injectable({ providedIn: 'root' })
export class GamificationFacade {
  private readonly store = inject(Store);
  private readonly progressService = inject(UserProgressService);
  private readonly gamificationService = inject(GamificationService);

  readonly progress = this.store.selectSignal(selectProgress);
  readonly loading = this.store.selectSignal(selectLoading);
  readonly error = this.store.selectSignal(selectError);
  readonly platformJobs = this.store.selectSignal(selectPlatformJobs);
  readonly lastGameMessage = this.store.selectSignal(selectLastGameMessage);

  loadProfile(userId: number): void {
    this.store.dispatch(GamificationActions.loadProfile({ userId }));
    this.progressService
      .getUserProgress(userId)
      .pipe(
        map((raw) => this.enrichProgress(raw)),
        tap((progress) => this.store.dispatch(GamificationActions.loadProfileSuccess({ progress }))),
        catchError(() => {
          this.store.dispatch(GamificationActions.loadProfileFailure());
          return of(null);
        }),
      )
      .subscribe();
  }

  loadPlatformJobs(): void {
    this.gamificationService.getPlatformJobs().subscribe({
      next: (jobs) => this.store.dispatch(GamificationActions.setPlatformJobs({ jobs })),
    });
  }

  triggerGame(): void {
    this.gamificationService.triggerGamification().subscribe({
      next: (res) => {
        this.store.dispatch(
          GamificationActions.triggerGameSuccess({
            message: res.message,
            badgesAwarded: res.badgesAwarded,
          }),
        );
      },
    });
  }

  clear(): void {
    this.store.dispatch(GamificationActions.clearProfile());
  }

  private enrichProgress(raw: UserProgressResponse): UserProgressResponse {
    const earnedBadges =
      raw.earnedBadges ??
      (raw.rewards || []).map((name, index) => this.toEarnedBadge(name, index));
    const earnedNames = new Set(earnedBadges.map((b) => b.name));
    const lockedBadges =
      raw.lockedBadges ?? BADGE_CATALOG.filter((b) => !earnedNames.has(b.name));
    return {
      ...raw,
      activitiesLogged: raw.activitiesLogged ?? raw.activities?.length ?? 0,
      milestone: raw.milestone ?? computeMilestone(raw.totalPoints),
      earnedBadges,
      lockedBadges,
    };
  }

  private toEarnedBadge(name: string, index: number): EarnedBadge {
    const def = BADGE_CATALOG.find((b) => b.name === name);
    return {
      name,
      description: def?.description ?? 'Achievement unlocked',
      color: def?.color ?? 'orange',
      earnedAt: new Date(Date.now() - index * 86400000 * 3).toISOString().slice(0, 10),
      challengeName: index % 2 === 0 ? 'Summer Run' : 'Morning Journey',
    };
  }
}
