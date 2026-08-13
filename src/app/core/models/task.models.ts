export interface Task {
  id: number;
  name: string;
  description: string;
  targetSteps: number;
  duration: number;
  active: boolean;
  requiredTags: string[];
  points?: number;
  outcome?: {
    reward?: string;
    penalty?: string;
  };
  region: string;
}

export interface TaskParticipant {
  userId: number;
  fullName: string;
  email: string;
  region: string;
  joinedAt: string;
}

export interface TaskUserProgress {
  userId: number;
  taskId: number;
  currentSteps: number;
  completed: boolean;
}

export interface TaskWithProgress extends Task {
  currentSteps: number;
  progressPercent: number;
  completed: boolean;
}

export interface TaskFormValue {
  name: string;
  description: string;
  targetSteps: number;
  points: number;
  active: boolean;
  requiredTags: string[];
  region: string;
  duration: number;
}
