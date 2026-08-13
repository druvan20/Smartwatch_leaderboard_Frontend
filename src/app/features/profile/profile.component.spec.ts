import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { UserProfileService } from '../../core/services/user-profile.service';
import { ToastService } from '../../core/services/toast.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { provideStore, Store } from '@ngrx/store';
import { ProfileComponent } from './profile.component';
import { authFeature } from '../../core/state/auth/auth.reducer';
import { gamificationFeature } from '../../core/state/gamification/gamification.reducer';
import { AuthActions } from '../../core/state/auth/auth.actions';
import { environment } from '../../../environments/environment';

describe('ProfileComponent', () => {
  let fixture: ComponentFixture<ProfileComponent>;
  let httpMock: HttpTestingController;
  const userProfileService = { updateProfile: jasmine.createSpy('updateProfile') };
  const toast = { success: jasmine.createSpy('success'), error: jasmine.createSpy('error') };

  beforeEach(async () => {
    userProfileService.updateProfile.and.returnValue(
      of({ id: 2, fullName: 'Jane Wilson', email: 'jane@example.com', phone: '1', city: 'NYC', region: 'APAC' }),
    );
    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MatSnackBar, useValue: { open: jasmine.createSpy() } },
        { provide: UserProfileService, useValue: userProfileService },
        { provide: ToastService, useValue: toast },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: { get: () => null }, routeConfig: { path: '' } },
            paramMap: of(new Map()),
          },
        },
        provideStore({
          [authFeature.name]: authFeature.reducer,
          [gamificationFeature.name]: gamificationFeature.reducer,
        }),
      ],
    }).compileComponents();

    TestBed.inject(Store).dispatch(
      AuthActions.setSession({
        session: { sessionId: 's1', userId: 2, role: 'ROLE_USER' },
        user: {
          id: 2,
          fullName: 'Jane Wilson',
          email: 'jane@example.com',
          phone: '',
          city: 'NYC',
          region: 'APAC',
        },
      }),
    );

    fixture = TestBed.createComponent(ProfileComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiBaseUrl}/user/2`).flush({
      userId: 2,
      fullName: 'Jane Wilson',
      email: 'jane@example.com',
      phone: '370-436-7306',
      city: 'Bengaluru',
      region: 'APAC',
      totalPoints: 2000,
      todaySteps: 0,
      sevenDayAvg: 0,
      currentStreak: 1,
      globalRank: 3,
      tasksCompleted: 1,
      totalTasks: 5,
      activeChallenges: 2,
      activitiesLogged: 0,
      activities: [],
      rewards: ['Early Bird'],
      earnedBadges: [
        {
          name: 'Early Bird',
          description: 'Log 5 activities before 9 AM',
          color: 'orange',
          earnedAt: '2026-05-20',
          challengeName: 'Summer Run',
        },
      ],
      lockedBadges: [],
      deviceName: 'Watch',
      deviceSyncedAt: new Date().toISOString(),
    });
    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('loads profile with badges and milestone', () => {
    expect(fixture.componentInstance.progress()?.rewards.length).toBe(1);
    expect(fixture.componentInstance.progress()?.milestone?.tier).toBe('Novice');
  });

  it('builds initials from full name', () => {
    expect(fixture.componentInstance.initials('Alex Smith')).toBe('AS');
    expect(fixture.componentInstance.initials('Madonna')).toBe('M');
  });

  it('shows field errors when save with invalid form', () => {
    fixture.componentInstance.profileForm.patchValue({ fullName: '', phone: '', city: '' });
    fixture.componentInstance.saveProfile();
    expect(fixture.componentInstance.fieldError('fullName', 'required')).toContain('required');
  });

  it('returns empty fieldError before touch', () => {
    expect(fixture.componentInstance.fieldError('phone', 'msg')).toBe('');
  });

  it('navigates to edit profile route', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.componentInstance.startEdit();
    expect(router.navigate).toHaveBeenCalledWith(['/profile/edit']);
  });

  it('cancelEdit returns to profile', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.componentInstance.cancelEdit();
    expect(router.navigate).toHaveBeenCalledWith(['/profile']);
  });

  it('backToUsers navigates to admin list', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.componentInstance.backToUsers();
    expect(router.navigate).toHaveBeenCalledWith(['/admin/users']);
  });
});
