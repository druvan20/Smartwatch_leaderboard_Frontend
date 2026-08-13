import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Store } from '@ngrx/store';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { ChallengeService } from '../../../core/services/challenge.service';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';
import { selectUserRole } from '../../../core/state/auth/auth.selectors';

export interface GlobalSearchResultItem {
  type: 'task' | 'challenge';
  id: number;
  name: string;
  subtitle: string;
}

@Component({
  selector: 'app-navbar-global-search',
  standalone: true,
  imports: [ReactiveFormsModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './navbar-global-search.component.html',
  styleUrl: './navbar-global-search.component.scss',
})
export class NavbarGlobalSearchComponent {
  private readonly taskService = inject(TaskService);
  private readonly challengeService = inject(ChallengeService);
  private readonly authService = inject(AuthService);
  private readonly store = inject(Store);
  private readonly router = inject(Router);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly searchRoot = viewChild<ElementRef<HTMLElement>>('searchRoot');

  readonly query = new FormControl('', { nonNullable: true });
  readonly open = signal(false);
  readonly loading = signal(false);
  readonly error = signal(false);
  readonly results = signal<GlobalSearchResultItem[]>([]);
  readonly role = this.store.selectSignal(selectUserRole);

  constructor() {
    this.query.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap((term) => {
          const q = term.trim();
          if (!q) {
            this.loading.set(false);
            this.error.set(false);
            this.results.set([]);
            this.open.set(false);
          } else {
            this.open.set(true);
          }
        }),
        switchMap((term) => {
          const q = term.trim();
          if (!q) {
            return of([] as GlobalSearchResultItem[]);
          }
          this.loading.set(true);
          this.error.set(false);

          const userId = this.authService.getCurrentUser()?.id;
          const isAdmin = this.role() === 'ROLE_ADMIN';
          const pageQuery = { search: q, page: 0, size: 8 };

          const emptyPage = of({ content: [] as { id: number; name: string; description?: string }[] });
          const tasks$ = (isAdmin
            ? this.taskService.getTasks(pageQuery)
            : userId
              ? this.taskService.getUserTasks(userId, pageQuery)
              : emptyPage
          ).pipe(
            catchError(() => {
              this.error.set(true);
              return emptyPage;
            }),
          );

          const challenges$ = this.challengeService.getChallenges(pageQuery).pipe(
            catchError(() => {
              this.error.set(true);
              return of({
                content: [] as { id: number; name: string; description?: string; scope?: string }[],
              });
            }),
          );

          return combineLatest({ tasks: tasks$, challenges: challenges$ }).pipe(
            map(({ tasks, challenges }) => toUnifiedResults(tasks.content, challenges.content)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((items) => {
        this.results.set(items);
        this.loading.set(false);
        if (this.query.value.trim()) {
          this.open.set(true);
        }
      });
  }

  onFocus(): void {
    if (this.query.value.trim()) {
      this.open.set(true);
    }
  }

  onFocusOut(event: FocusEvent): void {
    const root = this.searchRoot()?.nativeElement ?? this.host.nativeElement;
    const next = event.relatedTarget as Node | null;
    if (next && root.contains(next)) {
      return;
    }
    this.close();
  }

  onEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.close();
      (event.target as HTMLElement)?.blur();
    }
  }

  clearSearch(): void {
    this.query.setValue('');
    this.close();
  }

  close(): void {
    this.open.set(false);
  }

  showPanel(): boolean {
    return this.open() && this.query.value.trim().length > 0;
  }

  selectResult(item: GlobalSearchResultItem): void {
    this.close();
    this.query.setValue('');
    if (item.type === 'task') {
      const path =
        this.role() === 'ROLE_ADMIN' ? ['/admin/tasks', item.id, 'edit'] : ['/tasks', item.id];
      void this.router.navigate(path);
      return;
    }
    void this.router.navigate(['/challenges', item.id]);
  }

  trackResult(_index: number, item: GlobalSearchResultItem): string {
    return `${item.type}-${item.id}`;
  }
}

function toUnifiedResults(
  tasks: { id: number; name: string; description?: string }[],
  challenges: { id: number; name: string; description?: string; scope?: string }[],
): GlobalSearchResultItem[] {
  const taskItems: GlobalSearchResultItem[] = tasks.map((t) => ({
    type: 'task',
    id: t.id,
    name: t.name,
    subtitle: t.description?.slice(0, 60) ?? 'Task',
  }));
  const challengeItems: GlobalSearchResultItem[] = challenges.map((c) => ({
    type: 'challenge',
    id: c.id,
    name: c.name,
    subtitle: c.scope ? `${c.scope} challenge` : 'Challenge',
  }));
  return [...taskItems, ...challengeItems].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }),
  );
}
