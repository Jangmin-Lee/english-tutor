const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createAdaptive } = require('../electron/adaptive.cjs');

const source = {
  id: 'turn-1',
  scenarioId: 'weekly-update',
  title: '주간 팀 미팅',
  transcript: 'Yesterday I finish the report.',
  feedback: '완료된 일에는 과거형을 사용해 보세요.',
};
const usage = {
  input_tokens: 500,
  output_tokens: 350,
  input_tokens_details: { cached_tokens: 100 },
};
const expectedCost = (400 * 750 + 100 * 75 + 350 * 4500) / 1e9;
function sampleResult(ob, action = 'observe') {
  const cite = { evidenceId: ob.id, quote: ob.transcript };
  return {
    outcome: action === 'observe' ? 'remediate' : 'extend',
    changes: [
      {
        ...cite,
        id: 'past-tense',
        label: '완료된 일에 과거형 사용',
        summary: '완료된 행동을 표현하는 시제를 점검했어요.',
        action,
      },
    ],
    lesson: {
      ...cite,
      reason: '완료한 일을 과거형으로 전달하는 연습이에요.',
      focus: '과거형으로 진행 상황 보고',
      title: action === 'observe' ? '납품 완료 보고' : '행사 진행 결과 보고',
      english: 'A delivery update',
      description: '완료한 일을 공유해요.',
      goal: '완료된 업무와 다음 할 일을 구분해요.',
      role: 'A customer checking progress',
      opening: action === 'observe' ? 'What did your team finish?' : 'How did the event go?',
      category: '회의',
      level: '중급',
      phrases: [
        {
          text: 'We completed it.',
          meaning: '완료했어요.',
          example: 'We completed the review yesterday.',
          translation: '어제 검토를 완료했어요.',
          cue: 'completed의 두 번째 음절에 강세를 주세요.',
        },
      ],
      followups: ['What happened next?', 'What will you do tomorrow?'],
    },
  };
}
function output(value, billed = usage) {
  return Response.json({
    usage: billed,
    output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify(value) }] }],
  });
}
function temp(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-adaptive-test-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
function setup(t, respond, opts = {}) {
  const directory = temp(t);
  const calls = [];
  const options = {
    directory,
    getKey: () => 'synthetic',
    now: () => new Date('2026-11-30T12:00:00Z'),
    fetchImpl: async (url, request) => {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      assert.equal(request.headers.Authorization, 'Bearer synthetic');
      const body = JSON.parse(request.body),
        context = JSON.parse(body.input);
      calls.push({ body, context });
      return respond
        ? respond(context, calls.length)
        : output(sampleResult(context.observations[0]));
    },
    ...opts,
  };
  const engine = createAdaptive(options);
  t.after(() => engine.stop());
  return { engine, calls, directory, options };
}
async function until(predicate) {
  const deadline = Date.now() + 6000;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error('Timed out');
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

test('opt-in, price reservation and duplicate detection guard the API boundary', async t => {
  const { engine, calls, options } = setup(t);
  assert.equal(engine.snapshot().enabled, false);
  engine.observe({ ...source, id: 'before' });
  await engine.run();
  assert.equal(calls.length, 0);
  for (const invalid of [-1, '2', 0.001, Infinity])
    assert.throws(() => engine.configure({ enabled: true, monthlyBudgetUsd: invalid }));
  engine.configure({ enabled: true, monthlyBudgetUsd: 0.01 });
  engine.observe(source);
  engine.observe(source);
  assert.equal(engine.snapshot().queued, 1);
  assert.equal((await engine.run()).status, 'budget');
  assert.equal(calls.length, 0);
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  const snapshot = await engine.run();
  assert.equal(snapshot.lessons.length, 1);
  assert.equal(snapshot.weaknesses[0].status, 'active');
  assert.equal(snapshot.reservedUsd, 0);
  assert.equal(snapshot.spentUsd, expectedCost);
  assert.equal(calls[0].body.model, 'gpt-5.4-mini-2026-03-17');
  assert.equal(calls[0].body.service_tier, 'default');
  assert.equal(calls[0].body.store, false);
  assert.equal(calls[0].context.observations.length, 1);
  assert.match(snapshot.lessons[0].id, /^adaptive-/);
  assert.equal(snapshot.lessons[0].image, './assets/meeting.jpg');
  assert.ok(!JSON.stringify(snapshot).includes(source.transcript));
  assert.ok(
    !fs
      .readFileSync(path.join(options.directory, 'adaptive-learning.json'), 'utf8')
      .includes(source.transcript),
  );
  const after = createAdaptive(options);
  after.observe(source);
  await after.run();
  assert.equal(calls.length, 1);
  assert.deepEqual(after.snapshot(), snapshot);
});

test('relearning in a generated lesson can resolve an existing weakness and create new context', async t => {
  const { engine, calls } = setup(t, (context, n) =>
    output(sampleResult(context.observations[0], n === 1 ? 'observe' : 'resolve')),
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe(source);
  const first = (await engine.run()).lessons[0];
  engine.observe({
    ...source,
    id: 'another-turn',
    scenarioId: first.id,
    title: first.title,
    transcript: 'We finished the delivery yesterday.',
  });
  const second = await engine.run();
  assert.equal(calls[1].context.recentLessons[0].id, first.id);
  assert.equal(calls[1].context.weaknesses[0].id, 'past-tense');
  assert.equal(second.weaknesses.length, 1);
  assert.equal(second.weaknesses[0].status, 'resolved');
  assert.equal(second.lessons.length, 2);
  assert.equal(second.lessons[1].id, first.id);
  assert.notEqual(second.lessons[0].opening, first.opening);
  assert.equal(second.lessons[0].sourceScenarioId, first.id);
});

test('neutral observations may create no fault and no lesson; uncited model output is rejected', async t => {
  const { engine } = setup(t, (context, n) => {
    if (n === 1) return output({ outcome: 'skip', changes: [], lesson: null });
    const v = sampleResult(context.observations[0]);
    v.changes[0].quote = 'Words the learner did not say';
    return output(v);
  });
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe({ ...source, transcript: 'Hello.' });
  let s = await engine.run();
  assert.equal(s.status, 'ready');
  assert.equal(s.spentUsd, expectedCost);
  assert.deepEqual(s.weaknesses, []);
  assert.deepEqual(s.lessons, []);
  engine.observe({ ...source, id: 'other' });
  s = await engine.run();
  assert.equal(s.status, 'error');
  assert.equal(s.lessons.length, 0);
  assert.equal(s.spentUsd, 2 * expectedCost);
});

test('one in-flight job survives concurrent requests, opt-out, re-enable and a UTC month boundary', async t => {
  let release,
    current = new Date('2026-11-30T23:59:50Z');
  const { engine, calls, directory } = setup(
    t,
    context =>
      new Promise(resolve => {
        release = () => resolve(output(sampleResult(context.observations[0])));
      }),
    { now: () => current },
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 2 });
  engine.observe(source);
  const one = engine.run(),
    two = engine.run();
  await until(() => !!release);
  const reservation = engine.snapshot().reservedUsd;
  assert.ok(reservation > expectedCost);
  engine.observe({ ...source, id: 'queued-during-call' });
  assert.equal(engine.snapshot().queued, 1);
  engine.configure({ enabled: false, monthlyBudgetUsd: 0 });
  assert.equal(engine.snapshot().queued, 0);
  engine.configure({ enabled: true, monthlyBudgetUsd: 0.5 });
  engine.observe({ ...source, id: 'new-consent' });
  current = new Date('2026-12-01T00:00:10Z');
  release();
  await Promise.all([one, two]);
  const s = engine.snapshot();
  assert.equal(calls.length, 1);
  assert.equal(s.month, '2026-12');
  assert.equal(s.monthlyBudgetUsd, 0.5);
  assert.equal(s.queued, 1);
  assert.equal(s.lessons.length, 0);
  assert.equal(s.spentUsd, 0);
  assert.equal(
    JSON.parse(fs.readFileSync(path.join(directory, 'adaptive-learning.json'))).months['2026-11'] /
      1e9,
    expectedCost,
  );
});

test('unknown usage and process interruption charge the reservation and never replay dispatched evidence', async t => {
  let release;
  const { engine, calls, options, directory } = setup(
    t,
    context =>
      new Promise(resolve => {
        release = () => resolve(output(sampleResult(context.observations[0]), null));
      }),
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe(source);
  const run = engine.run();
  await until(() => !!release);
  const held = engine.snapshot().reservedUsd;
  const restoredDir = temp(t);
  fs.copyFileSync(
    path.join(directory, 'adaptive-learning.json'),
    path.join(restoredDir, 'adaptive-learning.json'),
  );
  const restored = createAdaptive({ ...options, directory: restoredDir });
  assert.equal(restored.snapshot().reservedUsd, 0);
  assert.equal(restored.snapshot().spentUsd, held);
  assert.equal(restored.snapshot().status, 'error');
  restored.observe(source);
  await restored.run();
  assert.equal(calls.length, 1);
  release();
  assert.equal((await run).spentUsd, held);
});

test('background resumes pending evidence after restart, waits for a key, and halts on HTTP rejection', async t => {
  let key = false;
  const { engine, options, calls } = setup(
    t,
    (context, n) =>
      n === 1 ? Response.json({}, { status: 429 }) : output(sampleResult(context.observations[0])),
    { hasKey: () => key },
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe(source);
  assert.equal((await engine.run()).status, 'key');
  assert.equal(calls.length, 0);
  key = true;
  const restored = createAdaptive(options);
  t.after(() => restored.stop());
  restored.start();
  await until(() => restored.snapshot().status === 'error');
  assert.equal(restored.snapshot().queued, 1);
  assert.equal(restored.snapshot().spentUsd, 0);
  restored.start();
  assert.equal(calls.length, 1);
  assert.equal((await restored.run()).lessons.length, 1);
  assert.equal(calls.length, 2);
});

test('a network loss consumes one reservation, while corrupt budget storage fails closed', async t => {
  const { engine, options, directory, calls } = setup(t, () => {
    throw new Error('offline');
  });
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe(source);
  const s = await engine.run();
  assert.equal(s.status, 'error');
  assert.ok(s.spentUsd > expectedCost);
  assert.equal(s.queued, 0);
  await engine.run();
  assert.equal(calls.length, 1);
  fs.writeFileSync(path.join(directory, 'adaptive-learning.json'), '{broken');
  const restored = createAdaptive(options);
  assert.equal(restored.snapshot().status, 'error');
  assert.throws(() => restored.configure({ enabled: true, monthlyBudgetUsd: 10 }));
  restored.observe(source);
  await restored.run();
  assert.equal(calls.length, 1);
  assert.equal(fs.readFileSync(path.join(directory, 'adaptive-learning.json'), 'utf8'), '{broken');
});

test('a budget-blocked observation rolls into the new UTC month without changing its lesson ID history', async t => {
  let current = new Date('2026-11-30T18:00:00Z');
  const { engine, calls, options } = setup(
    t,
    context => output(sampleResult(context.observations[0]), null),
    { now: () => current },
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 0.02 });
  engine.observe(source);
  const first = await engine.run();
  assert.equal(calls.length, 1);
  assert.ok(first.spentUsd <= 0.02);
  engine.observe({ ...source, id: 'second' });
  assert.equal((await engine.run()).status, 'budget');
  current = new Date('2026-12-01T00:01:00Z');
  const restarted = createAdaptive(options);
  assert.equal(restarted.snapshot().spentUsd, 0);
  assert.equal(restarted.snapshot().status, 'queued');
  const reviewed = await restarted.run();
  assert.equal(calls.length, 2);
  assert.ok(reviewed.spentUsd <= 0.02);
  assert.equal(reviewed.lessons.at(-1).id, first.lessons[0].id);
});

test('the paid profile stores a brief language note, even if a generated reason echoes a free-chat transcript', async t => {
  const { engine, directory } = setup(t, context => {
    const ob = context.observations[0],
      result = sampleResult(ob);
    result.lesson.reason = '연습을 계속해요. ' + ob.transcript;
    result.changes[0].summary = '원래 발화: ' + ob.transcript;
    return output(result);
  });
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe({
    ...source,
    scenarioId: 'free-chat',
    transcript: 'My secret appointment is on this Friday.',
  });
  const s = await engine.run();
  assert.equal(s.lessons.length, 1);
  assert.doesNotMatch(
    fs.readFileSync(path.join(directory, 'adaptive-learning.json'), 'utf8'),
    /secret appointment/,
  );
});

test('each committed lesson is assessed and announced once; old lessons can be kept or deleted offline', async t => {
  const notices = [];
  const { engine, directory, options, calls } = setup(
    t,
    context => {
      const result = sampleResult(context.observations[0]);
      result.lesson.followups = [result.lesson.opening.toUpperCase()];
      result.lesson.goal = 'TODO';
      return output(result);
    },
    {
      onLessonCreated: lesson => {
        const durable = JSON.parse(fs.readFileSync(path.join(directory, 'adaptive-learning.json')));
        notices.push({ lesson, saved: durable.lessons[0] });
      },
    },
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe(source);
  const first = (await engine.run()).lessons[0];
  assert.equal(first.quality.status, 'needs-review');
  assert.match(first.quality.issues.map(issue => issue.reason).join(' '), /후속 질문/);
  assert.ok(first.quality.issues.every(issue => issue.reason && issue.improvement));
  assert.equal(first.revision, 1);
  assert.deepEqual(notices, [{ lesson: first, saved: first }]);
  engine.observe({ ...source, id: 'turn-2' });
  await engine.run();
  assert.equal(notices.length, 1, 'an exact duplicate discarded by production has no arrival');

  const file = path.join(directory, 'adaptive-learning.json');
  const ledger = JSON.parse(fs.readFileSync(file));
  delete ledger.lessons[0].quality;
  delete ledger.lessons[0].revision;
  ledger.lessons.push({ ...ledger.lessons[0], id: 'adaptive-legacy-2' });
  fs.writeFileSync(file, JSON.stringify(ledger));
  const restored = createAdaptive({ ...options, hasKey: () => false });
  restored.configure({ enabled: false, monthlyBudgetUsd: 0 });
  assert.deepEqual(restored.snapshot().lessons[0], first);
  const kept = await restored.reviewLesson({ id: first.id, action: 'keep' });
  assert.equal(kept.lessons[0].quality.status, 'kept');
  assert.equal(kept.lessons[0].quality.issues.length, first.quality.issues.length);
  const final = await restored.reviewLesson({ id: 'adaptive-legacy-2', action: 'delete' });
  assert.deepEqual(
    final.lessons.map(l => l.id),
    [first.id],
  );
  await assert.rejects(restored.reviewLesson({ id: first.id, action: 'delete' }));
  assert.deepEqual(createAdaptive({ ...options, hasKey: () => false }).snapshot(), final);
  assert.equal(notices.length, 1, 'restoring, keeping and deleting do not emit arrivals');
  assert.equal(calls.length, 2);
});

test('one explicit improvement request sends the generated lesson and its issues, keeps the original ID, and rechecks before announcement', async t => {
  const notices = [];
  let release;
  const { engine, options, calls } = setup(
    t,
    (context, n) => {
      if (n === 1) {
        const result = sampleResult(context.observations[0]);
        result.lesson.followups = [result.lesson.opening];
        return output(result);
      }
      assert.deepEqual(Object.keys(context).sort(), ['issues', 'lesson']);
      assert.ok(context.issues.every(item => item.improvement));
      assert.ok(!JSON.stringify(context).includes(source.transcript));
      return new Promise(resolve => {
        release = () =>
          resolve(output({ ...context.lesson, followups: ['What needs to happen next?'] }));
      });
    },
    { onLessonCreated: lesson => notices.push(lesson) },
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe(source);
  const first = (await engine.run()).lessons[0];
  const action = { id: first.id, action: 'improve' };
  const p = engine.reviewLesson(action);
  await until(() => !!release);
  assert.ok(engine.snapshot().reservedUsd > 0);
  await assert.rejects(engine.reviewLesson(action), /처리하고/);
  await assert.rejects(engine.reviewLesson({ ...action, action: 'delete' }), /처리하고/);
  await engine.run();
  assert.equal(calls.length, 2);
  assert.equal(calls[1].body.text.format.name, 'adaptive_lesson_revision');
  assert.equal(calls[1].body.store, false);
  release();
  const refined = await p;
  assert.equal(refined.lessons.length, 1);
  const lesson = refined.lessons[0];
  assert.deepEqual(lesson.quality, { status: 'passed', issues: [] });
  assert.equal(lesson.createdAt, first.createdAt);
  assert.equal(lesson.id, first.id);
  assert.equal(lesson.revision, 2);
  assert.deepEqual(notices, [first, lesson]);
  assert.deepEqual(createAdaptive(options).snapshot(), refined);
  assert.equal(refined.spentUsd, expectedCost * 2);
  await assert.rejects(engine.reviewLesson(action), /이미 처리/);
});

test('failed or withdrawn improvements preserve the original and never replay themselves', async t => {
  const notices = [];
  let key = true,
    release;
  const { engine, options, calls } = setup(
    t,
    (context, n) => {
      if (n === 1) {
        const result = sampleResult(context.observations[0]);
        result.lesson.goal = 'TODO';
        return output(result);
      }
      if (n === 2) return Response.json({}, { status: 429 });
      if (n === 3) return output(context.lesson);
      if (n === 4) throw new Error('offline');
      return new Promise(resolve => {
        release = () =>
          resolve(output({ ...context.lesson, goal: '완료한 일의 영향을 설명해요.' }));
      });
    },
    { hasKey: () => key, onLessonCreated: lesson => notices.push(lesson) },
  );
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  engine.observe(source);
  const original = (await engine.run()).lessons[0];
  const action = { id: original.id, action: 'improve' };
  engine.configure({ enabled: false, monthlyBudgetUsd: 1 });
  await assert.rejects(engine.reviewLesson(action), /제작을 켜고/);
  engine.configure({ enabled: true, monthlyBudgetUsd: 0.01 });
  await assert.rejects(engine.reviewLesson(action), /예산/);
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  key = false;
  await assert.rejects(engine.reviewLesson(action), /API 키/);
  key = true;
  assert.equal(calls.length, 1);
  await assert.rejects(engine.reviewLesson(action), /거절/);
  assert.equal(engine.snapshot().spentUsd, expectedCost);
  await assert.rejects(engine.reviewLesson(action), /개선본에도.*기존 수업/);
  assert.equal(engine.snapshot().spentUsd, 2 * expectedCost);
  await assert.rejects(engine.reviewLesson(action), /예약액/);
  assert.ok(engine.snapshot().spentUsd > 2 * expectedCost);
  const pending = engine.reviewLesson(action);
  await until(() => !!release);
  engine.configure({ enabled: false, monthlyBudgetUsd: 1 });
  engine.configure({ enabled: true, monthlyBudgetUsd: 1 });
  release();
  await assert.rejects(pending, /꺼서/);
  const restored = createAdaptive(options);
  await restored.run();
  assert.equal(calls.length, 5);
  assert.deepEqual(restored.snapshot().lessons, [original]);
  assert.deepEqual(notices, [original]);
});
