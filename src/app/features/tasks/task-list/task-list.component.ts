import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AsyncPipe } from '@angular/common';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { TaskService } from '../../../core/services/task.service';
import {
  SortDirection,
  TaskProgressPageResponse,
  UserTasksSummary,
} from '../../../core/models/pagination.models';
import { nextSortState } from '../../../core/utils/table-sort.util';
import { summarizeUserTasks, taskDisplayStatus } from '../../../core/utils/user-task-status.util';
import { TaskWithProgress } from '../../../core/models/task.models';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TagChipComponent } from '../../../shared/components/tag-chip/tag-chip.component';
import { InfiniteScrollAnchorDirective } from '../../../shared/directives/infinite-scroll-anchor.directive';

type UserTaskFilter = 'all' | 'active' | 'completed';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    AsyncPipe,
    MatButtonModule,
    MatProgressSpinnerModule,
    SearchFilterComponent,
    StatusBadgeComponent,
    TagChipComponent,
    InfiniteScrollAnchorDirective,
  ],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss',
})
export class TaskListComponent {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly authService = inject(AuthService);

  readonly searchControl = this.fb.nonNullable.control('');
  readonly statusFilter = signal<UserTaskFilter>('all');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);
  readonly sortColumn = signal('name');
  readonly sortDir = signal<SortDirection>('asc');
  readonly items = signal<TaskWithProgress[]>([]);
  readonly summaryData = signal<UserTasksSummary>({ activeTasks: 0, completedTasks: 0, totalPoints: 0 });
  readonly hasMore = signal(false);
  readonly loadingMore = signal(false);

  readonly vm$ = combineLatest([
    this.searchControl.valueChanges.pipe(
      distinctUntilChanged(),
      startWith(''),
      tap(() => this.resetScroll()),
    ),
    toObservable(this.statusFilter),
    toObservable(this.sortColumn),
    toObservable(this.sortDir),
    toObservable(this.pageIndex),
  ]).pipe(
    switchMap(([search, status, sort, sortDir, page]) => {
      const userId = this.authService.getCurrentUser()?.id ?? 0;
      if (page > 0) {
        this.loadingMore.set(true);
      }
      return this.taskService
        .getUserTasks(userId, {
          search: search || undefined,
          page,
          size: this.pageSize(),
          status: status === 'all' ? undefined : status,
          sort,
          sortDir,
        })
        .pipe(
          tap((data) => this.mergePage(data, page)),
          map((data) => ({ loading: false, error: false, data: withTaskSummary(data) })),
          catchError(() =>
            of({
              loading: false,
              error: true,
              data: emptyTaskProgressPage(),
            }),
          ),
          startWith({ loading: page === 0, error: false, data: emptyTaskProgressPage() }),
        );
    }),
    takeUntilDestroyed(),
  );

  readonly displayItems = computed(() => this.items());

  setFilter(filter: UserTaskFilter): void {
    this.statusFilter.set(filter);
    this.resetScroll();
  }

  onSortFieldChange(column: string): void {
    const next = nextSortState(this.sortColumn(), this.sortDir(), column);
    this.sortColumn.set(next.sort);
    this.sortDir.set(next.sortDir);
    this.resetScroll();
  }

  loadMore(): void {
    if (!this.hasMore() || this.loadingMore()) {
      return;
    }
    this.pageIndex.update((p) => p + 1);
  }

  getPoints(task: TaskWithProgress): number {
    return task.points ?? Math.round(task.targetSteps / 10);
  }

  summary(data: TaskProgressPageResponse<TaskWithProgress>): UserTasksSummary {
    if (data.summary) return data.summary;
    if (this.items().length) return this.summaryData();
    return summarizeUserTasks(data.content);
  }

  statusFor(task: TaskWithProgress) {
    return taskDisplayStatus(task);
  }

  private resetScroll(): void {
    this.pageIndex.set(0);
    this.items.set([]);
    this.hasMore.set(false);
  }

  private mergePage(data: TaskProgressPageResponse<TaskWithProgress>, page: number): void {
    this.loadingMore.set(false);
    const merged = page === 0 ? data.content : [...this.items(), ...data.content];
    this.items.set(merged);
    this.summaryData.set(data.summary ?? summarizeUserTasks(merged));
    this.hasMore.set(data.page + 1 < data.totalPages);
  }
}

function withTaskSummary(
  data: TaskProgressPageResponse<TaskWithProgress>,
): TaskProgressPageResponse<TaskWithProgress> {
  return {
    ...data,
    summary: data.summary ?? summarizeUserTasks(data.content),
  };
}

function emptyTaskProgressPage(): TaskProgressPageResponse<TaskWithProgress> {
  return {
    content: [],
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 6,
    summary: { activeTasks: 0, completedTasks: 0, totalPoints: 0 },
  };
}
