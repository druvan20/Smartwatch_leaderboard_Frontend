import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpHeaders, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { errorInterceptor } from './error.interceptor';
import { AuthService } from '../services/auth.service';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  const snackBar = { open: jasmine.createSpy() };
  const authService = {
    isAuthenticated: jasmine.createSpy('isAuthenticated').and.returnValue(false),
    clearSession: jasmine.createSpy(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: MatSnackBar, useValue: snackBar },
        { provide: AuthService, useValue: authService },
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    snackBar.open.calls.reset();
    authService.isAuthenticated.and.returnValue(false);
  });

  afterEach(() => httpMock.verify());

  it('shows toast for 401 responses', () => {
    http.get('/secure').subscribe({ error: () => undefined });
    httpMock.expectOne('/secure').flush(
      { code: 'UNAUTHORIZED', message: 'Please sign in.', timestamp: '' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(snackBar.open).toHaveBeenCalledWith('Please sign in.', 'Dismiss', jasmine.any(Object));
  });

  it('uses default 401 message when body is empty', () => {
    http.get('/secure').subscribe({ error: () => undefined });
    httpMock.expectOne('/secure').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(snackBar.open).toHaveBeenCalledWith(
      'Your session is invalid. Please sign in again.',
      'Dismiss',
      jasmine.any(Object),
    );
  });

  it('does not clear session on 401 for auth login', () => {
    authService.isAuthenticated.and.returnValue(true);

    http.get('/auth/login').subscribe({ error: () => undefined });
    httpMock.expectOne('/auth/login').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(authService.clearSession).not.toHaveBeenCalled();
  });

  it('uses default 403 and 500 messages when body is empty', () => {
    http.get('/forbidden').subscribe({ error: () => undefined });
    httpMock.expectOne('/forbidden').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(snackBar.open).toHaveBeenCalledWith(
      'You are not allowed to access this resource.',
      'Dismiss',
      jasmine.any(Object),
    );

    snackBar.open.calls.reset();
    http.get('/broken').subscribe({ error: () => undefined });
    httpMock.expectOne('/broken').flush({}, { status: 500, statusText: 'Server Error' });
    expect(snackBar.open).toHaveBeenCalledWith(
      'Server error occurred. Please try again later.',
      'Dismiss',
      jasmine.any(Object),
    );
  });

  it('clears session and navigates on 401 when authenticated', () => {
    authService.isAuthenticated.and.returnValue(true);
    const router = TestBed.inject(Router);
    const navigateSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));

    http.get('/secure').subscribe({ error: () => undefined });
    httpMock.expectOne('/secure').flush(
      { code: 'UNAUTHORIZED', message: 'Please sign in.', timestamp: '' },
      { status: 401, statusText: 'Unauthorized' },
    );

    expect(authService.clearSession).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/login'], { queryParams: { sessionExpired: '1' } });
  });

  it('shows connection error for status 0', () => {
    http.get('/offline').subscribe({ error: () => undefined });
    httpMock.expectOne('/offline').error(new ProgressEvent('error'), { status: 0 });

    expect(snackBar.open).toHaveBeenCalledWith(
      'Unable to reach the server. Please check your connection.',
      'Dismiss',
      jasmine.any(Object),
    );
  });

  it('shows forbidden message for 403', () => {
    http.get('/forbidden').subscribe({ error: () => undefined });
    httpMock.expectOne('/forbidden').flush(
      { code: 'FORBIDDEN', message: 'Access denied.', timestamp: '' },
      { status: 403, statusText: 'Forbidden' },
    );

    expect(snackBar.open).toHaveBeenCalledWith('Access denied.', 'Dismiss', jasmine.any(Object));
  });

  it('shows generic client error when message is missing', () => {
    http.get('/bad-request').subscribe({ error: () => undefined });
    httpMock.expectOne('/bad-request').flush({}, { status: 400, statusText: 'Bad Request' });

    expect(snackBar.open).toHaveBeenCalledWith(
      'Please verify your input and try again.',
      'Dismiss',
      jasmine.any(Object),
    );
  });

  it('shows helpful message for 404 responses', () => {
    http.get('/missing').subscribe({ error: () => undefined });
    httpMock.expectOne('/missing').flush({}, { status: 404, statusText: 'Not Found' });

    expect(snackBar.open).toHaveBeenCalledWith(
      jasmine.stringContaining('npm run mock-api'),
      'Dismiss',
      jasmine.any(Object),
    );
  });

  it('skips toast when X-Handle-Errors-Locally header is set', () => {
    http
      .get('/local', { headers: new HttpHeaders({ 'X-Handle-Errors-Locally': 'true' }) })
      .subscribe({ error: () => undefined });
    httpMock.expectOne('/local').flush({}, { status: 400, statusText: 'Bad Request' });

    expect(snackBar.open).not.toHaveBeenCalled();
  });

  it('shows generic fallback for unexpected status codes', () => {
    http.get('/odd').subscribe({ error: () => undefined });
    httpMock.expectOne('/odd').flush({}, { status: 302, statusText: 'Found' });

    expect(snackBar.open).toHaveBeenCalledWith(
      'Something went wrong. Please try again.',
      'Dismiss',
      jasmine.any(Object),
    );
  });

  it('shows fallback for server errors', () => {
    http.get('/broken').subscribe({ error: () => undefined });
    httpMock.expectOne('/broken').flush(
      { code: 'SERVER_ERROR', message: 'Server error occurred. Please try again later.', timestamp: '' },
      { status: 500, statusText: 'Server Error' },
    );

    expect(snackBar.open).toHaveBeenCalledWith(
      'Server error occurred. Please try again later.',
      'Dismiss',
      jasmine.any(Object),
    );
  });
});
