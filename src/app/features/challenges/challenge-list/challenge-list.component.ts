import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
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
import { Store } from '@ngrx/store';
import { ChallengeService } from '../../../core/services/challenge.service';
import { Challenge, ChallengeListSummary, ChallengeScope } from '../../../core/models/challenge.models';
import { ChallengePageResponse, SortDirection } from '../../../core/models/pagination.models';
import { nextSortState, sortIndicator } from '../../../core/utils/table-sort.util';
import { selectUserRole } from '../../../core/state/auth/auth.selectors';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { FeatureTagBadgeComponent } from '../../../shared/components/feature-tag-badge/feature-tag-badge.component';
import { ExpiryCountdownPipe } from '../../../shared/pipes/expiry-countdown.pipe';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { CHALLENGE_SCOPES } from '../../../core/constants/feature-tags';
import { InfiniteScrollAnchorDirective } from '../../../shared/directives/infinite-scroll-anchor.directive';

type AdminStatusFilter = 'all' | 'active' | 'closed';
type UserStatusFilter = 'all' | 'active' | 'joined';

@Component({
  selector: 'app-challenge-list',
  standalone: true,
  imports: [
    AsyncPipe,
    DatePipe,
    ReactiveFormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    SearchFilterComponent,
    FeatureTagBadgeComponent,
    ExpiryCountdownPipe,
    InfiniteScrollAnchorDirective,
  ],
  templateUrl: './challenge-list.component.html',
  styleUrl: './challenge-list.component.scss',
})
export class ChallengeListComponent {
  private readonly fb = inject(FormBuilder);
  private readonly challengeService = inject(ChallengeService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly store = inject(Store);

  readonly userRole = this.store.selectSignal(selectUserRole);
  readonly scopeOptions = CHALLENGE_SCOPES;
  readonly searchControl = this.fb.nonNullable.control('');
  readonly statusFilter = signal<AdminStatusFilter | UserStatusFilter>('all');
  readonly scopeFilter = signal<ChallengeScope | ''>('');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(6);
  readonly sortColumn = signal('name');
  readonly sortDir = signal<SortDirection>('asc');
  readonly items = signal<Challenge[]>([]);
  readonly listSummary = signal<ChallengeListSummary>({ activeChallenges: 0, joined: 0, completed: 0 });
  readonly totalElements = signal(0);
  readonly hasMore = signal(false);
  readonly loadingMore = signal(false);
  readonly reloadTick = signal(0);
  readonly adminColumns = [
    'id',
    'name',
    'description',
    'scope',
    'status',
    'task',
    'region',
    'endAt',
    'actions',
  ];

  readonly displayItems = computed(() => this.items());

  readonly vm$ = combineLatest([
    this.searchControl.valueChanges.pipe(
      distinctUntilChanged(),
      startWith(''),
      tap(() => this.resetScroll()),
    ),
    toObservable(this.statusFilter),
    toObservable(this.scopeFilter),
    toObservable(this.sortColumn),
    toObservable(this.sortDir),
    toObservable(this.pageIndex),
    toObservable(this.reloadTick),
  ]).pipe(
    switchMap(([search, status, scope, sort, sortDir, page]) => {
      void search;
      void status;
      void scope;
      void sort;
      void sortDir;
      if (page > 0) {
        this.loadingMore.set(true);
      }
      return this.challengeService
        .getChallenges({
          search: search || undefined,
          page,
          size: this.pageSize(),
          status: status === 'all' ? undefined : status,
          scope: scope || undefined,
          sort,
          sortDir,
        })
        .pipe(
          tap((data) => this.mergePage(data, page)),
          map((data) => ({ loading: false, error: false, data: withChallengeSummary(data) })),
          catchError(() => of({ loading: false, error: true, data: emptyChallengePage() })),
          startWith({ loading: page === 0, error: false, data: emptyChallengePage() }),
        );
    }),
    takeUntilDestroyed(),
  );

  isAdmin(): boolean {
    return this.userRole() === 'ROLE_ADMIN';
  }

  setStatusFilter(filter: AdminStatusFilter | UserStatusFilter): void {
    this.statusFilter.set(filter);
    this.resetScroll();
  }

  setScopeFilter(scope: ChallengeScope | ''): void {
    this.scopeFilter.set(this.scopeFilter() === scope ? '' : scope);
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

  joinChallenge(challengeId: number): void {
    const userId = this.authService.getCurrentUser()?.id;
    if (!userId) return;
    this.challengeService.joinChallenge(challengeId, userId).subscribe({
      next: (res) => {
        this.toast.success(res.message, 'Joined!');
        this.refreshList();
      },
      error: () => this.toast.error('Could not join challenge. Check device compatibility.'),
    });
  }

  deleteChallenge(id: number): void {
    if (!confirm('Delete this challenge? This cannot be undone.')) {
      return;
    }

    this.challengeService.deleteChallenge(id).subscribe({
      next: () => {
        this.toast.success('Challenge removed.', 'Deleted');
        this.refreshList();
      },
      error: () => this.toast.error('Could not delete challenge.'),
    });
  }

  summary(data: ChallengePageResponse<Challenge>): ChallengeListSummary {
    if (data.summary) return data.summary;
    if (this.items().length) return this.listSummary();
    return defaultSummary(data.content);
  }

  scopeBorderClass(scope: ChallengeScope): string {
    if (scope === 'GLOBAL') return 'border-global';
    if (scope === 'REGIONAL') return 'border-regional';
    return 'border-friendly';
  }

  taskLine(c: Challenge): string {
    const start = new Date(c.startAt).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const end = new Date(c.endAt).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    return `Task #${c.taskId} · ${start} → ${end}`;
  }

  pageRange(): string {
    const total = this.totalElements();
    const loaded = this.items().length;
    if (!total) return 'Showing 0 challenges';
    return `Showing ${loaded} of ${total} challenges`;
  }

  private resetScroll(): void {
    this.pageIndex.set(0);
    this.items.set([]);
    this.hasMore.set(false);
  }

  private refreshList(): void {
    this.resetScroll();
    this.reloadTick.update((n) => n + 1);
  }

  private mergePage(data: ChallengePageResponse<Challenge>, page: number): void {
    this.loadingMore.set(false);
    const merged = page === 0 ? data.content : [...this.items(), ...data.content];
    this.items.set(merged);
    this.totalElements.set(data.totalElements);
    this.listSummary.set(data.summary ?? defaultSummary(merged));
    this.hasMore.set(data.page + 1 < data.totalPages);
  }
}

function defaultSummary(content: Challenge[]): ChallengeListSummary {
  return {
    activeChallenges: content.filter((c) => c.status === 'ACTIVE').length,
    joined: content.filter((c) => c.joined).length,
    completed: content.filter((c) => c.joined && c.status === 'CLOSED').length,
  };
}

function withChallengeSummary(
  data: ChallengePageResponse<Challenge>,
): ChallengePageResponse<Challenge> {
  if (data.summary) return data;
  return { ...data, summary: defaultSummary(data.content) };
}

function emptyChallengePage(): ChallengePageResponse<Challenge> {
  return {
    content: [],
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 6,
    summary: { activeChallenges: 0, joined: 0, completed: 0 },
  };
}