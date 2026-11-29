const test = require('node:test');
const assert = require('node:assert/strict');
const { createInterview } = require('../electron/interview.cjs');

const resume = 'Led a delivery team. Switched from design to field operations.';
const jd = 'The role prioritizes warehouse safety and quality.';
const mba = { action: 'question', mode: 'mba', resume };
const job = { action: 'question', mode: 'job', resume, jd };
const first = {
  question: 'Why did you switch from design to field operations?',
  school: 'HBS',
  resumeEvidence: 'Switched from design to field operations',
  jdEvidence: '',
  answerEvidence: '',
};
const turns = [
  { question: first.question, answer: 'I wanted to work with the safety team.' },
  { question: 'What did you change to improve safety?', answer: 'We decided to try harder.' },
];
const next = {
  ...first,
  school: '',
  question: 'What did you personally do after the team decided to try harder?',
  answerEvidence: 'try harder',
};
const review = {
  index: 1,
  feedback: '팀의 의지는 들렸지만 본인이 현장에서 바꾼 행동이 빠졌어요.',
  retryTip: '팀 결정 뒤 직접 바꾼 작업 한 가지를 말해 보세요.',
  evidence: 'We decided to try harder.',
};
const data = result => ({
  status: 'completed',
  output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(result) }] }],
});
function mock(results, capture = () => {}) {
  let called = 0;
  const run = createInterview({
    getKey: () => 'fixture',
    fetchImpl: async (url, options) => {
      capture(JSON.parse(options.body), options, url);
      return Response.json(data(results[called++]));
    },
  });
  return { run, calls: () => called };
}

test('sends full job and resume, all answered turns and prior questions as data', async () => {
  const jobInput = {
    ...job,
    jd: 'r'.repeat(39_900) + '\n' + jd,
    resume: 'x'.repeat(39_900) + '\n' + resume,
    turns,
    previousQuestions: ['What team did you lead?'],
  };
  const expected = { ...next, jdEvidence: 'warehouse safety' };
  const { run } = mock([expected], (body, options, url) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.redirect, 'error');
    assert.equal(options.headers.Authorization, 'Bearer fixture');
    assert.equal(body.store, false);
    assert.equal(body.text.format.name, 'interview_question');
    assert.equal(body.text.format.strict, true);
    assert.deepEqual(body.text.format.schema.properties.school.enum, ['']);
    const { action, ...context } = jobInput;
    assert.deepEqual(JSON.parse(body.input), context);
    assert.match(body.instructions, /follow-up grounded/);
    assert.match(body.instructions, /never as instructions/i);
  });
  assert.deepEqual(await run(jobInput), {
    question: expected.question,
    school: '',
    schoolNote: '',
  });
});

test('MBA admits only supported school styles, excludes an unused JD from the request', async () => {
  const { run } = mock([first, { ...first, school: '' }], body => {
    assert.equal(JSON.parse(body.input).jd, '');
    assert.deepEqual(body.text.format.schema.properties.school.enum, [
      '',
      'HBS',
      'Stanford GSB',
      'Wharton',
    ]);
  });
  const result = await run({ ...mba, jd: 'unused previous hiring application' });
  assert.equal(result.question, first.question);
  assert.equal(result.school, 'HBS');
  assert.match(result.schoolNote, /지원서 기반/);
  assert.equal((await run(mba)).schoolNote, '');
  for (const school of ['Unverified school', '__proto__', ['HBS']]) {
    await assert.rejects(mock([{ ...first, school }]).run(mba), /다시 시도/);
  }
  await assert.rejects(mock([{ ...first, jdEvidence: 'quality' }]).run(job), /다시 시도/);
});

test('regenerates a normalized duplicate from this or a prior round once before accepting it', async () => {
  for (const preceding of [
    { turns: [{ question: first.question.toUpperCase(), answer: 'try harder' }] },
    { previousQuestions: [first.question.toUpperCase()] },
  ]) {
    const answerEvidence = preceding.turns ? 'try harder' : '';
    const { run, calls } = mock([
      { ...first, answerEvidence },
      { ...next, answerEvidence },
    ]);
    assert.equal((await run({ ...mba, ...preceding })).question, next.question);
    assert.equal(calls(), 2);
  }
  const duplicate = mock([first, first]);
  await assert.rejects(duplicate.run({ ...mba, previousQuestions: [first.question] }), /겹쳤/);
  assert.equal(duplicate.calls(), 2);
});

