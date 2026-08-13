import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngrx/store';
import { GamificationFacade } from './gamification.facade';
import { gamificationFeature } from './gamification.reducer';
import { authFeature } from '../auth/auth.reducer';
import { environment } from '../../../../environments/environment';

describe('GamificationFacade', () => {
  let facade: GamificationFacade;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({
          [authFeature.name]: authFeature.reducer,
          [gamificationFeature.name]: gamificationFeature.reducer,
        }),
        GamificationFacade,
      ],
    });
    facade = TestBed.inject(GamificationFacade);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('enriches progress with milestone and locked badges', () => {
    facade.loadProfile(2);
    httpMock.expectOne(`${environment.apiBaseUrl}/user/2`).flush({
      userId: 2,
      fullName: 'Jane',
      totalPoints: 6000,
      todaySteps: 0,
      sevenDayAvg: 0,
      currentStreak: 1,
      globalRank: 1,
      tasksCompleted: 0,
      totalTasks: 5,
      activeChallenges: 0,
      activities: [],
      rewards: ['Early Bird'],
      deviceName: 'W',
      deviceSyncedAt: new Date().toISOString(),
    });
    expect(facade.progress()?.milestone?.tier).toBe('Champion');
    expect((facade.progress()?.lockedBadges?.length ?? 0)).toBeGreaterThan(0);
  });

  it('sets error on load failure', () => {
    facade.loadProfile(99);
    httpMock.expectOne(`${environment.apiBaseUrl}/user/99`).flush({}, { status: 404, statusText: 'Not Found' });
    expect(facade.error()).toBeTrue();
  });

  it('loads platform jobs and triggers game', () => {
    facade.loadPlatformJobs();
    httpMock.expectOne(`${environment.apiBaseUrl}/platform/jobs`).flush([{ id: 'j1', name: 'Sync' }]);

    facade.triggerGame();
    httpMock.expectOne(`${environment.apiBaseUrl}/game`).flush({ message: 'ok', badgesAwarded: [] });
    expect(facade.lastGameMessage()).toBe('ok');
  });

  it('uses provided earned badges without catalog mapping', () => {
    facade.loadProfile(3);
    httpMock.expectOne(`${environment.apiBaseUrl}/user/3`).flush({
      userId: 3,
      fullName: 'Pat',
      totalPoints: 100,
      todaySteps: 0,
      sevenDayAvg: 0,
      currentStreak: 0,
      globalRank: 5,
      tasksCompleted: 0,
      totalTasks: 1,
      activeChallenges: 0,
      activitiesLogged: 2,
      activities: [{}, {}],
      earnedBadges: [{ name: 'Custom', description: 'd', color: 'blue', earnedAt: '2026-01-01' }],
      lockedBadges: [],
      deviceName: 'W',
      deviceSyncedAt: new Date().toISOString(),
    });
    expect(facade.progress()?.earnedBadges?.[0].name).toBe('Custom');
    expect(facade.progress()?.activitiesLogged).toBe(2);
  });

  it('clears profile state', () => {
    facade.clear();
    expect(facade.progress()).toBeNull();
  });
});
