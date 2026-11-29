const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { createFreeChat } = require('../electron/free-chat.cjs');

const DAY = 86400000;
const noMemory = { topic: '', facts: [] };
const note = (topic, key, quote, replaces = '') => ({ topic, facts: [{ key, quote, replaces }] });

async function fixture(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'cadence-free-'));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  let time = Date.UTC(2026, 0, 1);
  const calls = [],
    responses = [];
  async function fetchImpl(url, init) {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(init.body);
    assert.equal(body.store, false);
    assert.equal(body.text.format.name, 'free_conversation_turn');
    const input = JSON.parse(body.input);
    calls.push(input);
    const behavior = responses.shift() || {};
    if (behavior.delay) await behavior.delay();
    if (behavior.failure) return new Response('', { status: behavior.failure });
    const result = {
      reply: 'Tell me more about ' + input.learnerUtterance,
      feedback: '좋아요.',
      expression: 'follow up',
      meaning: '후속 조치',
      memory: behavior.memory || noMemory,
    };
    return Response.json({
      status: 'completed',
      output: [{ content: [{ type: 'output_text', text: JSON.stringify(result) }] }],
    });
  }
  let service;
  function restart() {
    service = createFreeChat({ directory, getKey: () => 'fixture', fetchImpl, now: () => time });
  }
  restart();
  return {
    get service() {
      return service;
    },
    restart,
    calls,
    responses,
    directory,
    advance: days => {
      time += days * DAY;
    },
    send: (transcript, memory = noMemory, requestId = randomUUID()) => {
      responses.push({ memory });
      return service.reply({ requestId, transcript });
    },
  };
}

test('recent exchanges and topic evidence survive restart; pruned text never re-enters prompts', async t => {
  const f = await fixture(t);
  await f.service.configure({ recentLimit: 2, topicLimit: 2 });
  await f.send(
    'I lead the Atlas launch. Extra temporary aside.',
    note('출시', 'atlas-lead', 'I lead the Atlas launch.'),
  );
  await f.send('A separate conversation.');
  await f.send('Another turn.');
  f.restart();
  let snap = await f.service.snapshot();
  assert.deepEqual(
    snap.recent.map(pair => pair.user),
    ['A separate conversation.', 'Another turn.'],
  );
  assert.deepEqual(
    snap.recent.map(pair => pair.assistant),
    snap.recent.map(pair => 'Tell me more about ' + pair.user),
  );
  assert.equal(snap.topics[0].summary, 'I lead the Atlas launch.');
  await f.send('What do you remember?');
  const input = f.calls.at(-1);
  assert.deepEqual(input.recent, snap.recent);
  assert.deepEqual(input.topics, snap.topics);
  assert.doesNotMatch(JSON.stringify(input), /temporary aside/);
  await f.service.configure({ recentLimit: 0, topicLimit: 0 });
  const raw = await fs.readFile(path.join(f.directory, 'free-chat.json'), 'utf8');
  assert.doesNotMatch(raw, /Atlas|temporary aside|separate conversation|Tell me more/);
  await f.service.configure({ recentLimit: 20, topicLimit: 16 });
  f.restart();
  snap = await f.service.snapshot();
  assert.deepEqual(snap.recent, []);
  assert.deepEqual(snap.topics, []);
});

test('age removes individual details gradually; snapshots, paraphrases, and unsupported repetition do not renew evidence', async t => {
  const f = await fixture(t);
  const quotes = [
    'I booked a studio.',
    'Our binder is yellow.',
    'My editor lives abroad.',
    'I work on weekends.',
  ];
  for (const [i, q] of quotes.entries()) await f.send(q, note('업무', 'work-fact-' + i, q));
  const first = await f.service.snapshot();
  assert.equal(first.topics[0].summary.split(' · ').length, 4);
  f.advance(6);
  await f.send('What was the plan again?', note('업무', 'invented', quotes[0]));
  await f.send(quotes[3], note('업무', 'different-key', quotes[3]));
  await f.send('On weekends I work.', note('업무', 'work-fact-3', 'On weekends I work.'));
  assert.equal((await f.service.snapshot()).topics[0].updatedAt, first.topics[0].updatedAt);
  f.advance(1);
  assert.equal((await f.service.snapshot()).topics[0].summary.split(' · ').length, 2);
  f.restart();
  f.advance(14);
  assert.equal((await f.service.snapshot()).topics[0].summary, quotes[3]);
  f.advance(24);
  assert.deepEqual((await f.service.snapshot()).topics, []);
});

