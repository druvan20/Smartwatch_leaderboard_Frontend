import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngrx/store';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LeaderboardComponent } from './leaderboard.component';
import { authFeature } from '../../core/state/auth/auth.reducer';
import { AuthActions } from '../../core/state/auth/auth.actions';
import { environment } from '../../../environments/environment';

const entry = (rank: number, userId: number, name: string, pts: number, phone = '+91-9876543210') => ({
  rank,
  userId,
  fullName: name,
  email: `${name.toLowerCase().replace(' ', '.')}@x.com`,
  phone,
  region: 'APAC',
  totalPoints: pts,
  activities: 30,
  badges: 3,
  trend: 'up' as const,
});

function challengeLeaderboardUrl(challengeId: number, page: number, size: number): string {
  return `${environment.apiBaseUrl}/challenge/${challengeId}/user?leaderboard=true&page=${page}&size=${size}&sort=rank&sortDir=asc`;
}

function flushChallengeList(httpMock: HttpTestingController, challengeId = 1): void {
  httpMock
    .expectOne((r) => r.url === `${environment.apiBaseUrl}/challenge` && r.params.get('status') === 'active')
    .flush({
      content: [{ id: challengeId, name: 'Summer Run', taskId: 1, scope: 'GLOBAL', status: 'ACTIVE', region: 'APAC', startAt: '', endAt: '2026-12-31', requiredTags: ['STEPS'], description: 'd' }],
      totalElements: 1,
      totalPages: 1,
      size: 100,
      page: 0,
      summary: { activeChallenges: 1, joined: 0, completed: 0 },
    });
}

describe('LeaderboardComponent', () => {
  let fixture: ComponentFixture<LeaderboardComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaderboardComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
        { provide: MatSnackBar, useValue: { open: jasmine.createSpy() } },
      ],
    }).compileComponents();

    TestBed.inject(Store).dispatch(
      AuthActions.setSession({
        session: { sessionId: 's1', userId: 1, role: 'ROLE_USER' },
        user: {
          id: 1,
          fullName: 'Alex Smith',
          email: 'alex@example.com',
          phone: '+91-9876543210',
          city: 'NYC',
          region: 'APAC',
        },
      }),
    );

    fixture = TestBed.createComponent(LeaderboardComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    flushChallengeList(httpMock, 1);
    httpMock.expectOne(challengeLeaderboardUrl(1, 0, 3)).flush({
      content: [entry(1, 2, 'Chris Jones', 3381), entry(2, 3, 'Jane Wilson', 3313), entry(3, 1, 'Alex Smith', 3285)],
      totalElements: 20,
      totalPages: 2,
      size: 3,
      page: 0,
    });
    httpMock.expectOne(challengeLeaderboardUrl(1, 0, 10)).flush({
      content: [entry(13, 1, 'Alex Smith', 2788)],
      totalElements: 20,
      totalPages: 2,
      size: 10,
      page: 0,
    });
    httpMock.expectOne(challengeLeaderboardUrl(1, 0, 50)).flush({
      content: [entry(12, 5, 'Above User', 2971), entry(13, 1, 'Alex Smith', 2788)],
      totalElements: 20,
      totalPages: 1,
      size: 50,
      page: 0,
    });
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('creates', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('loads challenge leaderboard by default', () => {
    expect(fixture.componentInstance.isChallengeView()).toBe(true);
    expect(fixture.componentInstance.selectedChallengeId()).toBe(1);
  });

  it('shows user rank hint from challenge standings', () => {
    expect(fixture.componentInstance.userRankHint()).toContain('#13');
    expect(fixture.componentInstance.userRankHint()).toContain('183');
  });

  it('orders podium for user view', () => {
    expect(fixture.componentInstance.topThree().map((e) => e.rank)).toEqual([2, 1, 3]);
  });

  it('masks contact in name column helper', () => {
    const row = fixture.componentInstance.entries()[0];
    expect(fixture.componentInstance.contactMask(row)).toContain('9876543210');
  });

  it('falls back to email for contact mask', () => {
    const masked = fixture.componentInstance.contactMask({
      ...entry(1, 9, 'No Phone', 100, ''),
      email: 'hidden@example.com',
    });
    expect(masked).toBe('hidden@example.com');
  });

  it('shows top rank hint when user is first', () => {
    fixture.componentInstance.userGlobalRank.set(1);
    fixture.componentInstance.userTotalPoints.set(5000);
    expect(fixture.componentInstance.userRankHint()).toContain('at the top');
  });

  it('dismisses rank message and handles empty pagination', () => {
    fixture.componentInstance.rankMessage.set('done');
    fixture.componentInstance.dismissRankMessage();
    expect(fixture.componentInstance.rankMessage()).toBeNull();
    fixture.componentInstance.totalElements.set(0);
    expect(fixture.componentInstance.pageStart()).toBe(0);
    fixture.componentInstance.entries.set([]);
    expect(fixture.componentInstance.maxPoints()).toBe(1);
    expect(fixture.componentInstance.pointsWidth(0)).toBe(8);
  });

  it('toggles sort column', () => {
    fixture.componentInstance.toggleSort('totalPoints');
    const req = httpMock.expectOne(
      (r) =>
        r.url.includes('/challenge/1/user') &&
        r.params.get('sort') === 'totalPoints' &&
        r.params.get('sortDir') === 'asc',
    );
    req.flush({ content: [], totalElements: 0, totalPages: 0, size: 10, page: 0 });
    expect(fixture.componentInstance.sortColumn()).toBe('totalPoints');
    expect(fixture.componentInstance.sortMark('totalPoints')).toBe('↑');
    fixture.componentInstance.toggleSort('totalPoints');
    httpMock
      .expectOne(
        (r) =>
          r.url.includes('/challenge/1/user') &&
          r.params.get('sort') === 'totalPoints' &&
          r.params.get('sortDir') === 'desc',
      )
      .flush({ content: [], totalElements: 0, totalPages: 0, size: 10, page: 0 });
    expect(fixture.componentInstance.sortDir()).toBe('desc');
    expect(fixture.componentInstance.sortMark('totalPoints')).toBe('↓');
  });

  it('ignores invalid page navigation', () => {
    const before = fixture.componentInstance.page();
    fixture.componentInstance.goToPage(-1);
    fixture.componentInstance.goToPage(99);
    expect(fixture.componentInstance.page()).toBe(before);
  });

  it('computes page range and highlights current user', () => {
    expect(fixture.componentInstance.pageEnd()).toBe(10);
    expect(fixture.componentInstance.isCurrentUser(fixture.componentInstance.topThree()[0])).toBeFalse();
    expect(fixture.componentInstance.isCurrentUser(fixture.componentInstance.currentUserEntry()!)).toBeTrue();
    expect(fixture.componentInstance.starRange(2).length).toBe(2);
  });
});

