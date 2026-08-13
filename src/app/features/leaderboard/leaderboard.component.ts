import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { DecimalPipe } from '@angular/common';
import { Store } from '@ngrx/store';
import { forkJoin, of } from 'rxjs';
import { LeaderboardService } from '../../core/services/leaderboard.service';
import { ChallengeService } from '../../core/services/challenge.service';
import { ToastService } from '../../core/services/toast.service';
import { LeaderboardEntry } from '../../core/models/leaderboard.models';
import { Challenge } from '../../core/models/challenge.models';
import { PageQuery, PageResponse, SortDirection } from '../../core/models/pagination.models';
import { selectUser, selectUserRole } from '../../core/state/auth/auth.selectors';
import { RankBadgeComponent } from './rank-badge/rank-badge.component';
import { MaskPipe } from '../../shared/pipes/mask.pipe';
import { nextSortState, sortIndicator } from '../../core/utils/table-sort.util';

type LeaderboardView = 'challenge' | 'global';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    DecimalPipe,
    RankBadgeComponent,
    MaskPipe,
  ],
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.scss',
})
export class LeaderboardComponent {
  private readonly leaderboardService = inject(LeaderboardService);
  private readonly challengeService = inject(ChallengeService);
  private readonly toast = inject(ToastService);
  private readonly store = inject(Store);
  private readonly destroyRef = inject(DestroyRef);

  readonly user = this.store.selectSignal(selectUser);
  readonly role = this.store.selectSignal(selectUserRole);
  readonly entries = signal<LeaderboardEntry[]>([]);
  readonly topThree = signal<LeaderboardEntry[]>([]);
  readonly challenges = signal<Challenge[]>([]);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly page = signal(0);
  readonly pageSize = 10;
  readonly loading = signal(true);
  readonly rankMessage = signal<string | null>(null);
  readonly userGlobalRank = signal(0);
  readonly userTotalPoints = signal(0);
  readonly pointsToNextRank = signal(0);
  readonly viewMode = signal<LeaderboardView>('challenge');
  readonly selectedChallengeId = signal<number | null>(null);
  readonly sortColumn = signal('rank');
  readonly sortDir = signal<SortDirection>('asc');

