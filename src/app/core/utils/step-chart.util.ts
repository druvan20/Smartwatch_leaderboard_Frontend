import { ActivityItem, STEP_GOAL } from '../models/telemetry.models';

/** Fixed plot height so bar `height` in px renders reliably (CSS % fails on flex parents). */
export const CHART_TRACK_HEIGHT_PX = 140;
const CHART_SCALE_MAX = STEP_GOAL * 1.4;

export type StepChartBarTone = 'high' | 'mid' | 'low' | 'empty';

export interface StepChartBar {
  id: number;
  label: string;
  steps: number;
  tone: StepChartBarTone;
  today?: boolean;
  activityDate?: string;
}

export function stepBarTone(steps: number): StepChartBar['tone'] {
  if (steps >= 10000) return 'high';
  if (steps >= 6000) return 'mid';
  return 'low';
}

export function stepBarHeightPercent(steps: number, goal = STEP_GOAL): number {
  return Math.min(100, Math.round((steps / goal) * 100));
}

/** Pixel height for chart bars (10k ≈ 71% of track; 14k+ fills track). */
export function stepBarHeightPx(
  steps: number,
  trackHeight = CHART_TRACK_HEIGHT_PX,
): number {
  if (!steps || steps <= 0) return 0;
  const scaled = Math.min(steps, CHART_SCALE_MAX);
  return Math.max(6, Math.round((scaled / CHART_SCALE_MAX) * trackHeight));
}

/** Dashed 10k goal line offset from bottom of the bar track (px). */
export function chartGoalLineBottomPx(trackHeight = CHART_TRACK_HEIGHT_PX): number {
  return Math.round((STEP_GOAL / CHART_SCALE_MAX) * trackHeight);
}

function activityByDate(activities: ActivityItem[]): Map<string, ActivityItem> {
  const byDate = new Map<string, ActivityItem>();
  for (const item of activities) {
    const existing = byDate.get(item.activityDate);
    if (!existing || item.id > existing.id) {
      byDate.set(item.activityDate, item);
    }
  }
  return byDate;
}

function addDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + deltaDays);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}

function dayOfMonthLabel(isoDate: string): string {
  return String(Number(isoDate.slice(8, 10)));
}

function barFromActivity(a: ActivityItem, today: string): StepChartBar {
  return {
    id: a.id,
    label: dayOfMonthLabel(a.activityDate),
    steps: a.stepCountValue,
    tone: stepBarTone(a.stepCountValue),
    today: a.activityDate === today,
    activityDate: a.activityDate,
  };
}

/**
 * Builds chart bars oldest → newest (left → right).
 * With fillRange: always returns maxDays slots (Figma 14-day / 7-day axis).
 */
export function buildStepChartBars(
  activities: ActivityItem[],
  options: { maxDays?: number; today?: string; fillRange?: boolean } = {},
): StepChartBar[] {
  const maxDays = options.maxDays ?? 14;
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const fillRange = options.fillRange ?? true;
  const byDate = activityByDate(activities);

  if (fillRange) {
    const bars: StepChartBar[] = [];
    for (let offset = maxDays - 1; offset >= 0; offset--) {
      const iso = addDaysIso(today, -offset);
      const item = byDate.get(iso);
      if (item) {
        bars.push(barFromActivity(item, today));
      } else {
        bars.push({
          id: -offset,
          label: dayOfMonthLabel(iso),
          steps: 0,
          tone: 'empty',
          today: iso === today,
          activityDate: iso,
        });
      }
    }
    return bars;
  }

  const sorted = [...byDate.values()]
    .sort((a, b) => a.activityDate.localeCompare(b.activityDate))
    .slice(-maxDays);

  return sorted.map((a) => barFromActivity(a, today));
}

export function goalProgressPercent(steps: number, goal = STEP_GOAL): number {
  const n = Number(steps);
  if (!n || n < 0) return 0;
  return Math.min(100, Math.round((n / goal) * 100));
}
