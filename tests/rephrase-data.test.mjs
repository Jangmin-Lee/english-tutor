import assert from 'node:assert/strict';
import test from 'node:test';
import {
  findRephraseSets,
  freshRound,
  nextRephraseSet,
  rephraseSets,
  restoreRephrasing,
  totalPhrases,
} from '../renderer/rephrase-data.js';

test('each situation offers four distinct English rephrasings with Korean recall cues', () => {
  assert.equal(new Set(rephraseSets.map(set => set.id)).size, rephraseSets.length);
  const phrases = new Set();
  for (const set of rephraseSets) {
    assert.match(set.title, /[가-힣]/u);
    assert.match(set.situation, /[가-힣]/u);
    assert.equal(set.variants.length, 4, set.id);
    for (const key of ['phrase', 'sentence', 'cue']) {
      assert.equal(new Set(set.variants.map(v => v[key].trim().toLowerCase())).size, 4, set.id);
    }
    for (const { phrase, sentence, cue } of set.variants) {
      assert.match(phrase, /^[a-z]+(?:-[a-z]+)* .+/i);
      assert.match(sentence, /\bI\b.*[.!?]$/);
      assert.match(cue, /[가-힣]/u);
      const [verb] = phrase.split(' ');
      assert.doesNotMatch(cue, new RegExp('\\b' + verb + '\\b', 'i'), phrase);
      phrases.add(phrase.toLowerCase());
    }
  }
  assert.equal(totalPhrases, rephraseSets.length * 4);
  assert.ok(phrases.size >= 200);
  for (const target of ['consolidate ', 'elaborate on ', 'escalate ']) {
    assert.ok(
      [...phrases].some(phrase => phrase.startsWith(target)),
      target,
    );
  }
});

test('mixed-language searches match the situation, sentence and nuance in the same set', () => {
  const cases = [
    ['세 팀 ＣＯＮＳＯＬＩＤＡＴＥ 통합', 'reporting-weekly-reports'],
    ['결제 PAYMENT 결정권자', 'delivery-escalate'],
    ['우선순위 broker 접점', 'coordination-priorities'],
  ];
  for (const [query, id] of cases) {
    assert.ok(
      findRephraseSets(query).some(set => set.id === id),
      query,
    );
  }
  assert.deepEqual(findRephraseSets('   '), rephraseSets);
  assert.deepEqual(findRephraseSets('consolidate xyzunmatchedxyz'), []);
});

test('every situation is discoverable through its Korean workplace aliases', () => {
  for (const set of rephraseSets) {
    assert.ok(set.aliases.length > 0, set.id);
    for (const alias of set.aliases) {
      assert.ok(findRephraseSets(alias).slice(0, 3).includes(set), alias);
    }
  }
  for (const [query, id] of [
    ['주간 보고', 'reporting-weekly-reports'],
    ['주간보고', 'reporting-weekly-reports'],
    ['  보고서  취합  ', 'reporting-weekly-reports'],
    ['상사에게보고', 'delivery-escalate'],
    ['escalate', 'delivery-escalate'],
    ['일정이 밀렸어요', 'delivery-defer'],
    ['회의 결과 정리', 'reporting-log-decision'],
    ['일정 잡기', 'coordination-availability'],
  ]) {
    assert.equal(findRephraseSets(query)[0]?.id, id, query);
  }
});

test('search ranks primary fields before incidental matches and preserves catalog order on ties', () => {
  const source = findRephraseSets('자료 출처').map(set => set.id);
  assert.deepEqual(source.slice(0, 2), ['reporting-source-trail', 'reporting-weekly-reports']);

  const feedbackSets = rephraseSets.filter(set =>
    set.aliases.some(alias => alias.includes('피드백')),
  );
  assert.ok(feedbackSets.length > 1);
  assert.deepEqual(findRephraseSets('피드백').slice(0, feedbackSets.length), feedbackSets);
  assert.deepEqual(findRephraseSets('follow-up'), findRephraseSets('follow up'));
});

test('restoring saved work preserves valid drafts and repairs obsolete or malformed rounds', () => {
  const [a, b, c] = rephraseSets;
  const answer = 'I compared A & B <again>.';
  const restored = restoreRephrasing({
    selected: a.id,
    rounds: {
      [a.id]: { stage: 'recall', index: 99, revealed: true, answers: [answer, 4, 'y'.repeat(900)] },
      [b.id]: { stage: 'done', index: -2, revealed: true },
      [c.id]: { stage: 'unknown', index: '2', answers: null },
      retired: { stage: 'done' },
    },
    completed: [a.id, 'retired', a.id],
  });
  assert.equal(restored.selected, a.id);
  assert.deepEqual(restored.rounds[a.id], {
    stage: 'recall',
    index: 3,
    revealed: true,
    answers: [answer, '', 'y'.repeat(800), ''],
  });
  assert.deepEqual(restored.rounds[b.id], { ...freshRound(b), stage: 'done' });
  assert.deepEqual(restored.rounds[c.id], freshRound(c));
  assert.equal(restored.rounds.retired, undefined);
  assert.deepEqual(new Set(restored.completed), new Set([a.id, b.id]));
  assert.equal(restored.completed.length, 2);
  assert.deepEqual(restoreRephrasing(restored), restored);
  for (const raw of [undefined, null, { selected: 'retired', completed: 'obsolete' }]) {
    assert.deepEqual(restoreRephrasing(raw), { selected: a.id, rounds: {}, completed: [] });
  }
});

test('next practice skips completed situations, wraps, and allows review after finishing all', () => {
  const [first, second, third] = rephraseSets;
  assert.equal(nextRephraseSet(first, [second.id]), third);
  assert.equal(nextRephraseSet(rephraseSets.at(-1), [first.id]), second);
  assert.equal(
    nextRephraseSet(
      first,
      rephraseSets.map(set => set.id),
    ),
    second,
  );
});
