import { AsyncPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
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
import { TaskService } from '../../../core/services/task.service';
import { ToastService } from '../../../core/services/toast.service';
import { Task } from '../../../core/models/task.models';
import { PageResponse, SortDirection } from '../../../core/models/pagination.models';
import { nextSortState, sortIndicator } from '../../../core/utils/table-sort.util';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { TagChipComponent } from '../../../shared/components/tag-chip/tag-chip.component';
import { InfiniteScrollAnchorDirective } from '../../../shared/directives/infinite-scroll-anchor.directive';

type StatusFilter = 'all' | 'active' | 'inactive';

@Component({
  selector: 'app-tasks-list',
  standalone: true,
  imports: [
    AsyncPipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    SearchFilterComponent,
    StatusBadgeComponent,
    TagChipComponent,
    InfiniteScrollAnchorDirective,
  ],
  templateUrl: './tasks-list.component.html',
  styleUrl: './tasks-list.component.scss',
})
export class TasksListComponent {
  private readonly fb = inject(FormBuilder);
  private readonly taskService = inject(TaskService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly displayedColumns = ['id', 'name', 'description', 'requiredTags', 'steps', 'points', 'status', 'actions'];
  readonly searchControl = this.fb.nonNullable.control('');
  readonly statusFilter = signal<StatusFilter>('all');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(5);
  readonly sortColumn = signal('name');
  readonly sortDir = signal<SortDirection>('asc');
  readonly showSuccess = signal(false);
  readonly successMessage = signal('Task created successfully!');
  readonly items = signal<Task[]>([]);
  readonly hasMore = signal(false);
  readonly loadingMore = signal(false);
  readonly reloadTick = signal(0);
  readonly totalElements = signal(0);

  readonly displayItems = computed(() => this.items());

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
    toObservable(this.reloadTick),
    this.route.queryParamMap,
  ]).pipe(
    tap(([, , , , , , params]) => {
      if (params.get('created')) {
        this.successMessage.set('Task created successfully!');
        this.showSuccess.set(true);
        this.router.navigate([], { queryParams: {}, replaceUrl: true });
      } else if (params.get('updated')) {
        this.successMessage.set('Task updated successfully!');
        this.showSuccess.set(true);
        this.router.navigate([], { queryParams: {}, replaceUrl: true });
      }
    }),
    switchMap(([search, status, sort, sortDir, page]) => {
      if (page > 0) {
        this.loadingMore.set(true);
      }
      return this.taskService
        .getTasks({
          search: search || undefined,
          page,
          size: this.pageSize(),
          status: status === 'all' ? undefined : status,
          sort,
          sortDir,
        })
        .pipe(
          tap((data) => this.mergePage(data, page)),
          map((data) => ({ loading: false, error: false, data })),
          catchError(() => of({ loading: false, error: true, data: emptyPage<Task>() })),
          startWith({ loading: page === 0, error: false, data: emptyPage<Task>() }),
        );
    }),
    takeUntilDestroyed(),
  );

  setStatusFilter(filter: StatusFilter): void {
    this.statusFilter.set(filter);
    this.resetScroll();
  }

  toggleSort(column: string): void {
    const next = nextSortState(this.sortColumn(), this.sortDir(), column);
    this.sortColumn.set(next.sort);
    this.sortDir.set(next.sortDir);
    this.resetScroll();
  }

  sortMark(column: string): string {
    return sortIndicator(this.sortColumn() === column, this.sortDir());
  }

  loadMore(): void {
    if (!this.hasMore() || this.loadingMore()) {
      return;
    }
    this.pageIndex.update((p) => p + 1);
  }

  dismissSuccess(): void {
    this.showSuccess.set(false);
  }

  getPoints(task: Task): number {
    return task.points ?? Math.round(task.targetSteps / 10);
  }

  footerLabel(): string {
    const loaded = this.items().length;
    const total = this.totalElements();
    if (!total) return 'Showing 0 tasks';
    return `Showing ${loaded} of ${total} tasks`;
  }

  deleteTask(id: number): void {
    if (!confirm('Delete this task? This cannot be undone.')) {
      return;
    }

    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.toast.success('Task deleted.');
        this.resetScroll();
        this.reloadTick.update((n) => n + 1);
      },
      error: () => this.toast.error('Could not delete task.'),
    });
  }

  private resetScroll(): void {
    this.pageIndex.set(0);
    this.items.set([]);
    this.hasMore.set(false);
  }

  private mergePage(data: PageResponse<Task>, page: number): void {
    this.loadingMore.set(false);
    const merged = page === 0 ? data.content : [...this.items(), ...data.content];
    this.items.set(merged);
    this.totalElements.set(data.totalElements);
    this.hasMore.set(data.page + 1 < data.totalPages);
  }
}

function emptyPage<T>(): PageResponse<T> {
  return { content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 };
}