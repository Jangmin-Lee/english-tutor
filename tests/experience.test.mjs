import assert from 'node:assert/strict';
import test from 'node:test';
import {
  followingMidnight,
  homeTrack,
  isDue,
  localFeedback,
  newExperience,
  recordFeedback,
  restoreExperience,
  stageFor,
  tracks,
} from '../renderer/experience-data.js';

const written = 'I chose a smaller pilot because the team could test it this week.';
const feedback = {
  language: '핵심 동사를 확인하세요.',
  reasoning: '근거를 확인하세요.',
  mode: 'ai',
};

test('one shared experience keeps three independent drafts and feedback schedules', () => {
  const state = newExperience();
  Object.assign(state, {
    experience: '부서 간 마감 조율',
    source: 'assisted',
    started: true,
    track: 'pm',
  });
  const nearMidnight = new Date(2027, 0, 31, 23, 59, 59);
  state.rounds.mba.draft = 'I listened to both teams.';
  recordFeedback(state.rounds.pm, written, feedback, nearMidnight);
  state.rounds.fde.draft = 'Which systems do you use?';
  assert.equal(stageFor(state, 'pm', nearMidnight), 'feedback');
  assert.equal(stageFor(state, 'mba', nearMidnight), 'draft');
  assert.equal(isDue(state.rounds.pm, nearMidnight), false);
  assert.equal(isDue(state.rounds.pm, followingMidnight(nearMidnight)), true);
  assert.equal(state.rounds.pm.first.dueDay, '2027-02-01');
  assert.equal(state.rounds.pm.first.practiceDay, '2027-01-31');
  assert.deepEqual(restoreExperience(JSON.parse(JSON.stringify(state))), state);
  assert.equal(new Set(Object.values(tracks).map(t => t.transfer)).size, 3);
});

test('same-day submissions cannot overwrite first feedback; the next local day supports a single fresh response', () => {
  const state = newExperience();
  Object.assign(state, { experience: '한 주간의 실험', started: true });
  const round = state.rounds.mba;
  const firstTime = new Date(2028, 1, 28, 22);
  const tomorrow = followingMidnight(firstTime);
  assert.equal(tomorrow.getDate(), 29);
  assert.ok(recordFeedback(round, written, feedback, firstTime));
  assert.equal(recordFeedback(round, 'discarded', feedback, firstTime), false);
  assert.equal(recordFeedback(round, 'not started', feedback, tomorrow), false);
  round.retryStarted = true;
  assert.equal(stageFor(state, 'mba', firstTime), 'feedback');
  assert.equal(recordFeedback(round, 'too early', feedback, firstTime), false);
  assert.equal(stageFor(state, 'mba', tomorrow), 'transfer');
  round.draft = 'I would listen to the team again.';
  const resumed = restoreExperience(JSON.parse(JSON.stringify(state)));
  assert.equal(stageFor(resumed, 'mba', tomorrow), 'transfer');
  const retry = resumed.rounds.mba;
  assert.ok(recordFeedback(retry, retry.draft, { ...feedback, mode: 'local' }, tomorrow));
  assert.equal(recordFeedback(retry, 'duplicate', feedback, tomorrow), false);
  assert.equal(retry.first.answer, written);
  assert.equal(retry.second.answer, 'I would listen to the team again.');
  assert.equal(retry.second.practiceDay, '2028-02-29');
  assert.equal(retry.draft, '');
  assert.equal(stageFor(resumed, 'mba', tomorrow), 'done');
});

test('old experience records recover the first completion day but leave undated transfer answers alone', () => {
  const state = newExperience();
  Object.assign(state, { started: true, experience: 'A pilot' });
  const round = state.rounds.pm;
  round.first = { answer: written, feedback, dueDay: '2028-03-01' };
  round.second = { answer: 'We changed the pilot.', feedback };
  const restored = restoreExperience(state).rounds.pm;
  assert.equal(restored.first.practiceDay, '2028-02-29');
  assert.equal(restored.second.practiceDay, undefined);
  round.first.dueDay = '2028-02-31';
  assert.equal(restoreExperience(state).rounds.pm.first, null);
});

test('unstarted profiles and damaged track records restore independently', () => {
  assert.equal(stageFor(restoreExperience(null)), 'setup');
  const state = newExperience();
  Object.assign(state, { started: true, experience: 'A handoff', track: 'fde' });
  recordFeedback(state.rounds.pm, written, feedback);
  state.rounds.fde.draft = 'Could you clarify the deadline?';
  state.rounds.mba.first = { answer: { trim: 42 }, feedback };
  const result = restoreExperience(state);
  assert.deepEqual(result.rounds.pm.first, state.rounds.pm.first);
  assert.equal(result.rounds.mba.first, null);
  assert.equal(result.rounds.fde.draft, state.rounds.fde.draft);
});

test('home opens the selected due track, then an existing retry, then any due track', () => {
  const state = newExperience();
  Object.assign(state, { started: true, experience: 'A pilot', track: 'pm' });
  const firstDay = new Date(2027, 3, 15, 17);
  const due = followingMidnight(firstDay);
  assert.equal(homeTrack(state, firstDay), 'pm');
  recordFeedback(state.rounds.mba, written, feedback, firstDay);
  assert.equal(homeTrack(state, firstDay), 'pm');
  assert.equal(homeTrack(state, due), 'mba');
  recordFeedback(state.rounds.fde, written, feedback, firstDay);
  state.rounds.fde.retryStarted = true;
  state.rounds.fde.draft = 'I would ask for a sample.';
  assert.equal(homeTrack(state, due), 'fde');
  recordFeedback(state.rounds.pm, written, feedback, firstDay);
  assert.equal(homeTrack(state, due), 'pm');
  assert.equal(state.rounds.fde.draft, 'I would ask for a sample.');
});

test('local feedback cites the answer, adapts to the changed role condition and accepts short input', () => {
  const local = localFeedback('pm', false, written);
  assert.equal(local.mode, 'local');
  assert.ok(local.language.includes(written));
  assert.match(local.reasoning, /chose/);
  assert.notEqual(local.reasoning, localFeedback('pm', true, written).reasoning);
  assert.notEqual(local.reasoning, localFeedback('fde', false, written).reasoning);
  assert.match(localFeedback('mba', false, 'I').language, /한 문장/);
  assert.match(
    localFeedback('fde', false, 'I am directly communicate with clients.').language,
    /-ing/,
  );
  assert.doesNotMatch(localFeedback('fde', false, 'I am work ready.').language, /-ing/);
});
