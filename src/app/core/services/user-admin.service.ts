import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AdminUsersPage } from '../models/gamification.models';
import { PageQuery } from '../models/pagination.models';
import { appendSortParams } from '../utils/sort-params.util';

export interface AdminUsersQuery extends PageQuery {
  search?: string;
  region?: string;
}

@Injectable({ providedIn: 'root' })
export class UserAdminService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getUsers(query: AdminUsersQuery = {}): Observable<AdminUsersPage> {
    let params = new HttpParams();
    if (query.page !== undefined) params = params.set('page', String(query.page));
    if (query.size !== undefined) params = params.set('size', String(query.size));
    if (query.search) params = params.set('search', query.search);
    if (query.region) params = params.set('region', query.region);
    params = appendSortParams(params, query);
    return this.http.get<AdminUsersPage>(`${this.apiBaseUrl}/admin/users`, { params });
  }
}
