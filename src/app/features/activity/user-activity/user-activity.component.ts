import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { Store } from '@ngrx/store';
import { selectUser } from '../../../core/state/auth/auth.selectors';
import { UserProgressService } from '../../../core/services/user-progress.service';
import { UserProgressResponse } from '../../../core/models/telemetry.models';
import {
  buildStepChartBars,
  chartGoalLineBottomPx,
  stepBarHeightPx,
  StepChartBar,
} from '../../../core/utils/step-chart.util';
import { StatCardComponent } from '../../../shared/components/stat-card/stat-card.component';
import { RecentActivityListComponent } from '../../../shared/components/recent-activity-list/recent-activity-list.component';

@Component({
  selector: 'app-user-activity',
  standalone: true,
  imports: [
    RouterLink,
    MatButtonModule,
    StatCardComponent,
    RecentActivityListComponent,
  ],
  templateUrl: './user-activity.component.html',
  styleUrl: './user-activity.component.scss',
})
export class UserActivityComponent {
  private readonly userProgressService = inject(UserProgressService);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);

  readonly user = this.store.selectSignal(selectUser);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly progress = signal<UserProgressResponse | null>(null);
  readonly chartBars = signal<StepChartBar[]>([]);

  constructor() {
    this.load();
  }

  load(): void {
    const userId = this.user()?.id;
    if (!userId) return;

    this.loading.set(true);
    this.error.set(null);
    this.userProgressService
      .getUserProgress(userId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.progress.set(data);
          this.chartBars.set(
            buildStepChartBars(data.activities ?? [], { maxDays: 7, fillRange: true }),
          );
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Unable to load activity. Please try again.');
          this.loading.set(false);
        },
      });
  }

  barHeightPx(steps: number): number {
    return stepBarHeightPx(steps);
  }

  goalLineBottomPx(): number {
    return chartGoalLineBottomPx();
  }
}
