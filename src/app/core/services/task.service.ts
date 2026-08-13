import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PageQuery, PageResponse, TaskProgressPageResponse } from '../models/pagination.models';
import { appendSortParams } from '../utils/sort-params.util';
import {
  Task,
  TaskFormValue,
  TaskParticipant,
  TaskWithProgress,
} from '../models/task.models';

export interface TaskListQuery extends PageQuery {
  status?: 'active' | 'inactive' | 'completed' | 'all';
}

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getTasks(query: TaskListQuery = {}): Observable<PageResponse<Task>> {
    return this.http.get<PageResponse<Task>>(`${this.apiBaseUrl}/task`, {
      params: this.toParams(query),
    });
  }

  getUserTasks(
    userId: number,
    query: TaskListQuery = {},
  ): Observable<TaskProgressPageResponse<TaskWithProgress>> {
    return this.http.get<TaskProgressPageResponse<TaskWithProgress>>(
      `${this.apiBaseUrl}/user/${userId}/task-progress`,
      { params: this.toParams(query) },
    );
  }

  getTask(id: number): Observable<Task> {
    return this.http.get<Task>(`${this.apiBaseUrl}/task/${id}`);
  }

  getTaskParticipants(
    taskId: number,
    query: PageQuery = {},
  ): Observable<PageResponse<TaskParticipant>> {
    return this.http.get<PageResponse<TaskParticipant>>(
      `${this.apiBaseUrl}/task/${taskId}/user`,
      { params: this.toParams(query) },
    );
  }

  createTask(payload: TaskFormValue): Observable<Task> {
    return this.http.post<Task>(`${this.apiBaseUrl}/task`, payload);
  }

  updateTask(id: number, payload: TaskFormValue): Observable<Task> {
    return this.http.put<Task>(`${this.apiBaseUrl}/task/${id}`, payload);
  }

  deleteTask(id: number): Observable<void> {
    return this.http
      .delete(`${this.apiBaseUrl}/task/${id}`, { responseType: 'text' })
      .pipe(map(() => void 0));
  }

  private toParams(query: TaskListQuery | PageQuery): HttpParams {
    let params = new HttpParams();
    if (query.page !== undefined) params = params.set('page', String(query.page));
    if (query.size !== undefined) params = params.set('size', String(query.size));
    if (query.search) params = params.set('search', query.search);
    if ('status' in query && query.status && query.status !== 'all') {
      params = params.set('status', query.status);
    }
    return appendSortParams(params, query);
  }
}