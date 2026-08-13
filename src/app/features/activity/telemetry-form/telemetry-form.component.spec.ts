import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideStore, Store } from '@ngrx/store';
import { TelemetryFormComponent } from './telemetry-form.component';
import { authFeature } from '../../../core/state/auth/auth.reducer';
import { AuthActions } from '../../../core/state/auth/auth.actions';
import { environment } from '../../../../environments/environment';

describe('TelemetryFormComponent', () => {
  let fixture: ComponentFixture<TelemetryFormComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TelemetryFormComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        provideStore({ [authFeature.name]: authFeature.reducer }),
      ],
    }).compileComponents();

    const store = TestBed.inject(Store);
    store.dispatch(
      AuthActions.setSession({
        session: { sessionId: 's1', userId: 1, role: 'ROLE_USER' },
        user: {
          id: 1,
          fullName: 'Alex',
          email: 'a@example.com',
          phone: '+1',
          city: 'NYC',
          region: 'AMER',
        },
      }),
    );

    fixture = TestBed.createComponent(TelemetryFormComponent);
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    httpMock.expectOne(`${environment.apiBaseUrl}/user/1`).flush({
      userId: 1,
      deviceName: 'Watch',
      todaySteps: 8500,
      activities: [],
      rewards: [],
    });
  });

  afterEach(() => httpMock.verify());

  it('creates with reactive form', () => {
    expect(fixture.componentInstance.form.get('stepCountValue')).toBeTruthy();
  });

  it('marks step count invalid when zero', () => {
    fixture.componentInstance.form.patchValue({ stepCountValue: 0 });
    fixture.componentInstance.form.markAllAsTouched();
    expect(fixture.componentInstance.form.get('stepCountValue')?.invalid).toBe(true);
  });

  it('adjusts step count via stepper', () => {
    fixture.componentInstance.adjustSteps(100);
    expect(Number(fixture.componentInstance.form.get('stepCountValue')?.value)).toBeGreaterThan(0);
  });

  it('updates goal progress when step count changes', () => {
    fixture.componentInstance.form.patchValue({ stepCountValue: 5000 });
    fixture.detectChanges();
    expect(fixture.componentInstance.goalProgress()).toBe(50);
    fixture.componentInstance.form.patchValue({ stepCountValue: 10000 });
    fixture.detectChanges();
    expect(fixture.componentInstance.goalProgress()).toBe(100);
  });

  it('syncs steps sensor field with step count', () => {
    fixture.componentInstance.form.patchValue({ steps: 4200 });
    expect(fixture.componentInstance.form.get('stepCountValue')?.value).toBe(4200);
  });

  it('maps server validation errors on submit', () => {
    fixture.componentInstance.form.patchValue({ stepCountValue: 100, activityDate: '2026-05-26' });
    fixture.componentInstance.submit();
    httpMock.expectOne(`${environment.apiBaseUrl}/user/1`).flush(
      {
        code: 'VALIDATION_ERROR',
        message: 'Fix fields',
        timestamp: '',
        errors: [{ field: 'stepCountValue', message: 'Too low' }],
      },
      { status: 400, statusText: 'Bad Request' },
    );
    expect(fixture.componentInstance.submitError()).toContain('Fix fields');
  });

  it('does not submit invalid form', () => {
    const posts = httpMock.match({ method: 'POST', url: `${environment.apiBaseUrl}/user/1` });
    fixture.componentInstance.form.patchValue({ stepCountValue: 0 });
    fixture.componentInstance.submit();
    expect(httpMock.match({ method: 'POST', url: `${environment.apiBaseUrl}/user/1` }).length).toBe(
      posts.length,
    );
  });

  it('submits valid activity', () => {
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    fixture.componentInstance.form.patchValue({ stepCountValue: 5000, activityDate: '2026-05-26' });
    fixture.componentInstance.submit();
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/user/1`);
    req.flush({
      message: 'ok',
      activity: { id: 2, activityDate: '2026-05-26', stepCountValue: 5000 },
      totalPoints: 3000,
    });
    expect(navigate).toHaveBeenCalledWith(['/activity']);
  });
});
