const test = require('node:test');
const assert = require('node:assert/strict');
const { createCoach } = require('../electron/coach.cjs');

const recording = { mimeType: 'audio/webm;codecs=opus', bytes: Uint8Array.of(1, 2, 3, 4) };
const scenario = { title: 'Weekly check-in', role: 'Project lead', goal: 'Explain the delay.' };
const turn = {
  scenario,
  history: [{ role: 'assistant', content: 'How is the timeline looking?' }],
  transcript: 'We need another week.',
};
const result = {
  reply: 'What would help you meet the revised deadline?',
  feedback: '기간을 분명하게 전달했어요. 다음에는 이유도 덧붙여 보세요.',
  expression: 'meet the revised deadline',
  meaning: '조정된 마감일을 맞추다',
};

test('submits real multipart Whisper parameters and extracts timed words', async () => {
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/audio/transcriptions');
      assert.equal(options.headers.Authorization, 'Bearer fixture');
      assert.equal(options.body.get('language'), 'en');
      assert.equal(options.body.get('model'), 'whisper-1');
      assert.equal(options.body.get('response_format'), 'verbose_json');
      assert.equal(options.body.get('timestamp_granularities[]'), 'word');
      assert.equal(options.body.get('file').name, 'voice.webm');
      assert.deepEqual(
        new Uint8Array(await options.body.get('file').arrayBuffer()),
        recording.bytes,
      );
      return Response.json({
        text: ' Hello. ',
        words: [{ word: 'Hello', start: 0.2, end: 0.7 }, { word: 'invalid' }],
      });
    },
  });
  assert.deepEqual(await coach.transcribe(recording), {
    text: 'Hello.',
    words: [{ word: 'Hello', start: 0.2, end: 0.7 }],
  });
});

test('alternate transcription models do not receive Whisper-only options', async () => {
  const coach = createCoach({
    getKey: () => 'fixture',
    transcriptionModel: 'gpt-transcribe',
    fetchImpl: async (_, { body }) => {
      assert.equal(body.get('model'), 'gpt-transcribe');
      assert.equal(body.get('languages[]'), 'en');
      assert.equal(body.get('language'), null);
      assert.equal(body.get('timestamp_granularities[]'), null);
      assert.equal(body.get('response_format'), null);
      return Response.json({ text: 'Hello.' });
    },
  });
  assert.deepEqual(await coach.transcribe(recording), { text: 'Hello.', words: [] });
});

test('sends the scenario, preceding turns and current utterance to Responses', async () => {
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      const body = JSON.parse(options.body);
      assert.equal(body.store, false);
      assert.equal(body.text.format.strict, true);
      assert.deepEqual(JSON.parse(body.input), {
        scenario,
        history: turn.history,
        learnerUtterance: turn.transcript,
      });
      assert.match(body.instructions, /Never infer pronunciation/);
      return Response.json({
        output: [
          { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(result) }] },
        ],
      });
    },
  });
  assert.deepEqual(await coach.reply(turn), result);
});

test('invalid input and a missing key fail before sending any request', async () => {
  const coach = createCoach({
    getKey: () => '',
    fetchImpl: () => assert.fail('unexpected request'),
  });
  await assert.rejects(coach.transcribe({ ...recording, bytes: new Uint8Array() }), /녹음된 소리/);
  await assert.rejects(
    coach.transcribe({ ...recording, bytes: new ArrayBuffer(25_000_001) }),
    /25MB/,
  );
  await assert.rejects(coach.transcribe({ ...recording, mimeType: 'text/html' }), /형식/);
  await assert.rejects(coach.reply({ ...turn, transcript: '' }), /답변/);
  await assert.rejects(coach.reply(turn), /API 키/);
});

test('API errors are actionable without exposing server response contents', async () => {
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: async () =>
      Response.json({ error: { message: 'private upstream text' } }, { status: 401 }),
  });
  await assert.rejects(coach.transcribe(recording), {
    message: 'OpenAI API 키와 모델 접근 권한을 설정에서 확인해 주세요.',
  });
});

test('refusals and incomplete model responses do not become practice material', async () => {
  for (const content of [
    { type: 'refusal', refusal: 'Declined request.' },
    { type: 'output_text', text: JSON.stringify({ reply: 'Missing fields.' }) },
  ]) {
    const coach = createCoach({
      getKey: () => 'fixture',
      fetchImpl: async () => Response.json({ output: [{ type: 'message', content: [content] }] }),
    });
    await assert.rejects(coach.reply(turn), /답변을 완성/);
  }
});
