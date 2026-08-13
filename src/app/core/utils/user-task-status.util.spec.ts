import { isTaskCompleted, summarizeUserTasks, taskDisplayStatus } from './user-task-status.util';

const task = (overrides: Partial<ReturnType<typeof base>>) => ({ ...base(), ...overrides });

function base() {
  return {
    id: 1,
    name: 'T',
    description: 'd',
    targetSteps: 100,
    duration: 1,
    active: true,
    requiredTags: ['STEPS'],
    region: 'APAC',
    currentSteps: 0,
    progressPercent: 0,
    completed: false,
  };
}

describe('user-task-status.util', () => {
  it('marks completed from flag or progress', () => {
    expect(isTaskCompleted(task({ completed: true, progressPercent: 50 }))).toBeTrue();
    expect(isTaskCompleted(task({ completed: false, progressPercent: 100 }))).toBeTrue();
  });

  it('derives display status', () => {
    expect(taskDisplayStatus(task({ completed: true }))).toBe('completed');
    expect(taskDisplayStatus(task({ active: true, completed: false }))).toBe('active');
    expect(taskDisplayStatus(task({ active: false, completed: false }))).toBe('inactive');
  });

  it('summarizes points with partial progress', () => {
    const summary = summarizeUserTasks([
      task({ targetSteps: 100, currentSteps: 50, active: true, points: 20 } as never),
    ]);
    expect(summary.totalPoints).toBe(10);
  });

  it('summarizes active and completed counts', () => {
    const summary = summarizeUserTasks([
      task({ completed: true, progressPercent: 100, currentSteps: 100 }),
      task({ id: 2, active: true, currentSteps: 10, progressPercent: 10 }),
      task({ id: 3, active: false, currentSteps: 5, progressPercent: 5 }),
    ]);
    expect(summary.completedTasks).toBe(1);
    expect(summary.activeTasks).toBe(1);
  });
});
