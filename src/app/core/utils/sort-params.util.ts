import { HttpParams } from '@angular/common/http';
import { PageQuery } from '../models/pagination.models';

export function appendSortParams(params: HttpParams, query: PageQuery): HttpParams {
  if (query.sort) {
    params = params.set('sort', query.sort);
  }
  if (query.sortDir) {
    params = params.set('sortDir', query.sortDir);
  }
  return params;
}
