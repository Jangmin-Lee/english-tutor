const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createAdaptive } = require('../electron/adaptive.cjs');
const { makeRequest, decode } = require('../electron/adaptive-model.cjs');

const source = {
  id: 'fixture-1',
  scenarioId: 'brief-release',
  title: '출시 일정',
  transcript: 'We need more a day for testing.',
  feedback: '시간을 요청할 때 어순을 확인해요.',
};
const ordinary = { ...source, id: 'fixture-2', scenarioId: 'weekly-update' };
const state = { lessons: [], weaknesses: [] };
const date = '2026-11-29T12:00:00Z';
const brief = {
  paragraph:
    '회의 자료의 도표가 아직 완성되지 않았습니다. 운영 회의에서 현재 상황을 설명하고 자료 정리에 하루를 더 달라고 한 뒤, 누가 도표를 확인할지 물어보세요.',
  terms: [
    { ko: '도표', en: 'chart' },
    { ko: '하루 더', en: 'one more day' },
  ],
  points: [
    '도표가 완성되지 않았다고 설명한다',
    '자료 정리에 하루를 더 요청한다',
    '도표를 확인할 담당자를 묻는다',
  ],
  sample: 'The chart is still in progress. Could we have one more day? Who can review it?',
};
function modelOutput(item, paragraph = brief.paragraph) {
  return {
    outcome: 'remediate',
    changes: [],
    lesson: {
      evidenceId: item.id,
      quote: item.transcript,
      reason: '일정을 조율하는 표현을 연습해요.',
      focus: '구체적인 기간 요청하기',
      title: '검토 시간 요청',
      english: 'A timing request',
      description: '상황을 알리고 필요한 시간을 요청해요.',
      goal: '준비할 시간을 협의해요.',
      role: 'A team lead',
      opening: 'How much time do we need?',
      category: '회의',
      level: '중급',
      phrases: [
        {
          text: 'one more day',
          meaning: '하루 더',
          example: 'Could we have one more day?',
          translation: '하루 더 주시겠어요?',
          cue: 'day를 강조해요.',
        },
      ],
      followups: ['Who can help?'],
      brief: { ...brief, paragraph },
    },
  };
}
function envelope(value) {
  return {
    output: [{ content: [{ type: 'output_text', text: JSON.stringify(value) }] }],
    usage: { input_tokens: 50, output_tokens: 100 },
  };
}

test('only meeting evidence enables the extended schema, mixed batches use the cited observation', () => {
  const normal = JSON.parse(makeRequest([ordinary], state).body);
  assert.ok(!normal.text.format.schema.properties.lesson.anyOf[0].properties.brief);
  const request = makeRequest([ordinary, source], state);
  const body = JSON.parse(request.body);
  assert.deepEqual(JSON.parse(body.input).meetingEvidenceIds, [source.id]);
  assert.ok(body.text.format.schema.properties.lesson.anyOf[0].properties.brief);
  const meetingLesson = decode(
    envelope(modelOutput(source)),
    [ordinary, source],
    date,
    request.meetingEvidenceIds,
  ).lesson;
  assert.deepEqual(meetingLesson.brief, brief);
  const ordinaryLesson = decode(
    envelope(modelOutput(ordinary)),
    [ordinary, source],
    date,
    request.meetingEvidenceIds,
  ).lesson;
  assert.ok(!Object.hasOwn(ordinaryLesson, 'brief'));
});

test('missing, incomplete, duplicate-point, private or ungrounded generated briefs cannot be published', () => {
  for (const patch of [
    null,
    { ...brief, points: ['한 가지'] },
    { ...brief, points: Array(3).fill('중복 목표') },
    { ...brief, terms: [{ ko: '도표', en: 'chart' }] },
    { ...brief, sample: 'Contact me at hidden@example.com.' },
    { ...brief, sample: source.transcript },
    { ...brief, paragraph: 'not a Korean prompt' },
  ]) {
    const value = modelOutput(source);
    value.lesson.brief = patch;
    assert.throws(() => decode(envelope(value), [source], date, [source.id]), /형식/);
  }
  const value = modelOutput(source);
  value.lesson.quote = 'fabricated citation';
  assert.throws(() => decode(envelope(value), [source], date, [source.id]), /근거/);
});

test('one budgeted request per attempt yields a playable brief, including after restarting and practising a generated brief', async t => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-meeting-production-'));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  const calls = [];
  const options = {
    directory,
    now: () => new Date(date),
    getKey: () => 'fixture',
    fetchImpl: async (url, { body }) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      const context = JSON.parse(JSON.parse(body).input);
      calls.push(context);
      const value = modelOutput(
        context.observations[0],
        calls.length === 1
          ? brief.paragraph
          : '교육용 자료에 표가 빠졌습니다. 담당자에게 수정 시간 하루와 확인을 요청하세요.',
      );
      value.lesson.title += String(calls.length);
      return Response.json(envelope(value));
    },
  };
  let engine = createAdaptive(options);
  engine.configure({ enabled: true, monthlyBudgetUsd: 0.01 });
  engine.observe(source);
  assert.equal((await engine.run()).status, 'budget');
  assert.equal(calls.length, 0);
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  const first = (await engine.run()).lessons[0];
  assert.deepEqual(first.brief, brief);
  engine = createAdaptive(options);
  assert.deepEqual(engine.snapshot().lessons[0].brief, brief);
  engine.observe({
    ...source,
    id: 'second-attempt',
    scenarioId: first.id,
    transcript: 'Could we have one more day?',
  });
  const next = await engine.run();
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[1].meetingEvidenceIds, ['second-attempt']);
  assert.deepEqual(calls[1].previousMeetingPrompts, [brief.paragraph]);
  assert.equal(next.lessons[0].sourceScenarioId, first.id);
  assert.equal(next.lessons.length, 2);
  assert.notEqual(next.lessons[0].brief.paragraph, first.brief.paragraph);
  assert.equal(next.spentUsd, (2 * (50 * 750 + 100 * 4500)) / 1e9);
});
