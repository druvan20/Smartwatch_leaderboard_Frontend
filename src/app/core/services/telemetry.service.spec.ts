import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TelemetryService, TelemetryValidationError } from './telemetry.service';
import { environment } from '../../../environments/environment';

describe('TelemetryService', () => {
  let service: TelemetryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), TelemetryService],
    });
    service = TestBed.inject(TelemetryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('posts activity payload', () => {
    service
      .submitActivity(1, { activityDate: '2026-05-26', stepCountValue: 5000 })
      .subscribe((res) => expect(res.totalPoints).toBeDefined());

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/user/1`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('X-Handle-Errors-Locally')).toBe('true');
    req.flush({ message: 'ok', activity: { id: 1, activityDate: '2026-05-26', stepCountValue: 5000 }, totalPoints: 3000 });
  });

  it('maps 400 validation errors', () => {
    let caught: unknown;
    service.submitActivity(1, { activityDate: '', stepCountValue: 0 }).subscribe({
      error: (e) => (caught = e),
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/user/1`);
    req.flush(
      {
        code: 'VALIDATION_ERROR',
        message: 'Fix fields',
        timestamp: '',
        errors: [{ field: 'stepCountValue', message: 'Step count must be greater than 0.' }],
      },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(caught).toBeInstanceOf(TelemetryValidationError);
  });

  it('maps network errors', () => {
    let message = '';
    service.submitActivity(1, { activityDate: '2026-05-26', stepCountValue: 100 }).subscribe({
      error: (e: Error) => (message = e.message),
    });
    httpMock.expectOne(`${environment.apiBaseUrl}/user/1`).error(new ProgressEvent('error'), { status: 0 });
    expect(message).toContain('connection');
  });

  it('maps other client errors', () => {
    let message = '';
    service.submitActivity(1, { activityDate: '2026-05-26', stepCountValue: 100 }).subscribe({
      error: (e: Error) => (message = e.message),
    });
    httpMock.expectOne(`${environment.apiBaseUrl}/user/1`).flush(
      { code: 'X', message: 'Forbidden activity', timestamp: '' },
      { status: 403, statusText: 'Forbidden' },
    );
    expect(message).toBe('Forbidden activity');
  });

  it('maps server errors', () => {
    let message = '';
    service.submitActivity(1, { activityDate: '2026-05-26', stepCountValue: 100 }).subscribe({
      error: (e: Error) => (message = e.message),
    });
    httpMock.expectOne(`${environment.apiBaseUrl}/user/1`).flush({}, { status: 500, statusText: 'Error' });
    expect(message).toContain('submit');
  });
});