describe('LeaderboardComponent admin', () => {
  let fixture: ComponentFixture<LeaderboardComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaderboardComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
        { provide: MatSnackBar, useValue: { open: jasmine.createSpy() } },
      ],
    }).compileComponents();

    TestBed.inject(Store).dispatch(
      AuthActions.setSession({
        session: { sessionId: 's1', userId: 1, role: 'ROLE_ADMIN' },
        user: {
          id: 1,
          fullName: 'Admin',
          email: 'admin@example.com',
          phone: '+1',
          city: 'NYC',
          region: 'AMER',
        },
      }),
    );

    fixture = TestBed.createComponent(LeaderboardComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    flushChallengeList(httpMock, 1);
    httpMock.expectOne(challengeLeaderboardUrl(1, 0, 3)).flush({
      content: [entry(1, 2, 'Chris Jones', 3381)],
      totalElements: 20,
      totalPages: 2,
      size: 3,
      page: 0,
    });
    httpMock.expectOne(challengeLeaderboardUrl(1, 0, 10)).flush({
      content: [entry(1, 2, 'Chris Jones', 3381)],
      totalElements: 20,
      totalPages: 2,
      size: 10,
      page: 0,
    });
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('triggers ranking for admin', () => {
    fixture.componentInstance.triggerRank();
    httpMock.expectOne(`${environment.apiBaseUrl}/rank`).flush({
      message: 'GET /rank → 20 records updated successfully',
      recordsUpdated: 20,
    });
    httpMock.expectOne(challengeLeaderboardUrl(1, 0, 3)).flush({
      content: [],
      totalElements: 20,
      totalPages: 2,
      size: 3,
      page: 0,
    });
    httpMock.expectOne(challengeLeaderboardUrl(1, 0, 10)).flush({
      content: [],
      totalElements: 20,
      totalPages: 2,
      size: 10,
      page: 0,
    });
    expect(fixture.componentInstance.rankMessage()).toContain('20 records');
  });

  it('switches to global leaderboard', () => {
    fixture.componentInstance.onViewModeChange('global');
    httpMock
      .expectOne(`${environment.apiBaseUrl}/rankings?page=0&size=3&sort=rank&sortDir=asc`)
      .flush({ content: [], totalElements: 0, totalPages: 0, size: 3, page: 0 });
    httpMock
      .expectOne(`${environment.apiBaseUrl}/rankings?page=0&size=10&sort=rank&sortDir=asc`)
      .flush({ content: [], totalElements: 0, totalPages: 0, size: 10, page: 0 });
    expect(fixture.componentInstance.viewMode()).toBe('global');
    expect(fixture.componentInstance.metaLine()).toContain('rankings');
  });
});
