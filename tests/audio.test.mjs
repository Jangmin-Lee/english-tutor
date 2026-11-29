import test from 'node:test';
import assert from 'node:assert/strict';
import { measureSpeech, wordsToRevisit } from '../renderer/audio-metrics.js';

const rate = 16000;
function sample(duration, frequencyAt) {
  return Float32Array.from({ length: Math.round(duration * rate) }, (_, i) => {
    const frequency = frequencyAt(i / rate);
    return frequency ? 0.22 * Math.sin((2 * Math.PI * frequency * i) / rate) : 0;
  });
}

test('silence produces no pitch and trailing quiet is not an internal pause', () => {
  const silence = measureSpeech(
    sample(2, () => 0),
    rate,
  );
  assert.equal(silence.lowHz, null);
  assert.equal(silence.hasSignal, false);
  assert.equal(silence.pauses, 0);
  const ending = measureSpeech(
    sample(2, t => (t < 1 ? 180 : 0)),
    rate,
  );
  assert.equal(ending.pauses, 0);
});

test('estimates voiced pitch and an internal pause in a synthetic signal', () => {
  const report = measureSpeech(
    sample(3, t => (t < 1 ? 180 : t < 2 ? 0 : 240)),
    rate,
  );
  assert.ok(Math.abs(report.lowHz - 180) < 5);
  assert.ok(Math.abs(report.highHz - 240) < 6);
  assert.equal(report.pauses, 1);
  assert.equal(report.seconds, 3);
});

test('retains actual omitted target words when a transcript has extra words', () => {
  assert.deepEqual(
    wordsToRevisit(
      "Let's walk through the meeting notes.",
      "Well, let's walk through our meeting notes!",
    ),
    ['the'],
  );
  assert.deepEqual(wordsToRevisit('I’ll follow up.', "I'll follow up!"), []);
  assert.deepEqual(wordsToRevisit('We can go now', 'we can definitely go now'), []);
});

test('estimates a change in the last two voiced windows and skips sparse speech', () => {
  assert.equal(
    measureSpeech(
      sample(2, t => (t > 1.65 ? 250 : 175)),
      rate,
    ).ending,
    'rising',
  );
  assert.equal(
    measureSpeech(
      sample(2, t => (t > 1.65 ? 175 : 250)),
      rate,
    ).ending,
    'falling',
  );
  assert.equal(
    measureSpeech(
      sample(2, () => 190),
      rate,
    ).ending,
    'level',
  );
  assert.equal(
    measureSpeech(
      sample(2, t => (t > 1.8 ? 190 : 0)),
      rate,
    ).ending,
    null,
  );
});
