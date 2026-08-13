import { nextSortState, sortIndicator } from './table-sort.util';

describe('table-sort.util', () => {
  it('toggles direction when same column clicked', () => {
    expect(nextSortState('name', 'asc', 'name')).toEqual({ sort: 'name', sortDir: 'desc' });
    expect(nextSortState('name', 'desc', 'name')).toEqual({ sort: 'name', sortDir: 'asc' });
  });

  it('resets to asc when column changes', () => {
    expect(nextSortState('name', 'desc', 'id')).toEqual({ sort: 'id', sortDir: 'asc' });
  });

  it('renders sort indicators', () => {
    expect(sortIndicator(false, 'asc')).toBe('↕');
    expect(sortIndicator(true, 'asc')).toBe('↑');
    expect(sortIndicator(true, 'desc')).toBe('↓');
  });
});
