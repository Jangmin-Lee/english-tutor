const test = require('node:test');
const assert = require('node:assert/strict');
const { createCoach } = require('../electron/coach.cjs');

const brief = {
  paragraph:
    '자료 검토는 끝났습니다. 표 하나의 확인이 남았으니 목요일까지 동료에게 확인을 부탁하세요.',
  terms: [
    { ko: '검토를 마치다', en: 'finish reviewing' },
    { ko: '확인하다', en: 'double-check' },
  ],
  points: ['자료 검토를 끝냈다', '표 하나를 확인해야 한다', '목요일까지 동료에게 확인을 요청한다'],
};
const scenario = {
  title: '진행 보고',
  role: 'A teammate',
  goal: '검토 진행 상황을 보고하세요.',
  brief,
};
const transcript = 'I went through the material. There is one table left.';
const answer = {
  reply: 'I see. When do you need the table checked?',
  feedback: '검토를 마친 점은 전달됐어요. 동료가 언제까지 무엇을 확인하면 되는지도 부탁해 보세요.',
  expression: 'Could you check the table by Thursday?',
  meaning: '목요일까지 표를 확인해 주시겠어요?',
  revision: 'I’ve gone through the material. There’s one table left to check.',
  coverage: ['covered', 'partial', 'missing'],
};
function respond(data, status = 'completed') {
  return Response.json({
    status,
    output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(data) }] }],
  });
}

test('meeting attempts use the current explanation, three ordered points and optional vocabulary', async () => {
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: async (url, { body }) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      const request = JSON.parse(body);
      assert.equal(request.store, false);
      assert.deepEqual(JSON.parse(request.input), {
        scenario,
        history: [],
        learnerUtterance: transcript,
      });
      assert.match(request.instructions, /Accept synonyms, paraphrases/);
      assert.match(request.instructions, /Never infer pronunciation/);
      const format = request.text.format;
      assert.equal(format.name, 'meeting_brief_attempt');
      assert.equal(format.strict, true);
      assert.deepEqual(format.schema.properties.coverage.items.enum, [
        'covered',
        'partial',
        'missing',
      ]);
      assert.equal(format.schema.properties.coverage.minItems, 3);
      return respond(answer);
    },
  });
  const output = await coach.reply({
    scenario: {
      ...scenario,
      brief: { ...brief, sample: 'This sample must not be sent to the model.' },
    },
    history: [{ role: 'user', content: 'A previous attempt included the date.' }],
    transcript,
  });
  assert.deepEqual(output, answer);
});

test('invalid meeting inputs fail before an API request', async () => {
  const coach = createCoach({
    getKey: () => 'fixture',
    fetchImpl: () => assert.fail('Unexpected API call'),
  });
  for (const invalid of [
    null,
    { ...brief, paragraph: ' ' },
    { ...brief, points: ['한 개'] },
    { ...brief, points: ['가', '', '다'] },
    { ...brief, terms: [{ ko: '보고', en: 'x'.repeat(161) }] },
    { ...brief, terms: Array(9).fill(brief.terms[0]) },
  ]) {
    await assert.rejects(
      coach.reply({ scenario: { ...scenario, brief: invalid }, transcript }),
      /회의 상황/,
    );
  }
});

test('malformed or incomplete assessments never become feedback', async () => {
  for (const [patch, status] of [
    [{ coverage: ['covered', 'partial'] }],
    [{ coverage: ['covered', 'partial', 'yes'] }],
    [{ revision: ' ' }],
    [{}, 'incomplete'],
  ]) {
    const coach = createCoach({
      getKey: () => 'fixture',
      fetchImpl: async () => respond({ ...answer, ...patch }, status),
    });
    await assert.rejects(coach.reply({ scenario, transcript }), /완성하지 못했어요/);
  }
});
