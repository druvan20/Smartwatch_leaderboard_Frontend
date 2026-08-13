import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { forkJoin } from 'rxjs';
import { selectUser } from '../../core/state/auth/auth.selectors';
import { UserProgressService } from '../../core/services/user-progress.service';
import { ChallengeService } from '../../core/services/challenge.service';
import { UserProgressResponse } from '../../core/models/telemetry.models';
import {
  buildStepChartBars,
  chartGoalLineBottomPx,
  stepBarHeightPx,
  StepChartBar,
} from '../../core/utils/step-chart.util';
import { Challenge } from '../../core/models/challenge.models';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { RecentActivityListComponent } from '../../shared/components/recent-activity-list/recent-activity-list.component';
import { QuickActionCardComponent } from '../../shared/components/quick-action-card/quick-action-card.component';
import { TaskService } from '../../core/services/task.service';
import { TaskWithProgress } from '../../core/models/task.models';
import { taskDisplayStatus } from '../../core/utils/user-task-status.util';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    StatCardComponent,
    RecentActivityListComponent,
    QuickActionCardComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly Math = Math;
  readonly today = new Date();
  private readonly store = inject(Store);
  private readonly userProgressService = inject(UserProgressService);
  private readonly challengeService = inject(ChallengeService);
  private readonly taskService = inject(TaskService);
  private readonly destroyRef = inject(DestroyRef);

  readonly user = this.store.selectSignal(selectUser);
  readonly loading = signal(true);
  readonly progress = signal<UserProgressResponse | null>(null);
  readonly challenges = signal<Challenge[]>([]);
  readonly taskProgress = signal<TaskWithProgress[]>([]);
  readonly chartBars = signal<StepChartBar[]>([]);

  constructor() {
    const userId = this.user()?.id;
    if (!userId) return;

    forkJoin({
      progress: this.userProgressService.getUserProgress(userId),
      challenges: this.challengeService.getChallenges({ page: 0, size: 10, status: 'active' }),
      tasks: this.taskService.getUserTasks(userId, { page: 0, size: 10 }),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ progress, challenges, tasks }) => {
          this.progress.set(progress);
          this.challenges.set(challenges.content.slice(0, 2));
          this.taskProgress.set(tasks.content);
          this.chartBars.set(
            buildStepChartBars(progress.activities ?? [], { maxDays: 14, fillRange: true }),
          );
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  syncedLabel(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const hrs = Math.max(1, Math.round(diff / 3600000));
    return `synced ${hrs} hr${hrs === 1 ? '' : 's'} ago`;
  }

  barHeightPx(steps: number): number {
    return stepBarHeightPx(steps);
  }

  goalLineBottomPx(): number {
    return chartGoalLineBottomPx();
  }

  taskPercent(task: TaskWithProgress): number {
    return task.progressPercent ?? 0;
  }

  taskStatusLabel(task: TaskWithProgress): string {
    const status = taskDisplayStatus(task);
    if (status === 'completed') return 'Completed';
    if (status === 'active') return 'Active';
    return 'Inactive';
  }

  taskStatusClass(task: TaskWithProgress): string {
    return taskDisplayStatus(task);
  }

  badgeClass(reward: string, index: number): string {
    const classes = ['orange', 'purple', 'green'];
    return classes[index % classes.length];
  }

}
