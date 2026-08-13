import { AsyncPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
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
} from 'rxjs';
import { DeviceService } from '../../../core/services/device.service';
import { ToastService } from '../../../core/services/toast.service';
import { Device } from '../../../core/models/device.models';
import { PageResponse, SortDirection } from '../../../core/models/pagination.models';
import { nextSortState, sortIndicator } from '../../../core/utils/table-sort.util';
import { FEATURE_TAGS, MANUFACTURERS } from '../../../core/constants/feature-tags';
import { SearchFilterComponent } from '../../../shared/components/search-filter/search-filter.component';
import { TagChipComponent } from '../../../shared/components/tag-chip/tag-chip.component';

@Component({
  selector: 'app-device-list',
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
    TagChipComponent,
  ],
  templateUrl: './device-list.component.html',
  styleUrl: './device-list.component.scss',
})
export class DeviceListComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly deviceService = inject(DeviceService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly manufacturers = MANUFACTURERS;
  readonly featureTags = FEATURE_TAGS;
  readonly displayedColumns = ['id', 'name', 'manufacturer', 'featureTags', 'actions'];
  readonly filterForm = this.fb.nonNullable.group({
    search: [''],
  });
  readonly manufacturer = signal('');
  readonly tagFilter = signal('');
  readonly pageIndex = signal(0);
  readonly pageSize = signal(5);
  readonly sortColumn = signal('name');
  readonly sortDir = signal<SortDirection>('asc');
  readonly showSuccess = signal(false);
  readonly reloadTick = signal(0);

  readonly vm$ = combineLatest([
    this.filterForm.controls.search.valueChanges.pipe(distinctUntilChanged(), startWith('')),
    toObservable(this.pageIndex),
    toObservable(this.manufacturer),
    toObservable(this.tagFilter),
    toObservable(this.sortColumn),
    toObservable(this.sortDir),
    toObservable(this.reloadTick),
  ]).pipe(
    switchMap(([search, page, manufacturer, tag, sort, sortDir]) =>
      this.deviceService
        .getDevices({
          search: search || undefined,
          page,
          size: this.pageSize(),
          manufacturer: manufacturer || undefined,
          tag: tag || undefined,
          sort,
          sortDir,
        })
        .pipe(
          map((data) => ({ loading: false, error: false, data })),
          catchError(() => of({ loading: false, error: true, data: emptyPage<Device>() })),
          startWith({ loading: true, error: false, data: emptyPage<Device>() }),
        ),
    ),
    takeUntilDestroyed(),
  );

  goToPage(page: number): void {
    if (page < 0) return;
    this.pageIndex.set(page);
  }

  pageNumbers(data: PageResponse<Device>): number[] {
    return Array.from({ length: Math.max(0, data.totalPages) }, (_, i) => i);
  }

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('created') === '1') {
      this.showSuccess.set(true);
      void this.router.navigate([], { queryParams: {}, replaceUrl: true });
    }
  }

  onManufacturerChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.manufacturer.set(value);
    this.pageIndex.set(0);
  }

  onTagChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.tagFilter.set(value);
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

  dismissSuccess(): void {
    this.showSuccess.set(false);
  }

  pageRange(data: PageResponse<Device>): string {
    if (!data.totalElements) return 'Showing 0 devices';
    const start = data.page * data.size + 1;
    const end = Math.min(data.totalElements, start + data.content.length - 1);
    return `Showing ${start} – ${end} of ${data.totalElements} devices`;
  }

  deleteDevice(id: number): void {
    if (!confirm('Delete this device? This cannot be undone.')) {
      return;
    }

    this.deviceService.deleteDevice(id).subscribe({
      next: () => {
        this.toast.success('Device deleted.');
        this.pageIndex.set(0);
        this.reloadTick.update((n) => n + 1);
      },
      error: () => this.toast.error('Could not delete device.'),
    });
  }
}

function emptyPage<T>(): PageResponse<T> {
  return { content: [], totalElements: 0, totalPages: 0, page: 0, size: 5 };
}