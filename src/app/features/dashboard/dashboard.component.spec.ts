import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngrx/store';
import { DashboardComponent } from './dashboard.component';
import { authFeature } from '../../core/state/auth/auth.reducer';
import { AuthActions } from '../../core/state/auth/auth.actions';
import { environment } from '../../../environments/environment';

function flushDashboardRequests(httpMock: HttpTestingController): void {
  httpMock.expectOne(`${environment.apiBaseUrl}/user/1`).flush({
    userId: 1,
    fullName: 'Alex Smith',
    totalPoints: 2000,
    todaySteps: 7000,
    sevenDayAvg: 8000,
    currentStreak: 4,
    globalRank: 2,
    tasksCompleted: 3,
    totalTasks: 5,
    activeChallenges: 2,
    activities: [
      { id: 1, activityDate: '2026-05-26', stepCountValue: 12000 },
      { id: 2, activityDate: '2026-05-25', stepCountValue: 7000 },
      { id: 3, activityDate: '2026-05-24', stepCountValue: 4000 },
    ],
    rewards: ['Early Bird'],
    deviceName: 'Watch',
    deviceSyncedAt: new Date().toISOString(),
  });
  httpMock
    .expectOne(
      (r) => r.url === `${environment.apiBaseUrl}/challenge` && r.params.get('status') === 'active',
    )
    .flush({
      content: [{ id: 1, name: 'C1', status: 'ACTIVE', scope: 'FRIENDLY' }],
      totalElements: 1,
      totalPages: 1,
      size: 10,
      page: 0,
    });
  httpMock
    .expectOne((r) => r.url === `${environment.apiBaseUrl}/user/1/task-progress`)
    .flush({
      content: [
        {
          id: 1,
          name: 'Morning',
          active: true,
          progressPercent: 40,
          points: 50,
          targetSteps: 1000,
          duration: 7,
          description: '',
          requiredTags: [],
          region: 'APAC',
          currentSteps: 400,
          completed: false,
        },
      ],
      totalElements: 1,
      totalPages: 1,
      size: 10,
      page: 0,
    });
}

describe('DashboardComponent', () => {
  let fixture: ComponentFixture<DashboardComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    }).compileComponents();

    TestBed.inject(Store).dispatch(
      AuthActions.setSession({
        session: { sessionId: 's1', userId: 1, role: 'ROLE_USER' },
        user: {
          id: 1,
          fullName: 'Alex Smith',
          email: 'a@example.com',
          phone: '+1',
          city: 'NYC',
          region: 'AMER',
        },
      }),
    );

    fixture = TestBed.createComponent(DashboardComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    flushDashboardRequests(httpMock);
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('creates', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('returns time-based greeting', () => {
    expect(['Good morning', 'Good afternoon', 'Good evening']).toContain(
      fixture.componentInstance.greeting(),
    );
  });

  it('loads dashboard data', () => {
    expect(fixture.componentInstance.progress()?.totalPoints).toBe(2000);
    expect(fixture.componentInstance.loading()).toBe(false);
  });

  it('formats synced label', () => {
    expect(fixture.componentInstance.syncedLabel(new Date().toISOString())).toContain('synced');
  });

  it('computes chart helpers', () => {
    expect(fixture.componentInstance.barHeightPx(12000)).toBeGreaterThan(90);
    expect(fixture.componentInstance.taskPercent({ progressPercent: 55 } as never)).toBe(55);
    expect(fixture.componentInstance.badgeClass('x', 1)).toBe('purple');
    expect(fixture.componentInstance.chartBars().length).toBe(14);
  });
});

describe('DashboardComponent without user', () => {
  it('skips loading when user is missing', async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.loading()).toBe(true);
  });
});
