import { ChallengeListSummary } from './challenge.models';

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  page: number;
  size: number;
}

export type SortDirection = 'asc' | 'desc';

export interface PageQuery {
  page?: number;
  size?: number;
  search?: string;
  sort?: string;
  sortDir?: SortDirection;
}

export interface UserTasksSummary {
  activeTasks: number;
  completedTasks: number;
  totalPoints: number;
}

export interface TaskProgressPageResponse<T> extends PageResponse<T> {
  summary: UserTasksSummary;
}

export interface ChallengePageResponse<T> extends PageResponse<T> {
  summary?: ChallengeListSummary;
}
