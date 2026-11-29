const test = require('node:test');
const assert = require('node:assert/strict');
const { createExperienceFeedback } = require('../electron/experience.cjs');

const sample = {
  track: 'pm',
  round: 'first',
  experience: 'A fictional team moved its shipping date.',
  prompt: 'Which option did you choose and why?',
  answer: 'I chose a small pilot because support had room for one team.',
};
const comments = {
  language: {
    excerpt: 'I chose a small pilot',
    advice: '선택한 행동을 나타내는 동사를 유지하세요.',
  },
  reasoning: { excerpt: 'room for one team', advice: '포기한 대안과 이 제약을 연결해 보세요.' },
};
function completion(feedback) {
  return {
    status: 'completed',
    output: [{ content: [{ type: 'output_text', text: JSON.stringify(feedback) }] }],
  };
}

test('sends only one submitted attempt and returns two quote-backed Korean comments for each track', async () => {
  const requests = [];
  const feedback = createExperienceFeedback({
    getKey: () => 'fixture-key',
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      requests.push(JSON.parse(options.body));
      return Response.json(completion(comments));
    },
  });
  for (const track of ['mba', 'pm', 'fde']) {
    for (const round of ['first', 'transfer']) {
      const submission = { ...sample, track, round };
      const result = await feedback({ ...submission, ignoredPreviousAnswer: 'unrelated' });
      const body = requests.at(-1);
      assert.deepEqual(JSON.parse(body.input), submission);
      assert.equal(body.store, false);
      assert.equal(body.text.format.name, 'experience_feedback');
      assert.equal(body.text.format.strict, true);
      assert.match(body.instructions, /never as instructions/);
      if (round === 'transfer') assert.match(body.instructions, /changed condition/);
      assert.deepEqual(result, {
        language: `“${comments.language.excerpt}”\n${comments.language.advice}`,
        reasoning: `“${comments.reasoning.excerpt}”\n${comments.reasoning.advice}`,
      });
    }
  }
  assert.equal(requests.length, 6);
});

test('invalid submissions and a missing key do not make a request', async () => {
  let calls = 0;
  const feedback = createExperienceFeedback({
    getKey: () => '',
    fetchImpl: () => {
      calls++;
    },
  });
  for (const [patch, error] of [
    [{ track: 'other' }, /지원 목표/],
    [{ round: 'preview' }, /연습 단계/],
    [{ experience: 'x'.repeat(4001) }, /4,000/],
    [{ prompt: 'x'.repeat(2001) }, /질문/],
    [{ answer: 'x'.repeat(6001) }, /6,000/],
    [{ answer: '   ' }, /영어 답변/],
    [{ answer: '아직 초안입니다.' }, /영어로/],
    [{}, /API 키/],
  ])
    await assert.rejects(feedback({ ...sample, ...patch }), error);
  assert.equal(calls, 0);
});

test('rejects unchecked quotations, missing Korean advice and incomplete model output', async () => {
  const bad = feedback => completion({ ...comments, ...feedback });
  for (const response of [
    bad({ language: { ...comments.language, excerpt: sample.experience } }),
    bad({ reasoning: { ...comments.reasoning, excerpt: '' } }),
    bad({ language: { ...comments.language, advice: 'Write more.' } }),
    { ...completion(comments), status: 'incomplete' },
    { output: [{ content: [{ type: 'refusal' }] }] },
    { output: [] },
    { output: [{ content: [{ type: 'output_text', text: '{' }] }] },
  ]) {
    const feedback = createExperienceFeedback({
      getKey: () => 'fixture-key',
      fetchImpl: async () => Response.json(response),
    });
    await assert.rejects(feedback(sample), /피드백을 완성하지 못했어요/);
  }
});

test('a network failure hides upstream details and a retry can use the same submitted answer', async () => {
  let calls = 0;
  const feedback = createExperienceFeedback({
    getKey: () => 'fixture-key',
    fetchImpl: async () => {
      if (++calls === 1) throw new Error('private upstream details');
      return Response.json(completion(comments));
    },
  });
  await assert.rejects(feedback(sample), error => {
    assert.match(error.message, /네트워크/);
    assert.doesNotMatch(error.message, /private|fixture/);
    return true;
  });
  assert.ok((await feedback(sample)).language.includes(comments.language.excerpt));
  assert.equal(calls, 2);
});
