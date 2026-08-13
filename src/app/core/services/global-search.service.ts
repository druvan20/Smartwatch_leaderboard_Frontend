import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { combineLatest, map, Observable, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Challenge } from '../models/challenge.models';
import { PageResponse } from '../models/pagination.models';
import { Task } from '../models/task.models';

export interface GlobalSearchResult {
  tasks: Task[];
  challenges: Challenge[];
}

@Injectable({ providedIn: 'root' })
export class GlobalSearchService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  search(query: string): Observable<GlobalSearchResult> {
    const q = query.trim();
    if (!q) {
      return of({ tasks: [], challenges: [] });
    }
    const params = new HttpParams().set('search', q).set('page', '0').set('size', '8');
    return combineLatest({
      tasks: this.http.get<PageResponse<Task>>(`${this.apiBaseUrl}/task`, { params }),
      challenges: this.http.get<PageResponse<Challenge>>(`${this.apiBaseUrl}/challenge`, { params }),
    }).pipe(map(({ tasks, challenges }) => ({ tasks: tasks.content, challenges: challenges.content })));
  }
}
