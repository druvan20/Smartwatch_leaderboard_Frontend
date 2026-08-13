import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LeaderboardPage, RankJobResponse } from '../models/leaderboard.models';
import { PageQuery } from '../models/pagination.models';
import { appendSortParams } from '../utils/sort-params.util';

@Injectable({ providedIn: 'root' })
export class LeaderboardService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getGlobalLeaderboard(query: PageQuery = {}): Observable<LeaderboardPage> {
    let params = new HttpParams();
    if (query.page !== undefined) params = params.set('page', String(query.page));
    if (query.size !== undefined) params = params.set('size', String(query.size));
    params = appendSortParams(params, query);
    return this.http.get<LeaderboardPage>(`${this.apiBaseUrl}/rankings`, { params });
  }

  getLeaderboard(challengeId: number, query: PageQuery = {}): Observable<LeaderboardPage> {
    let params = new HttpParams().set('leaderboard', 'true');
    if (query.page !== undefined) params = params.set('page', String(query.page));
    if (query.size !== undefined) params = params.set('size', String(query.size));
    params = appendSortParams(params, query);
    return this.http.get<LeaderboardPage>(`${this.apiBaseUrl}/challenge/${challengeId}/user`, {
      params,
    });
  }

  triggerRanking(): Observable<RankJobResponse> {
    return this.http.get<RankJobResponse>(`${this.apiBaseUrl}/rank`);
  }
}
