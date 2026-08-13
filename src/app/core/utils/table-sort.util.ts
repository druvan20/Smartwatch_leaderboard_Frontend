import { SortDirection } from '../models/pagination.models';

export function nextSortState(
  currentSort: string,
  currentDir: SortDirection,
  column: string,
): { sort: string; sortDir: SortDirection } {
  if (currentSort === column) {
    return { sort: column, sortDir: currentDir === 'asc' ? 'desc' : 'asc' };
  }
  return { sort: column, sortDir: 'asc' };
}

export function sortIndicator(active: boolean, dir: SortDirection): string {
  if (!active) return '↕';
  return dir === 'asc' ? '↑' : '↓';
}
