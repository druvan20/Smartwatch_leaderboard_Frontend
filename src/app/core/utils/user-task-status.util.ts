import { UserTasksSummary } from '../models/pagination.models';
import { TaskWithProgress } from '../models/task.models';

export type TaskDisplayStatus = 'active' | 'completed' | 'inactive';

export function isTaskCompleted(task: TaskWithProgress): boolean {
  return task.completed || task.progressPercent >= 100;
}

export function taskDisplayStatus(task: TaskWithProgress): TaskDisplayStatus {
  if (isTaskCompleted(task)) {
    return 'completed';
  }
  if (task.active) {
    return 'active';
  }
  return 'inactive';
}

export function summarizeUserTasks(tasks: TaskWithProgress[]): UserTasksSummary {
  const activeTasks = tasks.filter((t) => taskDisplayStatus(t) === 'active').length;
  const completedTasks = tasks.filter((t) => isTaskCompleted(t)).length;
  const totalPoints = tasks.reduce((sum, t) => {
    const points = t.points ?? Math.round(t.targetSteps / 10);
    const ratio = t.targetSteps ? Math.min(1, t.currentSteps / t.targetSteps) : 0;
    return sum + Math.round(ratio * points);
  }, 0);
  return { activeTasks, completedTasks, totalPoints };
}
