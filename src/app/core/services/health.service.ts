import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { HealthResponse } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class HealthService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  checkHealth(): Observable<'UP' | 'DOWN'> {
    return this.http.get<HealthResponse>(`${this.apiBaseUrl}/health`).pipe(
      map((response) => (response?.status === 'UP' ? 'UP' : 'DOWN')),
    );
  }
}
