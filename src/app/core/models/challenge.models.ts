export type ChallengeScope = 'GLOBAL' | 'REGIONAL' | 'FRIENDLY';
export type ChallengeStatus = 'ACTIVE' | 'CLOSED';

export interface Challenge {
  id: number;
  name: string;
  description: string;
  scope: ChallengeScope;
  status: ChallengeStatus;
  ownerUserId: number;
  taskId: number;
  taskName?: string;
  region: string;
  startAt: string;
  endAt: string;
  requiredTags: string[];
  compatible?: boolean;
  joined?: boolean;
}

export interface ChallengeListSummary {
  activeChallenges: number;
  joined: number;
  completed: number;
}

export interface ChallengeParticipant {
  userId: number;
  fullName: string;
  email: string;
  joinedAt: string;
}

export interface ChallengeFormValue {
  name: string;
  description: string;
  scope: ChallengeScope;
  taskId: number;
  region: string;
  startAt: string;
  endAt: string;
  requiredTags: string[];
}
