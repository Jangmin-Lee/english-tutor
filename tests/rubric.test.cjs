const test = require('node:test');
const assert = require('node:assert/strict');
const { createCoach } = require('../electron/coach.cjs');

const scenario = {
  title: '출시 안내',
  role: 'A teammate',
  goal: '일정 변경에 동의를 구하세요.',
  brief: {
    paragraph: '월요일 출시 전 결제 문제가 발견됐습니다. 수요일로 옮겨도 되는지 물어보세요.',
    terms: [{ ko: '미루다', en: 'postpone' }],
    points: ['월요일 출시 예정', '결제 문제 발견', '수요일로 미루는 데 동의 요청'],
  },
};
const transcript = 'We had planned to launch on Monday, but the payment test failed.';
const base = {
  reply: 'Understood.',
  feedback: '수요일로 조정할 수 있는지도 물어보세요.',
  expression: 'Could we move the launch?',
  meaning: '출시를 미뤄도 될까요?',
  coverage: ['covered', 'covered', 'missing'],
  revision: 'We planned a Monday launch, but payments failed during testing.',
};
const writing = ['task', 'cohesion', 'lexical', 'grammar'];
const speaking = ['fluency', 'lexical', 'grammar', 'pronunciation'];
function grade(ids, bands) {
  return {
    ...base,
    criteria: ids.map((id, i) => ({
      id,
      band: bands[i],
      evidence: '출시와 결제 문제를 but으로 연결했어요.',
      tip: '새 출시일을 질문으로 덧붙여 보세요.',
    })),
  };
}
function response(grade) {
  return Response.json({
    status: 'completed',
    output: [{ content: [{ type: 'output_text', text: JSON.stringify(grade) }] }],
  });
}

test('writing sends only the authored text, retrieves GT criteria, computes an equally weighted practice band', async () => {
  const desired = grade(writing, [7, 6, 7, 7]); // 6.75 rounds to 7.0
  desired.overall = 1;
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: async (url, { body }) => {
      const r = JSON.parse(body);
      assert.equal(url, 'https://api.openai.com/v1/responses');
      assert.equal(r.store, false);
      assert.equal(r.text.format.name, 'ielts_writing_attempt');
      assert.match(r.instructions, /General Training Writing Task 1/);
      assert.match(r.instructions, /professional written English/);
      assert.deepEqual(r.text.format.schema.properties.criteria.items.properties.id.enum, writing);
      assert.deepEqual(JSON.parse(r.input), {
        mode: 'writing',
        learnerUtterance: transcript,
        history: [],
        scenario,
      });
      return response(desired);
    },
  });
  const result = await coach.reply({
    mode: 'writing',
    scenario,
    transcript,
    history: [{ role: 'user', content: 'yesterday' }],
  });
  assert.deepEqual(result.rubric, {
    version: 'ielts-practice-v1',
    mode: 'writing',
    overall: 7,
    criteria: desired.criteria,
  });
  assert.deepEqual(result.coverage, base.coverage);
});

test('transcript-only speaking cannot get delivery bands or unsafe model commentary in those rows', async () => {
  const scored = grade(speaking, [9, 6, 7, 9]);
  scored.criteria[0].evidence = 'invented pauses';
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: async (url, { body }) => {
      const r = JSON.parse(body);
      assert.equal(url, 'https://api.openai.com/v1/responses');
      assert.match(r.instructions, /Only a transcript/);
      assert.equal(r.text.format.name, 'ielts_speaking_attempt');
      return response(scored);
    },
  });
  const { rubric } = await coach.reply({ mode: 'speaking', scenario, transcript });
  assert.deepEqual(
    rubric.criteria.map(r => r.band),
    [null, 6, 7, null],
  );
  assert.ok(!JSON.stringify(rubric).includes('invented'));
  assert.equal(rubric.overall, null);
});

test('authorized speaking grading uses original WAV plus transcript in one grading call', async () => {
  const { encodeMonoWav } = await import('../renderer/audio-encode.js');
  const samples = Float32Array.from(
    { length: 16000 },
    (_, i) => Math.sin((2 * Math.PI * 180 * i) / 16000) * 0.2,
  );
  const audio = encodeMonoWav({
    sampleRate: 16000,
    numberOfChannels: 1,
    length: samples.length,
    getChannelData: () => samples,
  });
  let calls = 0;
  const coach = createCoach({
    getKey: () => 'fixture',
    audioModel: 'fixture-audio',
    fetchImpl: async (url, { body }) => {
      ++calls;
      const r = JSON.parse(body);
      assert.equal(url, 'https://api.openai.com/v1/chat/completions');
      assert.equal(r.store, false);
      assert.deepEqual(r.modalities, ['text']);
      assert.equal(r.model, 'fixture-audio');
      assert.match(r.messages[0].content, /Listen to the original recording/);
      const [data, clip] = r.messages[1].content;
      assert.deepEqual(JSON.parse(data.text), {
        mode: 'speaking',
        learnerUtterance: transcript,
        history: [],
        scenario,
      });
      assert.equal(clip.input_audio.format, 'wav');
      assert.deepEqual(Buffer.from(clip.input_audio.data, 'base64'), Buffer.from(audio));
      return Response.json({
        choices: [
          {
            finish_reason: 'stop',
            message: { content: JSON.stringify(grade(speaking, [5, 6, 5, 5])) },
          },
        ],
      });
    },
  });
  const { rubric } = await coach.reply({ mode: 'speaking', audio, scenario, transcript });
  assert.equal(calls, 1);
  assert.equal(rubric.overall, 5.5);
});

test('rejects invalid routes and WAV before sending a request', async () => {
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: () => assert.fail('Unexpected request'),
  });
  for (const [mode, audio] of [
    ['speaking', new Uint8Array(4)],
    ['writing', new Uint8Array(4)],
    ['unknown', undefined],
    [undefined, new Uint8Array(5)],
  ]) {
    await assert.rejects(coach.reply({ mode, audio, scenario, transcript }));
  }
  await assert.rejects(
    coach.reply({ mode: 'speaking', scenario: { ...scenario, brief: undefined }, transcript }),
  );
});

test('unrated, underspecified, malformed, missing, duplicated and refused assessments are handled explicitly', async () => {
  const raw = grade(writing, [null, 5, 6, 6]);
  const check = (data, text = transcript) =>
    createCoach({ getKey: () => 'fixture', fetchImpl: async () => response(data) }).reply({
      mode: 'writing',
      scenario,
      transcript: text,
    });
  assert.equal((await check(raw)).rubric.overall, null);
  assert.deepEqual(
    (await check(grade(writing, [8, 9, 8, 9]), 'Yes')).rubric.criteria.map(row => row.band),
    [null, null, null, null],
  );
  for (const patch of [{ band: 7.5 }, { band: 10 }, { evidence: ' ' }, { id: 'cohesion' }]) {
    const broken = structuredClone(raw);
    Object.assign(broken.criteria[0], patch);
    await assert.rejects(check(broken), /완성하지/);
  }
  await assert.rejects(check({ ...raw, criteria: raw.criteria.slice(0, 3) }), /완성하지/);
  const bad = createCoach({
    getKey: () => 'fixture',
    fetchImpl: async () => Response.json({ output: [{ content: [{ type: 'refusal' }] }] }),
  });
  await assert.rejects(bad.reply({ mode: 'writing', scenario, transcript }), /완성하지/);
});
