import {
  buildStepChartBars,
  chartGoalLineBottomPx,
  goalProgressPercent,
  stepBarHeightPercent,
  stepBarHeightPx,
  stepBarTone,
} from './step-chart.util';

describe('step-chart.util', () => {
  it('builds 14-day range with day-of-month labels (Figma)', () => {
    const bars = buildStepChartBars(
      [
        { id: 2, activityDate: '2026-06-03', stepCountValue: 8000 },
        { id: 1, activityDate: '2026-06-02', stepCountValue: 12000 },
      ],
      { today: '2026-06-03', maxDays: 14, fillRange: true },
    );
    expect(bars.length).toBe(14);
    expect(bars[12].label).toBe('2');
    expect(bars[12].steps).toBe(12000);
    expect(bars[13].today).toBe(true);
    expect(bars[13].label).toBe('3');
    expect(bars[13].tone).toBe('mid');
    expect(bars[0].tone).toBe('empty');
  });

  it('dedupes multiple entries on same day', () => {
    const bars = buildStepChartBars(
      [
        { id: 1, activityDate: '2026-06-03', stepCountValue: 5000 },
        { id: 2, activityDate: '2026-06-03', stepCountValue: 11000 },
      ],
      { today: '2026-06-03', maxDays: 14, fillRange: true },
    );
    const todayBar = bars.find((b) => b.activityDate === '2026-06-03');
    expect(todayBar?.steps).toBe(11000);
    expect(todayBar?.tone).toBe('high');
  });

  it('computes goal progress', () => {
    expect(goalProgressPercent(7722)).toBe(77);
    expect(goalProgressPercent(10000)).toBe(100);
    expect(stepBarHeightPercent(5000)).toBe(50);
  });

  it('computes pixel bar heights for chart rendering', () => {
    expect(stepBarHeightPx(10000)).toBeGreaterThan(90);
    expect(stepBarHeightPx(14022)).toBe(140);
    expect(stepBarHeightPx(3000)).toBeGreaterThan(20);
    expect(stepBarHeightPx(0)).toBe(0);
    expect(chartGoalLineBottomPx()).toBe(100);
  });

  it('maps step tones by threshold', () => {
    expect(stepBarTone(12000)).toBe('high');
    expect(stepBarTone(7000)).toBe('mid');
    expect(stepBarTone(1000)).toBe('low');
  });

  it('builds sparse chart without fill range', () => {
    const bars = buildStepChartBars(
      [{ id: 1, activityDate: '2026-06-01', stepCountValue: 1000 }],
      { fillRange: false, maxDays: 3, today: '2026-06-03' },
    );
    expect(bars.length).toBe(1);
    expect(bars[0].tone).toBe('low');
  });

  it('guards invalid goal progress input', () => {
    expect(goalProgressPercent(0)).toBe(0);
    expect(goalProgressPercent(-5)).toBe(0);
  });
});