  constructor() {
    this.challengeService
      .getChallenges({ page: 0, size: 100, status: 'active' })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.challenges.set(res.content);
          const firstId = res.content[0]?.id ?? null;
          this.selectedChallengeId.set(firstId);
          if (firstId) {
            this.bootstrap();
          } else {
            this.viewMode.set('global');
            this.bootstrap();
          }
        },
        error: () => {
          this.viewMode.set('global');
          this.bootstrap();
        },
      });
  }

  isAdmin(): boolean {
    return this.role() === 'ROLE_ADMIN';
  }

  isChallengeView(): boolean {
    return this.viewMode() === 'challenge' && !!this.selectedChallengeId();
  }

  metaLine(): string {
    if (this.isChallengeView()) {
      const name = this.challenges().find((c) => c.id === this.selectedChallengeId())?.name ?? 'Challenge';
      return `GET /challenge/${this.selectedChallengeId()}/user?leaderboard=true · ${name}`;
    }
    return 'GET /rankings · Global standings (all users)';
  }

  onChallengeChange(challengeId: number): void {
    this.selectedChallengeId.set(challengeId);
    this.viewMode.set('challenge');
    this.page.set(0);
    this.bootstrap();
  }

  onViewModeChange(mode: LeaderboardView): void {
    this.viewMode.set(mode);
    this.page.set(0);
    this.bootstrap();
  }

  toggleSort(column: string): void {
    const next = nextSortState(this.sortColumn(), this.sortDir(), column);
    this.sortColumn.set(next.sort);
    this.sortDir.set(next.sortDir);
    this.page.set(0);
    this.loadLeaderboard();
  }

  sortMark(column: string): string {
    return sortIndicator(this.sortColumn() === column, this.sortDir());
  }

  loadLeaderboard(): void {
    this.loading.set(true);
    this.fetchPage(this.page(), this.pageSize)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.applyPage(res);
          this.syncUserStats(res.content);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  triggerRank(): void {
    this.leaderboardService
      .triggerRanking()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.rankMessage.set(res.message);
          this.toast.success(res.message, 'Ranking Job Completed');
          this.page.set(0);
          this.refreshPodium();
          this.loadLeaderboard();
        },
      });
  }

  dismissRankMessage(): void {
    this.rankMessage.set(null);
  }

  isCurrentUser(entry: LeaderboardEntry): boolean {
    return entry.userId === this.user()?.id;
  }

  currentUserEntry(): LeaderboardEntry | undefined {
    return this.entries().find((e) => this.isCurrentUser(e));
  }

  userRankHint(): string {
    const rank = this.userGlobalRank();
    const pts = this.userTotalPoints();
    const gap = this.pointsToNextRank();
    if (rank <= 1) {
      return `Your current rank: #${rank} · ${pts.toLocaleString()} pts · You are at the top!`;
    }
    return `Your current rank: #${rank} · ${pts.toLocaleString()} pts · Keep going — you need ${gap.toLocaleString()} pts to reach #${rank - 1}!`;
  }

  contactMask(entry: LeaderboardEntry): string {
    return entry.phone?.trim() ? entry.phone : entry.email;
  }

  maxPoints(): number {
    const list = this.entries();
    return list.length ? Math.max(...list.map((e) => e.totalPoints)) : 1;
  }

  pointsWidth(points: number): number {
    return Math.max(8, Math.round((points / this.maxPoints()) * 100));
  }

  starRange(count: number): number[] {
    return Array.from({ length: Math.max(0, count) }, (_, i) => i);
  }

  pageStart(): number {
    if (!this.totalElements()) return 0;
    return this.page() * this.pageSize + 1;
  }

  pageEnd(): number {
    return Math.min((this.page() + 1) * this.pageSize, this.totalElements());
  }

  pageNumbers(): number[] {
    return Array.from({ length: this.totalPages() }, (_, i) => i);
  }

  goToPage(target: number): void {
    if (target < 0 || target >= this.totalPages()) return;
    this.page.set(target);
    this.loadLeaderboard();
  }

  initials(name: string): string {
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  avatarTone(index: number): string {
    const tones = ['purple', 'rose', 'teal', 'amber', 'indigo', 'cyan'];
    return tones[index % tones.length];
  }

  private bootstrap(): void {
    this.loading.set(true);
    const userId = this.user()?.id;
    const podium$ = this.fetchPage(0, 3);
    const table$ = this.fetchPage(this.page(), this.pageSize);
    const neighbor$ =
      userId && !this.isAdmin()
        ? this.fetchPage(0, Math.max(50, this.userGlobalRank() || 50))
        : of({ content: [], totalElements: 0, totalPages: 0, page: 0, size: 0 });

    forkJoin({ podium: podium$, page: table$, neighbor: neighbor$ })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ podium, page, neighbor }) => {
          this.applyPage(page);
          this.topThree.set(this.orderPodium(podium.content));
          if (userId && !this.isAdmin()) {
            this.syncUserStatsFromNeighbor(neighbor.content, userId);
          }
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  private refreshPodium(): void {
    this.fetchPage(0, 3)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((podium) => this.topThree.set(this.orderPodium(podium.content)));
  }

  private pageQuery(page: number, size: number): PageQuery {
    return {
      page,
      size,
      sort: this.sortColumn(),
      sortDir: this.sortDir(),
    };
  }

  private fetchPage(page: number, size: number) {
    if (this.isChallengeView()) {
      return this.leaderboardService.getLeaderboard(this.selectedChallengeId()!, this.pageQuery(page, size));
    }
    return this.leaderboardService.getGlobalLeaderboard(this.pageQuery(page, size));
  }

  private syncUserStats(pageEntries: LeaderboardEntry[]): void {
    const userId = this.user()?.id;
    if (!userId || this.isAdmin()) return;
    const me = pageEntries.find((e) => e.userId === userId);
    if (me) {
      this.userGlobalRank.set(me.rank);
      this.userTotalPoints.set(me.totalPoints);
    }
  }

  private syncUserStatsFromNeighbor(entries: LeaderboardEntry[], userId: number): void {
    const me = entries.find((e) => e.userId === userId);
    if (!me) return;
    this.userGlobalRank.set(me.rank);
    this.userTotalPoints.set(me.totalPoints);
    this.pointsToNextRank.set(this.computeGap(entries, me.rank, me.totalPoints));
  }

  private applyPage(res: PageResponse<LeaderboardEntry>): void {
    this.entries.set(res.content);
    this.totalElements.set(res.totalElements);
    this.totalPages.set(res.totalPages);
  }

  private orderPodium(entries: LeaderboardEntry[]): LeaderboardEntry[] {
    const first = entries.find((e) => e.rank === 1);
    const second = entries.find((e) => e.rank === 2);
    const third = entries.find((e) => e.rank === 3);
    return [second, first, third].filter((e): e is LeaderboardEntry => !!e);
  }

  private computeGap(entries: LeaderboardEntry[], rank: number, points: number): number {
    if (rank <= 1) return 0;
    const above = entries.find((e) => e.rank === rank - 1);
    if (above) return Math.max(0, above.totalPoints - points);
    return 0;
  }
}
