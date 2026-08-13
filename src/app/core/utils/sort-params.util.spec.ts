import { HttpParams } from '@angular/common/http';
import { appendSortParams } from './sort-params.util';

describe('appendSortParams', () => {
  it('appends sort and sortDir when provided', () => {
    const params = appendSortParams(new HttpParams(), { sort: 'name', sortDir: 'desc' });
    expect(params.get('sort')).toBe('name');
    expect(params.get('sortDir')).toBe('desc');
  });

  it('returns unchanged params when sort omitted', () => {
    const params = appendSortParams(new HttpParams().set('page', '0'), { page: 0 });
    expect(params.get('page')).toBe('0');
    expect(params.has('sort')).toBe(false);
  });

  it('appends only sort when sortDir omitted', () => {
    const params = appendSortParams(new HttpParams(), { sort: 'rank' });
    expect(params.get('sort')).toBe('rank');
    expect(params.has('sortDir')).toBe(false);
  });
});
