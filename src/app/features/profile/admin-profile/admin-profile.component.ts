import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Store } from '@ngrx/store';
import { LeaderboardService } from '../../../core/services/leaderboard.service';
import { GamificationService } from '../../../core/services/gamification.service';
import { ToastService } from '../../../core/services/toast.service';
import { BADGE_CATALOG } from '../../../core/constants/gamification.constants';
import { GamificationFacade } from '../../../core/state/gamification/gamification.facade';
import { GamificationActions } from '../../../core/state/gamification/gamification.actions';
import { selectUser } from '../../../core/state/auth/auth.selectors';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './admin-profile.component.html',
  styleUrl: './admin-profile.component.scss',
})
export class AdminProfileComponent implements OnInit {
  private readonly store = inject(Store);
  private readonly gamification = inject(GamificationFacade);
  private readonly gamificationService = inject(GamificationService);
  private readonly leaderboardService = inject(LeaderboardService);
  private readonly toast = inject(ToastService);

  readonly user = this.store.selectSignal(selectUser);
  readonly platformJobs = this.gamification.platformJobs;
  readonly lastGameMessage = this.gamification.lastGameMessage;
  readonly badgeCatalog = BADGE_CATALOG;
  readonly rankRunning = signal(false);
  readonly gameRunning = signal(false);
  readonly rankMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.gamification.loadPlatformJobs();
  }

  triggerRank(): void {
    this.rankRunning.set(true);
    this.leaderboardService.triggerRanking().subscribe({
      next: (res) => {
        this.rankMessage.set(res.message);
        this.toast.success(res.message, 'Ranking Job Completed');
        this.rankRunning.set(false);
        this.gamification.loadPlatformJobs();
      },
      error: () => this.rankRunning.set(false),
    });
  }

  triggerGame(): void {
    this.gameRunning.set(true);
    this.gamificationService.triggerGamification().subscribe({
      next: (res) => {
        this.store.dispatch(
          GamificationActions.triggerGameSuccess({
            message: res.message,
            badgesAwarded: res.badgesAwarded,
          }),
        );
        this.toast.success(res.message, 'Gamification Job Completed');
        this.gameRunning.set(false);
        this.gamification.loadPlatformJobs();
      },
      error: () => this.gameRunning.set(false),
    });
  }

  formatJobTime(iso: string | undefined): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString();
  }
}
