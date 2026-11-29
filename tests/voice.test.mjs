import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoicePlayer, localNarrators, voiceId } from '../renderer/voice.js';

function voice(name, lang = 'en-US', extra = {}) {
  return { name, lang, voiceURI: name, localService: true, ...extra };
}

class MockSynth extends EventTarget {
  available = [];
  spoken = [];
  cancellations = 0;
  getVoices() {
    return this.available;
  }
  speak(item) {
    this.spoken.push(item);
  }
  cancel() {
    this.cancellations++;
  }
}
class Utterance {
  constructor(text) {
    this.text = text;
  }
}

test('selects local narration by quality and name, independently of device order', () => {
  const voices = [
    voice('Albert', 'en-US', { default: true }),
    voice('Eddy (영어(미국))'),
    voice('Daniel', 'en-GB'),
    voice('Ava'),
    voice('Samantha'),
    voice('Eloquence', 'ko-KR'),
    voice('Remote Natural', 'en-US', { localService: false }),
    voice('Karen (Enhanced)', 'en-AU'),
    voice('Zarvox'),
  ];
  const expected = ['Karen (Enhanced)', 'Samantha', 'Daniel', 'Ava'];
  assert.deepEqual(
    localNarrators(voices).map(v => v.name),
    expected,
  );
  assert.deepEqual(
    localNarrators([...voices].reverse()).map(v => v.name),
    expected,
  );
});

test('uses the saved narrator and its accent, then falls back if it was removed', () => {
  const synth = new MockSynth();
  const samantha = voice('Samantha'),
    daniel = voice('Daniel', 'en-GB');
  synth.available = [samantha, daniel];
  const player = createVoicePlayer(synth, Utterance);
  player.play('Good morning.', voiceId(daniel));
  assert.equal(synth.spoken[0].voice, daniel);
  assert.equal(synth.spoken[0].lang, 'en-GB');
  synth.available = [samantha];
  player.play('Good morning.', voiceId(daniel));
  assert.equal(synth.cancellations, 1);
  assert.equal(synth.spoken[1].voice, samantha);
  player.stop();
});

test('waits for local voice discovery and discards stale or cancelled speech', () => {
  const synth = new MockSynth();
  const player = createVoicePlayer(synth, Utterance);
  synth.available = [voice('Bells')];
  player.play('Queued greeting', '', { kind: 'automatic' });
  player.stop('automatic');
  player.play('Preview', '', { kind: 'preview' });
  player.stop('automatic');
  assert.equal(synth.spoken.length, 0);
  const selected = voice('Samantha');
  synth.available.push(selected);
  synth.dispatchEvent(new Event('voiceschanged'));
  assert.deepEqual(
    synth.spoken.map(v => v.text),
    ['Preview'],
  );
  assert.equal(synth.spoken[0].voice, selected);
  player.setCaptureActive(true);
  assert.equal(synth.cancellations, 1);
  let message;
  player.play('During recording', '', {
    onError: m => {
      message = m;
    },
  });
  assert.match(message, /녹음/);
  assert.equal(synth.spoken.length, 1);
  player.setCaptureActive(false);
  player.play('After recording', '');
  assert.equal(synth.spoken.length, 2);
  player.stop();
});
