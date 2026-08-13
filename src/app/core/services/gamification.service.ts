import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { GameJobResponse, PlatformJobStatus } from '../models/gamification.models';

@Injectable({ providedIn: 'root' })
export class GamificationService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  triggerGamification(): Observable<GameJobResponse> {
    return this.http.get<GameJobResponse>(`${this.apiBaseUrl}/game`);
  }

  getPlatformJobs(): Observable<PlatformJobStatus> {
    return this.http.get<PlatformJobStatus>(`${this.apiBaseUrl}/platform/jobs`);
  }
}
