import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UserProgressResponse } from '../models/telemetry.models';

@Injectable({ providedIn: 'root' })
export class UserProgressService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getUserProgress(userId: number): Observable<UserProgressResponse> {
    return this.http.get<UserProgressResponse>(`${this.apiBaseUrl}/user/${userId}`);
  }
}
