import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Device, DeviceFormValue } from '../models/device.models';
import { PageQuery, PageResponse } from '../models/pagination.models';
import { appendSortParams } from '../utils/sort-params.util';
import { User } from '../models/auth.models';

export interface DeviceListQuery extends PageQuery {
  manufacturer?: string;
  tag?: string;
}

@Injectable({ providedIn: 'root' })
export class DeviceService {
  private readonly apiBaseUrl = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getDevices(query: DeviceListQuery = {}): Observable<PageResponse<Device>> {
    return this.http.get<PageResponse<Device>>(`${this.apiBaseUrl}/device`, {
      params: this.toParams(query),
    });
  }

  getDevice(id: number): Observable<Device> {
    return this.http.get<Device>(`${this.apiBaseUrl}/device/${id}`);
  }

  createDevice(payload: DeviceFormValue): Observable<Device> {
    return this.http.post<Device>(`${this.apiBaseUrl}/device`, payload);
  }

  updateDevice(id: number, payload: DeviceFormValue): Observable<Device> {
    return this.http.put<Device>(`${this.apiBaseUrl}/device/${id}`, payload);
  }

  deleteDevice(id: number): Observable<void> {
    return this.http
      .delete(`${this.apiBaseUrl}/device/${id}`, { responseType: 'text' })
      .pipe(map(() => void 0));
  }

  searchUsers(search: string): Observable<User[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<User[]>(`${this.apiBaseUrl}/users`, { params });
  }

  private toParams(query: DeviceListQuery | PageQuery): HttpParams {
    let params = new HttpParams();
    if (query.page !== undefined) params = params.set('page', String(query.page));
    if (query.size !== undefined) params = params.set('size', String(query.size));
    if (query.search) params = params.set('search', query.search);
    if ('manufacturer' in query && query.manufacturer) {
      params = params.set('manufacturer', query.manufacturer);
    }
    if ('tag' in query && query.tag) {
      params = params.set('tag', query.tag);
    }
    return appendSortParams(params, query);
  }
}