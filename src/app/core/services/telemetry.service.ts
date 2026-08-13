import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { ErrorResponse, FieldError } from '../models/auth.models';
import {
  ActivityRequest,
  ActivitySubmitResponse,
} from '../models/telemetry.models';

export class TelemetryValidationError extends Error {
  constructor(
    readonly fieldErrors: FieldError[],
    readonly serverMessage: string,
  ) {
    super(serverMessage);
    this.name = 'TelemetryValidationError';
  }
}

@Injectable({ providedIn: 'root' })
export class TelemetryService {
  private readonly apiBaseUrl = environment.apiBaseUrl;
  private readonly localErrorHeader = new HttpHeaders({ 'X-Handle-Errors-Locally': 'true' });

  constructor(private readonly http: HttpClient) {}

  submitActivity(userId: number, payload: ActivityRequest): Observable<ActivitySubmitResponse> {
    return this.http
      .post<ActivitySubmitResponse>(`${this.apiBaseUrl}/user/${userId}`, payload, {
        headers: this.localErrorHeader,
      })
      .pipe(catchError((error: HttpErrorResponse) => this.mapSubmitError(error)));
  }

  private mapSubmitError(error: HttpErrorResponse): Observable<never> {
    if (error.status === 400) {
      const body = error.error as ErrorResponse | undefined;
      const fieldErrors = body?.errors ?? [];
      return throwError(
        () =>
          new TelemetryValidationError(
            fieldErrors,
            body?.message ?? 'Please correct the highlighted fields.',
          ),
      );
    }
    if (error.status === 0 || error.status >= 500) {
      return throwError(
        () =>
          new Error(
            'Unable to submit activity. Please check your connection and try again.',
          ),
      );
    }
    const body = error.error as ErrorResponse | undefined;
    return throwError(() => new Error(body?.message ?? 'Submission failed. Please try again.'));
  }
}
