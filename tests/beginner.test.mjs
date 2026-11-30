import assert from 'node:assert/strict';
import test from 'node:test';
import { answerPrompt, beginnerStage } from '../renderer/beginner.js';

function entry(step, day) {
  return { beginnerLesson: 'cafe-order-v1', beginnerStep: step, practiceDay: day };
}

test('only completed steps of this lesson advance the home exercise', () => {
  const other = { ...entry('first', '2026-03-07'), beginnerLesson: 'different' };
  const records = [null, other, entry('first', 'bad date'), entry('recall', '2026-03-08')];
  assert.equal(beginnerStage(records, '2026-03-08'), 'first');
  const first = entry('first', '2026-03-07');
  const sameDayRecall = entry('recall', '2026-03-07');
  assert.equal(beginnerStage([first, sameDayRecall], '2026-03-07'), 'waiting');
  assert.equal(beginnerStage([first, sameDayRecall], '2026-03-08'), 'recall');
  assert.equal(beginnerStage([entry('recall', '2026-03-09'), first], '2026-03-12'), 'complete');
});

test('the first device calendar day governs return visits across month and DST boundaries', () => {
  for (const [firstDay, nextDay, lateDay] of [
    ['2026-03-08', '2026-03-09', '2026-03-10'],
    ['2026-11-01', '2026-11-02', '2026-11-03'],
    ['2024-02-29', '2024-03-01', '2024-03-02'],
    ['2026-12-31', '2027-01-01', '2027-01-02'],
  ]) {
    const sessions = [{ ...entry('first', firstDay), date: firstDay + 'T23:59:59.999Z' }];
    assert.equal(beginnerStage(sessions, firstDay), 'waiting');
    assert.equal(beginnerStage(sessions, nextDay), 'recall');
    assert.equal(beginnerStage(sessions, lateDay), 'overdue');
  }
  const date = new Date(2026, 2, 8, 23, 59).toISOString();
  assert.equal(beginnerStage([{ ...entry('first', undefined), date }], '2026-03-09'), 'recall');
});

test('typed practice accepts the practiced request with the requested new drink', () => {
  for (const answer of [
    'Could I get a small iced tea, please?',
    'Excuse me! COULD I GET some green tea?',
    'Could   I get tea? Thanks.',
  ])
    assert.equal(answerPrompt(answer, 'first'), '');
  assert.equal(answerPrompt('Could I get a coffee to go?', 'recall'), '');
  for (const answer of [
    '',
    '차 주세요',
    'Could I get a small iced latte, please?',
    'tea',
    'tea Could I get',
    'Could I get a latte, please? Tea.',
    'Could I get a steak?',
  ])
    assert.ok(answerPrompt(answer, 'first'));
  assert.ok(answerPrompt('Could I get iced tea, please?', 'recall'));
});