test('only a new learner-supported fact moves a topic forward and explicit corrections replace contradictory details', async t => {
  const f = await fixture(t);
  await f.service.configure({ recentLimit: 5, topicLimit: 2 });
  const former = 'I currently work for Amber.',
    current = 'I now work for Violet.';
  await f.send(former, note('직장', 'employer-amber', former));
  await f.send(
    'I play cello on Saturdays.',
    note('음악', 'weekend-cello', 'I play cello on Saturdays.'),
  );
  await f.send('This month is different.', note('직장', 'repeated-employer', former));
  assert.equal((await f.service.snapshot()).topics[0].title, '음악');
  await f.send(current, note('직장', 'employer-amber', current, former));
  let topics = (await f.service.snapshot()).topics;
  assert.equal(topics[0].summary, current);
  assert.doesNotMatch(JSON.stringify(topics), /Amber/);
  await f.send(former, note('직장', 'employer-amber', former, current));
  assert.equal((await f.service.snapshot()).topics[0].summary, former);
  await f.send(
    'I study classical history.',
    note('공부', 'studies-history', 'I study classical history.'),
  );
  topics = (await f.service.snapshot()).topics;
  assert.deepEqual(
    topics.map(topic => topic.title),
    ['공부', '직장'],
  );
});

test('retries reuse complete results, forgotten receipts hold only IDs, failures leave memory untouched', async t => {
  const f = await fixture(t);
  const input = { requestId: randomUUID(), transcript: 'A synthetic private sentence.' };
  f.responses.push({ failure: 503 });
  await assert.rejects(f.service.reply(input), /응답/);
  assert.deepEqual((await f.service.snapshot()).recent, []);
  const result = await f.service.reply(input);
  f.restart();
  assert.deepEqual(await f.service.reply(input), result);
  assert.equal(f.calls.length, 2);
  await assert.rejects(f.service.reply({ ...input, transcript: 'Different text' }), /답변 번호/);
  await f.service.configure({ recentLimit: 0 });
  await assert.rejects(f.service.reply(input), /이미 완료/);
  assert.equal(f.calls.length, 2);
  const disk = JSON.parse(await fs.readFile(path.join(f.directory, 'free-chat.json'), 'utf8'));
  assert.deepEqual(disk.receipts, [input.requestId]);
  assert.doesNotMatch(JSON.stringify(disk), /synthetic private|Tell me more/);
});

test('queued calls and settings changes share order across service handles; duplicate concurrent submissions commit once', async t => {
  const f = await fixture(t);
  let release, entered;
  const started = new Promise(resolve => {
    entered = resolve;
  });
  const gate = new Promise(resolve => {
    release = resolve;
  });
  f.responses.push({
    delay: () => {
      entered();
      return gate;
    },
  });
  const input = { requestId: randomUUID(), transcript: 'I learn French.' };
  const a = f.service.reply(input);
  f.restart();
  const duplicate = f.service.reply(input);
  const b = f.service.reply({ requestId: randomUUID(), transcript: 'I want to study.' });
  const settings = f.service.configure({ recentLimit: 1 });
  await started;
  assert.equal(f.calls.length, 1);
  release();
  const [first, same] = await Promise.all([a, duplicate, b, settings]);
  assert.deepEqual(first, same);
  assert.equal(f.calls.length, 2);
  assert.deepEqual(
    f.calls[1].recent.map(x => x.user),
    [input.transcript],
  );
  assert.deepEqual(
    (await f.service.snapshot()).recent.map(x => x.user),
    ['I want to study.'],
  );
});

test('fresh turns advance inactivity even without changing the clock; configuration boundaries are validated', async t => {
  const f = await fixture(t);
  await f.service.configure({ recentLimit: 0 });
  await assert.rejects(f.service.configure({ topicLimit: 17 }), /한도/);
  await assert.rejects(f.service.configure({ recentLimit: -1 }), /한도/);
  const q = 'I design sailboats.';
  await f.send(q, note('취미', 'design-sailboats', q));
  for (let i = 0; i < 80; i++) await f.send('New turn ' + i);
  assert.deepEqual((await f.service.snapshot()).topics, []);
});
