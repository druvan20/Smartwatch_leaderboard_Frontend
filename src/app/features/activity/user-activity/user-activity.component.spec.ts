import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngrx/store';
import { UserActivityComponent } from './user-activity.component';
import { authFeature } from '../../../core/state/auth/auth.reducer';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { environment } from '../../../../environments/environment';

describe('UserActivityComponent', () => {
  let fixture: ComponentFixture<UserActivityComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserActivityComponent],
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

    const today = new Date();
    const iso = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const day = (offset: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offset);
      return iso(d);
    };

    fixture = TestBed.createComponent(UserActivityComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiBaseUrl}/user/1`).flush({
      userId: 1,
      fullName: 'Alex',
      totalPoints: 100,
      todaySteps: 5000,
      sevenDayAvg: 6000,
      currentStreak: 3,
        activities: [
        { id: 1, activityDate: day(0), stepCountValue: 15000 },
        { id: 2, activityDate: day(-1), stepCountValue: 12000 },
        { id: 3, activityDate: day(-2), stepCountValue: 8000 },
        { id: 4, activityDate: day(-3), stepCountValue: 3000 },
      ],
      rewards: [],
      deviceName: 'Watch',
      deviceSyncedAt: new Date().toISOString(),
    });
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('loads progress and builds chart bars', () => {
    expect(fixture.componentInstance.progress()?.totalPoints).toBe(100);
    const bars = fixture.componentInstance.chartBars();
    expect(bars.length).toBe(7);
    const tones = bars.filter((b) => b.steps > 0).map((b) => b.tone);
    expect(tones).toEqual(jasmine.arrayContaining(['high', 'mid', 'low']));
  });
  

  it('computes bar height and tone', () => {
    expect(fixture.componentInstance.barHeightPx(10000)).toBeGreaterThan(90);
    expect(fixture.componentInstance.barHeightPx(7000)).toBeGreaterThan(40);
  });
});

describe('UserActivityComponent error state', () => {
  let fixture: ComponentFixture<UserActivityComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserActivityComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    }).compileComponents();

    TestBed.inject(Store).dispatch(
      AuthActions.setSession({
        session: { sessionId: 's1', userId: 2, role: 'ROLE_USER' },
        user: {
          id: 2,
          fullName: 'Jane',
          email: 'j@example.com',
          phone: '+1',
          city: 'NYC',
          region: 'AMER',
        },
      }),
    );

    fixture = TestBed.createComponent(UserActivityComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiBaseUrl}/user/2`).flush(null, { status: 500, statusText: 'Error' });
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('shows error message', () => {
    expect(fixture.componentInstance.error()).toContain('Unable to load');
  });
});
