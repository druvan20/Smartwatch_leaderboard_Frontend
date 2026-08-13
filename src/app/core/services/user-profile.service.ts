import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { UpdateUserProfileRequest, UserProfileRecord } from '../models/user-profile.models';

@Injectable({ providedIn: 'root' })
export class UserProfileService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  updateProfile(userId: number, payload: UpdateUserProfileRequest): Observable<UserProfileRecord> {
    return this.http.put<UserProfileRecord>(`${this.apiBaseUrl}/user/${userId}/profile`, payload);
  }
}
