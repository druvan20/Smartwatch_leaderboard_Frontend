import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, startWith, switchMap } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { TaskService } from '../../../core/services/task.service';
import { taskDisplayStatus } from '../../../core/utils/user-task-status.util';
import { TagChipComponent } from '../../../shared/components/tag-chip/tag-chip.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TaskWithProgress } from '../../../core/models/task.models';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    TagChipComponent,
    StatusBadgeComponent,
  ],
  templateUrl: './task-detail.component.html',
  styleUrl: './task-detail.component.scss',
})
export class TaskDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly taskService = inject(TaskService);
  private readonly authService = inject(AuthService);

  readonly participantColumns = ['fullName', 'email', 'region', 'joinedAt'];
  participantPage = 0;
  participantSize = 5;

  readonly vm$ = this.route.paramMap.pipe(
    switchMap((params) => {
      const id = Number(params.get('id'));
      const userId = this.authService.getCurrentUser()?.id;
      const userTasks$ = userId
        ? this.taskService.getUserTasks(userId, { page: 0, size: 100 })
        : of(null);

      return forkJoin({
        task: this.taskService.getTask(id),
        userTasks: userTasks$,
      }).pipe(
        switchMap(({ task, userTasks }) =>
          this.taskService.getTaskParticipants(id, { page: this.participantPage, size: this.participantSize }).pipe(
            map((participants) => {
              const userTask = userTasks?.content.find((t) => t.id === id) as TaskWithProgress | undefined;
              return {
                loading: false,
                error: false,
                task,
                userTask,
                participants,
              };
            }),
          ),
        ),
        catchError(() =>
          of({ loading: false, error: true, task: null, userTask: null, participants: null }),
        ),
        startWith({ loading: true, error: false, task: null, userTask: null, participants: null }),
      );
    }),
    takeUntilDestroyed(),
  );

  statusFor(userTask: TaskWithProgress | null | undefined, taskActive: boolean) {
    if (userTask) {
      return taskDisplayStatus(userTask);
    }
    return taskActive ? 'active' : 'inactive';
  }

  onParticipantPage(event: PageEvent): void {
    this.participantPage = event.pageIndex;
    this.participantSize = event.pageSize;
  }
}
