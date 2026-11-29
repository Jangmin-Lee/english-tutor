const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createDailyReview } = require('../electron/daily-review.cjs');

function fixture(t, systemSchedule) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-daily-'));
  let clock = new Date(2026, 10, 30, 7, 30);
  const banners = [],
    changes = [];
  const open = () =>
    createDailyReview({
      directory,
      systemSchedule,
      now: () => clock,
      showNotice: notice => banners.push(notice.id),
      onChange: () => changes.push(clock.getTime()),
    });
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  return {
    open,
    directory,
    banners,
    changes,
    setClock: date => {
      clock = date;
    },
  };
}

test('daily confirmation uses local calendar days and does not mark new results as read', t => {
  const f = fixture(t);
  const daily = f.open();
  assert.equal(daily.snapshot().acknowledged, false);
  assert.equal(daily.acknowledge('2026-11-30').acknowledged, true);
  daily.publish({
    id: 't1',
    kind: 'transcript',
    target: 'session:123',
    text: 'private user content',
  });
  daily.publish({ id: 't1', kind: 'transcript', target: 'session:123' });
  assert.deepEqual(f.banners, ['t1']);
  assert(
    !fs
      .readFileSync(path.join(f.directory, 'daily-review.json'), 'utf8')
      .includes('private user content'),
  );
  const restored = f.open();
  assert(restored.snapshot().acknowledged);
  assert(!restored.snapshot().notices[0].read);
  restored.readNotice('t1');
  assert(restored.readNotice('t1').notices[0].read);
  restored.tick();
  const count = f.changes.length;
  f.setClock(new Date(2026, 11, 1, 0, 0));
  restored.tick();
  assert.equal(f.changes.length, count + 1);
  assert.throws(() => restored.acknowledge('2026-11-30'), /날짜/);
  assert.equal(restored.snapshot().acknowledged, false);
  assert(restored.acknowledge('2026-12-01').acknowledged);
});

test('catch up after sleep or restart exactly once per due day, with opt-out persisted', async t => {
  const f = fixture(t),
    daily = f.open();
  await daily.configure({ enabled: true, time: '08:30' });
  f.setClock(new Date(2026, 10, 30, 9, 0));
  daily.tick();
  f.open().tick();
  assert.deepEqual(f.banners, ['reminder:2026-11-30']);
  f.setClock(new Date(2026, 11, 2, 18, 40));
  const restored = f.open();
  restored.tick();
  assert.deepEqual(f.banners, ['reminder:2026-11-30', 'reminder:2026-12-02']);
  await restored.configure({ enabled: false, time: '08:30' });
  f.setClock(new Date(2026, 11, 3, 9, 0));
  f.open().tick();
  assert.equal(f.banners.length, 2);
});

test('a new reminder set in the past starts the next day and can be moved into the future', async t => {
  const f = fixture(t),
    daily = f.open();
  await daily.configure({ enabled: true, time: '06:30' });
  assert.equal(f.banners.length, 0);
  await daily.configure({ enabled: true, time: '09:15' });
  f.setClock(new Date(2026, 10, 30, 9, 15));
  daily.tick();
  assert.deepEqual(f.banners, ['reminder:2026-11-30']);
});

test('calendar scheduler handles quit independently; denied scheduling preserves the prior choice', async t => {
  const requests = [];
  const f = fixture(t, async setting => {
      requests.push(setting);
      if (setting.time === '08:15') throw new Error('권한 거부');
    }),
    daily = f.open();
  const p1 = daily.configure({ enabled: true, time: '08:14' });
  const p2 = daily.configure({ enabled: true, time: '08:15' });
  await p1;
  await assert.rejects(p2, /권한 거부/);
  assert.equal(f.open().snapshot().reminder.time, '08:14');
  assert.equal(daily.snapshot().reminder.delivery, 'system');
  f.setClock(new Date(2026, 10, 30, 9, 0));
  daily.tick();
  assert.equal(daily.snapshot().notices[0].kind, 'reminder');
  assert.equal(f.banners.length, 0);
  assert.deepEqual(
    requests.map(r => r.time),
    ['08:14', '08:15'],
  );
});

test('invalid settings and notice payloads are rejected; a damaged ledger stays intact', async t => {
  const f = fixture(t),
    daily = f.open();
  for (const time of ['08:60', '24:00', '8:30', '00:00Z']) {
    await assert.rejects(daily.configure({ enabled: true, time }), /시간/);
  }
  assert.throws(() => daily.publish({ id: 'x', kind: 'unknown' }), /종류/);
  assert.throws(
    () => daily.publish({ id: 'x', kind: 'lesson', target: 'https://example.com' }),
    /종류/,
  );
  const file = path.join(f.directory, 'daily-review.json');
  fs.writeFileSync(file, 'broken');
  const damaged = f.open();
  assert.throws(() => damaged.publish({ id: 'x', kind: 'transcript' }), /읽을/);
  assert.equal(fs.readFileSync(file, 'utf8'), 'broken');
});
