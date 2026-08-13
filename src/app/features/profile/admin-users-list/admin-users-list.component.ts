import { AsyncPipe, DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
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
} from 'rxjs';
import { UserAdminService } from '../../../core/services/user-admin.service';
import { SortDirection } from '../../../core/models/pagination.models';
import { nextSortState, sortIndicator } from '../../../core/utils/table-sort.util';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { RankBadgeComponent } from '../../leaderboard/rank-badge/rank-badge.component';

const REGIONS = ['', 'APAC', 'EMEA', 'AMER'] as const;

@Component({
  selector: 'app-admin-users-list',
  standalone: true,
  imports: [
    AsyncPipe,
    DecimalPipe,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    SearchFilterComponent,
    RankBadgeComponent,
  ],
  templateUrl: './admin-users-list.component.html',
  styleUrl: './admin-users-list.component.scss',
})
export class AdminUsersListComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly userAdminService = inject(UserAdminService);

  readonly regions = REGIONS;
  readonly displayedColumns = ['id', 'name', 'email', 'region', 'points', 'rank', 'badges', 'actions'];
  readonly searchControl = this.fb.nonNullable.control('');
  readonly regionFilter = signal('');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly sortColumn = signal('globalRank');
  readonly sortDir = signal<SortDirection>('asc');

  readonly vm$ = combineLatest([
    this.searchControl.valueChanges.pipe(distinctUntilChanged(), startWith('')),
    toObservable(this.regionFilter),
    toObservable(this.pageIndex),
    toObservable(this.sortColumn),
    toObservable(this.sortDir),
  ]).pipe(
    switchMap(([search, region, page, sort, sortDir]) =>
      this.userAdminService
        .getUsers({
          search: search || undefined,
          region: region || undefined,
          page,
          size: this.pageSize(),
          sort,
          sortDir,
        })
        .pipe(
          map((data) => ({ loading: false, error: false, data })),
          catchError(() =>
            of({
              loading: false,
              error: true,
              data: { content: [], totalElements: 0, totalPages: 0, page: 0, size: 10 },
            }),
          ),
          startWith({
            loading: true,
            error: false,
            data: { content: [], totalElements: 0, totalPages: 0, page: 0, size: 10 },
          }),
        ),
    ),
    takeUntilDestroyed(),
  );

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  setRegionFilter(region: string): void {
    this.regionFilter.set(this.regionFilter() === region ? '' : region);
    this.pageIndex.set(0);
  }

  toggleSort(column: string): void {
    const next = nextSortState(this.sortColumn(), this.sortDir(), column);
    this.sortColumn.set(next.sort);
    this.sortDir.set(next.sortDir);
    this.pageIndex.set(0);
  }

  sortMark(column: string): string {
    return sortIndicator(this.sortColumn() === column, this.sortDir());
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  avatarTone(id: number): string {
    const tones = ['purple', 'rose', 'teal', 'amber', 'indigo'];
    return tones[id % tones.length];
  }

  starRange(count: number): number[] {
    return Array.from({ length: Math.max(0, count) }, (_, i) => i);
  }

  viewUser(userId: number): void {
    void this.router.navigate(['/admin/users', userId]);
  }

  editUser(userId: number): void {
    void this.router.navigate(['/admin/users', userId, 'edit']);
  }
}
