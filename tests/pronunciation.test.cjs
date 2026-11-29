const test = require('node:test');
const assert = require('node:assert/strict');
const { createPronunciation } = require('../electron/pronunciation.cjs');

const reference = 'Let’s circle back this afternoon.';
async function sample() {
  const { encodeMonoWav } = await import('../renderer/audio-encode.js');
  const left = Float32Array.from([0, 0.75, -1, 0.25]);
  const right = Float32Array.from([0, 0.25, -1, 0.75]);
  const bytes = encodeMonoWav({
    sampleRate: 16000,
    numberOfChannels: 2,
    length: 4,
    getChannelData: i => (i ? right : left),
  });
  return { bytes, reference };
}
const feedback = {
  clarity: 'clear',
  referencePart: 'circle back',
  observation: 'back에 힘이 실려서 표현이 잘 들려요.',
  exercise: 'circle BACK을 한 덩어리로 말해 보세요.',
};
const success = content =>
  Response.json({ choices: [{ finish_reason: 'stop', message: { content } }] });

test('passes unaltered encoded recording and reference to an audio-input model once', async () => {
  const request = await sample();
  let calls = 0;
  const assess = createPronunciation({
    getKey: () => 'fake',
    fetchImpl: async (url, options) => {
      calls++;
      assert.equal(url, 'https://api.openai.com/v1/chat/completions');
      const body = JSON.parse(options.body);
      assert.equal(body.model, 'gpt-audio-1.5');
      assert.equal(body.store, false);
      assert.deepEqual(body.modalities, ['text']);
      const [prompt, audio] = body.messages[1].content;
      assert.equal(JSON.parse(prompt.text).reference, reference);
      assert.equal(audio.type, 'input_audio');
      assert.equal(audio.input_audio.format, 'wav');
      const wav = Buffer.from(audio.input_audio.data, 'base64');
      assert.deepEqual(wav, Buffer.from(request.bytes));
      assert.equal(wav.readInt16LE(46), 16384);
      assert.equal(wav.readInt16LE(48), -32768);
      return success(JSON.stringify(feedback));
    },
  });
  assert.deepEqual(await assess(request), feedback);
  assert.equal(calls, 1);
});
test('does not send invalid buffers or a request without a key', async () => {
  const request = await sample();
  const assess = createPronunciation({
    getKey: () => '',
    fetchImpl: () => assert.fail('unexpected API call'),
  });
  await assert.rejects(assess({ ...request, bytes: new Uint8Array(150) }), /WAV/);
  await assert.rejects(assess({ ...request, reference: '' }), /문장/);
  await assert.rejects(assess(request), /API 키/);
});
test('does not attribute an invented reference word or accept incomplete feedback', async () => {
  const request = await sample();
  const uncertain = { ...feedback, clarity: 'uncertain', referencePart: 'incorrect phrase' };
  const assess = createPronunciation({
    getKey: () => 'fake',
    fetchImpl: async () => success(JSON.stringify(uncertain)),
  });
  assert.deepEqual(await assess(request), { ...uncertain, referencePart: '' });
  for (const output of ['{}', 'incomplete', null]) {
    const incomplete = createPronunciation({
      getKey: () => 'fake',
      fetchImpl: async () => success(output),
    });
    await assert.rejects(incomplete(request), /완성하지/);
  }
});
test('audio-model access failures can be retried without exposing API response details', async () => {
  const assess = createPronunciation({
    getKey: () => 'fake',
    fetchImpl: async () => new Response('private failure', { status: 403 }),
  });
  await assert.rejects(
    assess(await sample()),
    error => error.message.includes('접근 권한') && !error.message.includes('private'),
  );
});
