import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { ErrorResponse } from '../models/auth.models';
import { AuthService } from '../services/auth.service';

function isAuthRequest(url: string): boolean {
  return url.includes('/auth/login') || url.includes('/auth/register');
}

function buildErrorMessage(error: HttpErrorResponse): string {
  const status = error.status;
  const fallback = 'Something went wrong. Please try again.';
  const apiError = error.error as ErrorResponse | undefined;
  const responseMessage = apiError?.message ?? (error.error as { message?: string })?.message;

  if (status === 0) {
    return 'Unable to reach the server. Please check your connection.';
  }

  if (status === 401) {
    return responseMessage ?? 'Your session is invalid. Please sign in again.';
  }

  if (status === 403) {
    return responseMessage ?? 'You are not allowed to access this resource.';
  }

  if (status === 404) {
    return (
      responseMessage ??
      'API route not found. Stop any plain json-server on port 8080 and run: npm run mock-api'
    );
  }

  if (status >= 400 && status < 500) {
    return responseMessage ?? 'Please verify your input and try again.';
  }

  if (status >= 500) {
    return responseMessage ?? 'Server error occurred. Please try again later.';
  }

  return responseMessage ?? fallback;
}

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const snackBar = inject(MatSnackBar);
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isAuthRequest(req.url) && authService.isAuthenticated()) {
        authService.clearSession();
        void router.navigate(['/login'], { queryParams: { sessionExpired: '1' } });
      }

      const handleLocally = req.headers.has('X-Handle-Errors-Locally');
      if (handleLocally) {
        return throwError(() => error);
      }

      snackBar.open(buildErrorMessage(error), 'Dismiss', {
        duration: 3500,
        horizontalPosition: 'right',
        verticalPosition: 'top',
      });
      return throwError(() => error);
    }),
  );
};
