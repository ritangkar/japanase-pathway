import { describe, expect, it } from 'vitest';
import { goalStatus, paceHoursPerDay, parseRange, project } from '../../../src/domain/jlpt';

const days = (n: number, mins: number, end = '2027-01-14') =>
  Array.from({ length: n }, (_, i) => ({
    date: new Date(Date.parse(`${end}T00:00:00Z`) - i * 86_400_000).toISOString().slice(0, 10),
    minutesActive: mins,
  }));

describe('jlpt arithmetic', () => {
  it('parses ranges', () => expect(parseRange('150-300')).toEqual([150, 300]));
  it('averages pace over the window and counts active days', () => {
    const p = paceHoursPerDay(days(14, 60), '2027-01-14');
    expect(p.hoursPerDay).toBeCloseTo(1);
    expect(p.activeDays).toBe(14);
    expect(paceHoursPerDay(days(3, 60), '2027-01-14').hoursPerDay).toBeCloseTo(3 / 14);
  });
  it('ignores sessions outside the window', () => {
    expect(paceHoursPerDay([{ date: '2026-01-01', minutesActive: 600 }], '2027-01-14').hoursPerDay).toBe(0);
  });
  it('gives no dates with too little data, and never negative remaining hours', () => {
    const p = project(400, [150, 300], { hoursPerDay: 1, activeDays: 14 }, '2027-01-14');
    expect(p.remaining).toEqual([0, 0]);
    expect(project(0, [150, 300], { hoursPerDay: 1, activeDays: 2 }, '2027-01-14').dates).toBeNull();
  });
  it('projects dates at the learner pace', () => {
    const p = project(0, [150, 300], { hoursPerDay: 1.5, activeDays: 14 }, '2027-01-14');
    expect(p.dates).toEqual(['2027-04-24', '2027-08-02']);
  });
  it('classifies goals honestly', () => {
    const pr = project(0, [150, 300], { hoursPerDay: 1.5, activeDays: 14 }, '2027-01-14');
    expect(goalStatus('2027-12', pr, '2027-01-14')).toBe('reachable');
    expect(goalStatus('2027-06', pr, '2027-01-14')).toBe('stretch');
    expect(goalStatus('2027-03', pr, '2027-01-14')).toBe('unlikely');
    expect(goalStatus('2026-12', pr, '2027-01-14')).toBe('passed');
    expect(goalStatus('', pr, '2027-01-14')).toBe('no-goal');
    expect(goalStatus('2027-12', { remaining: [1, 2], dates: null }, '2027-01-14')).toBe('no-data');
  });
});
