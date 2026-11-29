import assert from 'node:assert/strict';
import test from 'node:test';
import { practiceDay, streakSummary } from '../renderer/streak.js';

test('completion dates use the device calendar and preserved day labels keep their date', () => {
  const midnight = new Date(2026, 10, 30);
  for (const input of [midnight, midnight.getTime(), midnight.toISOString(), '2026-11-30']) {
    assert.equal(practiceDay(input), '2026-11-30');
  }
  const lastMinute = new Date(2026, 10, 29, 23, 59);
  assert.equal(practiceDay(lastMinute.toISOString()), '2026-11-29');
  assert.equal(practiceDay('2024-02-29'), '2024-02-29');
  for (const bad of [
    null,
    true,
    NaN,
    new Date(NaN),
    '',
    '2026-02-29',
    '2026-02-30T09:00:00Z',
    '2026-11-30T99:00Z',
    '2026-11-30 extra',
  ]) {
    assert.equal(practiceDay(bad), '');
  }
});

test('empty, malformed and future records provide no credit', () => {
  assert.deepEqual(streakSummary([{}, null, '2026-11-31', '2026-12-01'], '2026-11-30'), {
    current: 0,
    best: 0,
    todayDone: false,
    milestone: 0,
    nextMilestone: 3,
    lastDay: '',
  });
});

test('unordered and repeated completions on the same day earn one day', () => {
  const days = ['2026-01-02', '2025-12-31', '2026-01-01', '2026-01-01', '2026-01-04'];
  assert.deepEqual(streakSummary(days, '2026-01-02'), {
    current: 3,
    best: 3,
    todayDone: true,
    milestone: 3,
    nextMilestone: 7,
    lastDay: '2026-01-02',
  });
});

test('yesterday remains active, a missed day ends the run, and practice restarts from one', () => {
  const days = ['2024-02-28', '2024-02-29', '2024-03-01'];
  const yesterday = streakSummary(days, '2024-03-02');
  assert.equal(yesterday.current, 3);
  assert.equal(yesterday.todayDone, false);
  const missed = streakSummary(days, '2024-03-03');
  assert.equal(missed.current, 0);
  assert.equal(missed.best, 3);
  assert.equal(missed.milestone, 0);
  assert.equal(missed.lastDay, '2024-03-01');
  const restarted = streakSummary(new Set([...days, '2024-03-03']), '2024-03-03');
  assert.equal(restarted.current, 1);
  assert.equal(restarted.best, 3);
  assert.equal(restarted.todayDone, true);
});

test('spring and autumn daylight saving transitions count calendar days', () => {
  const originalTimezone = process.env.TZ;
  try {
    process.env.TZ = 'America/New_York';
    for (const [month, start] of [
      [2, 7],
      [9, 31],
    ]) {
      const times = [0, 1, 2].map(offset => new Date(2026, month, start + offset, 0, 15));
      assert.notEqual(times[2] - times[0], 48 * 60 * 60 * 1000);
      const days = times.map(time => practiceDay(time.toISOString()));
      assert.equal(streakSummary(days, times[2]).current, 3);
    }
  } finally {
    if (originalTimezone === undefined) delete process.env.TZ;
    else process.env.TZ = originalTimezone;
  }
});

test('milestones mark the longest threshold reached on this run and always offer the next one', () => {
  const days = Array.from({ length: 201 }, (_, i) => practiceDay(new Date(2024, 0, 1 + i, 12)));
  for (const [length, milestone, nextMilestone] of [
    [1, 0, 3],
    [3, 3, 7],
    [4, 3, 7],
    [7, 7, 14],
    [14, 14, 30],
    [30, 30, 60],
    [60, 60, 100],
    [99, 60, 100],
    [100, 100, 200],
    [200, 200, 300],
  ]) {
    const summary = streakSummary(days, days[length - 1]);
    assert.equal(summary.current, length);
    assert.equal(summary.milestone, milestone);
    assert.equal(summary.nextMilestone, nextMilestone);
  }
});