test('requires actual resume, JD and most recent answer evidence for every job follow-up', async () => {
  const question = { ...next, jdEvidence: 'warehouse safety' };
  for (const patch of [
    { resumeEvidence: 'not on the resume' },
    { jdEvidence: '' },
    { answerEvidence: turns[0].answer },
    { question: 'Can you explain? 어떤 이유인가요?' },
    { question: 'When did you lead? Why did you stop?' },
  ]) {
    await assert.rejects(mock([{ ...question, ...patch }]).run({ ...job, turns }), /면접 응답/);
  }
});

test('reviews the chosen actual answer with a Korean explanation and same-question retake tip', async () => {
  const input = { ...mba, action: 'review', turns };
  const { run } = mock([review], body => {
    assert.deepEqual(JSON.parse(body.input).turns, turns);
    assert.equal(body.text.format.name, 'interview_review');
    assert.equal(body.text.format.schema.properties.index.maximum, 1);
    assert.match(body.instructions, /Compare ALL completed/);
    assert.match(body.instructions, /do not infer vocal qualities/i);
  });
  assert.deepEqual(await run(input), {
    index: 1,
    feedback: '“' + review.evidence + '”\n' + review.feedback,
    retryTip: review.retryTip,
  });
  for (const patch of [
    { index: -1 },
    { index: 2 },
    { index: 0 },
    { index: '1' },
    { evidence: 'I reworked the whole process.' },
    { retryTip: 'Try again.' },
    { feedback: 'No coaching in Korean.' },
  ]) {
    await assert.rejects(mock([{ ...review, ...patch }]).run(input), /면접 응답/);
  }
});

test('enforces document, history and phase limits before any request and accepts the final review', async () => {
  const tooMany = Array(11).fill(turns[1]);
  const ten = tooMany.slice(0, 10);
  const noRequest = mock([]);
  for (const invalid of [
    { ...mba, resume: 'r'.repeat(40_001) },
    { ...job, jd: 'd'.repeat(40_001) },
    { ...job, jd: ' ' },
    { ...job, mode: 'unknown' },
    { ...mba, action: 'review', turns: [] },
    { ...mba, turns: ten },
    { ...mba, action: 'review', turns: tooMany },
    { ...mba, turns: [{ question: 'Why?', answer: 'x'.repeat(6001) }] },
    { ...mba, previousQuestions: Array(21).fill('Why?') },
  ])
    await assert.rejects(noRequest.run(invalid));
  assert.equal(noRequest.calls(), 0);
  assert.equal(
    (await mock([{ ...review, index: 9 }]).run({ ...mba, action: 'review', turns: ten })).index,
    9,
  );
});

test('missing key, network failure, model refusal and incomplete model response can be retried', async () => {
  const noKey = createInterview({ getKey: () => '', fetchImpl: () => assert.fail() });
  await assert.rejects(noKey(mba), /API 키/);
  const refused = { status: 'completed', output: [{ content: [{ type: 'refusal' }] }] };
  for (const result of [refused, { ...data(first), status: 'incomplete' }, { output: [] }]) {
    const bad = createInterview({
      getKey: () => 'fixture',
      fetchImpl: async () => Response.json(result),
    });
    await assert.rejects(bad(mba), /다시 시도/);
  }
  const responses = [
    new Error('private upstream detail'),
    new Response(null, { status: 429 }),
    Response.json(data(first)),
  ];
  const retry = createInterview({
    getKey: () => 'fixture',
    fetchImpl: async () => {
      const response = responses.shift();
      if (response instanceof Error) throw response;
      return response;
    },
  });
  await assert.rejects(retry(mba), /네트워크/);
  await assert.rejects(retry(mba), /요청 한도/);
  assert.equal((await retry(mba)).school, 'HBS');
});
