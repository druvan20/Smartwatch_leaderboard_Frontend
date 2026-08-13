import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Challenge, ChallengeFormValue, ChallengeParticipant } from '../models/challenge.models';
import { ChallengePageResponse, PageQuery, PageResponse } from '../models/pagination.models';
import { appendSortParams } from '../utils/sort-params.util';

export interface ChallengeListQuery extends PageQuery {
  status?: 'active' | 'closed' | 'joined' | 'all';
  scope?: string;
}

@Injectable({ providedIn: 'root' })
export class ChallengeService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getChallenges(query: ChallengeListQuery = {}): Observable<ChallengePageResponse<Challenge>> {
    return this.http.get<ChallengePageResponse<Challenge>>(`${this.apiBaseUrl}/challenge`, {
      params: this.toParams(query),
    });
  }

  deleteChallenge(id: number): Observable<void> {
    return this.http
      .delete(`${this.apiBaseUrl}/challenge/${id}`, { responseType: 'text' })
      .pipe(map(() => void 0));
  }

  getChallenge(id: number): Observable<Challenge> {
    return this.http.get<Challenge>(`${this.apiBaseUrl}/challenge/${id}`);
  }

  getChallengeParticipants(
    challengeId: number,
    query: PageQuery = {},
  ): Observable<PageResponse<ChallengeParticipant>> {
    return this.http.get<PageResponse<ChallengeParticipant>>(
      `${this.apiBaseUrl}/challenge/${challengeId}/user`,
      { params: this.toParams(query) },
    );
  }

  createChallenge(payload: ChallengeFormValue): Observable<Challenge> {
    return this.http.post<Challenge>(`${this.apiBaseUrl}/challenge`, payload);
  }

  updateChallenge(id: number, payload: ChallengeFormValue): Observable<Challenge> {
    return this.http.put<Challenge>(`${this.apiBaseUrl}/challenge/${id}`, payload);
  }

  joinChallenge(challengeId: number, userId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiBaseUrl}/challenge/${challengeId}/${userId}`,
      {},
    );
  }

  private toParams(query: ChallengeListQuery | PageQuery): HttpParams {
    let params = new HttpParams();
    if (query.page !== undefined) params = params.set('page', String(query.page));
    if (query.size !== undefined) params = params.set('size', String(query.size));
    if (query.search) params = params.set('search', query.search);
    if ('status' in query && query.status) {
      params = params.set('status', query.status);
    }
    if ('scope' in query && query.scope) {
      params = params.set('scope', query.scope);
    }
    return appendSortParams(params, query);
  }
}