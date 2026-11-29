// Run in Electron against the regular app, using a new profile with no API key.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { once } = require('node:events');
const { app } = require('electron');
const acknowledgeToday = require('./acknowledge-today.cjs');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-streak-'));
app.setPath('userData', profile);
app.setPath('sessionData', profile);
app.setAppLogsPath(path.join(profile, 'logs'));
app.setPath('crashDumps', path.join(profile, 'crashes'));
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
delete process.env.OPENAI_API_KEY;

function seedHistory(singleDay = false) {
  localStorage.clear();
  const ago = days => {
    const day = new Date();
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() - days);
    return day.toISOString();
  };
  const pastDays = singleDay ? [1] : [12, 11, 10, 9, 2, 2, -1, -2, -3, -4, -5];
  const sessions = pastDays.map((days, index) => ({
    id: 'test-session-' + index,
    scenarioId: 'weekly-update',
    title: '주간 팀 미팅',
    date: ago(days),
    turns: 1,
  }));
  sessions.push({ id: 'bad-date', date: 'broken' });
  localStorage.setItem('cadence:studio:v1', JSON.stringify({ autoSpeak: false, sessions }));
  if (singleDay) return;
  localStorage.setItem(
    'cadence:workplace:v1',
    JSON.stringify({
      records: [
        {
          id: 'test-workplace',
          activityId: 'handover',
          date: ago(1),
          rows: [{ label: '답변', text: 'The team is ready.' }],
        },
      ],
    }),
  );
}

function readHome() {
  const card = document.querySelector('[data-streak-card]');
  const days = attribute =>
    Number(card?.querySelector('[data-streak-' + attribute + ']')?.textContent.match(/\d+/)?.[0]);
  return [days('current'), days('best'), days('next')];
}

async function practice(step) {
  const query = css => document.querySelector(css);
  const click = css => {
    const button = [...document.querySelectorAll(css)].find(
      b => b.checkVisibility() && !b.disabled,
    );
    if (!button) throw Error('Missing enabled button ' + css);
    button.click();
  };
  const wait = async (check, description) => {
    const deadline = performance.now() + 5000;
    while (!check()) {
      if (performance.now() > deadline) throw Error(description);
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  };
  const input = (selector, value) => {
    const field = query(selector);
    field.value = value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
    return field;
  };
  if (step === 'ordinary') {
    click('[data-experience-home]');
    input('[data-ew-field="experience"]', 'I reviewed the weekly proposal.');
    click('[data-ew-action="start"]');
    input('[data-ew-field="draft"]', 'I spoke with the client to clarify our plan.');
    if (query('#streak-celebration')?.checkVisibility()) throw Error('A draft earned a streak');
    click('[data-ew-action="local"]');
  } else {
    click('[data-start="weekly-update"]');
    await wait(() => query('.sp-mode')?.innerText.includes('가이드'), 'Expected no-key guide mode');
    if (step !== 'empty') {
      click('[data-act="type"]');
      input('#sp-typed', 'We finished the proposal today.').form.requestSubmit();
      await wait(
        () => query('.sp-msg-user')?.innerText.includes('proposal'),
        'Guide reply missing',
      );
    }
    if (step === 'retry-save') {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key !== 'cadence:studio:v1') return original.call(this, key, value);
        Storage.prototype.setItem = original;
        throw new DOMException('Synthetic disk quota error', 'QuotaExceededError');
      };
    }
    click('[data-act="end"]');
    if (step === 'retry-save') {
      if (query('#streak-celebration')?.checkVisibility())
        throw Error('Failed save earned a streak');
      if (!query('#toast').innerText.includes('저장')) throw Error('Missing save error');
      click('[data-act="home"]');
    }
  }
  if (['milestone', 'ordinary', 'retry-save'].includes(step))
    await wait(() => query('#streak-celebration')?.checkVisibility(), 'Milestone did not appear');
  const status = query('#streak-celebration');
  return {
    visible: Boolean(status?.checkVisibility()),
    message: status?.innerText || '',
    milestone: Boolean(status?.querySelector('[data-streak-milestone]')),
  };
}

async function verify(web) {
  const run = (fn, ...args) =>
    web.executeJavaScript(
      '(' + fn + ')(' + args.map(arg => JSON.stringify(arg)).join(',') + ')',
      true,
    );
  const reload = async () => {
    const loaded = once(web, 'did-finish-load');
    web.reload();
    await loaded;
  };
  await acknowledgeToday(web);
  assert.deepEqual(await run(readHome), [0, 0, 3], 'New profile');
  assert.equal((await run(practice, 'empty')).visible, false, 'Leaving without an answer');
  await run(seedHistory, true);
  await reload();
  assert.deepEqual(await run(readHome), [1, 1, 3], 'Yesterday keeps the streak active');
  const secondDay = await run(practice, 'ordinary');
  assert.match(secondDay.message, /2\s*일/, 'Praise a second day between milestones');
  assert.equal(secondDay.milestone, false);
  await run(seedHistory);
  await reload();
  assert.deepEqual(await run(readHome), [2, 4, 3], 'Last two days in two old record formats');
  const praise = await run(practice, 'retry-save');
  assert.match(praise.message, /3\s*일/, 'Praise must name the achievement');
  assert.ok(praise.milestone, 'Three days should unlock the first milestone');
  await reload();
  assert.deepEqual(await run(readHome), [3, 4, 7], 'Milestone, personal best and next goal');
  assert.equal(
    await run(() => document.querySelector('#streak-celebration').checkVisibility()),
    false,
    'Reloading should not replay the achievement',
  );
  assert.equal((await run(practice, 'repeat')).visible, false, 'Two sessions on the same day');
  await reload();
  assert.deepEqual(await run(readHome), [3, 4, 7], 'A second session preserves the streak');
  web.debugger.attach();
  try {
    for (const width of [1440, 390]) {
      await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
        width,
        height: 844,
        deviceScaleFactor: 1,
        mobile: false,
      });
      const fits = await run(async () => {
        const card = document.querySelector('[data-streak-card]');
        card.scrollIntoView({ block: 'center', behavior: 'instant' });
        await new Promise(requestAnimationFrame);
        const box = card.getBoundingClientRect();
        return (
          box.left >= 0 && box.right <= innerWidth + 1 && card.scrollWidth <= card.clientWidth + 1
        );
      });
      assert.ok(fits, 'Streak card should fit the viewport at ' + width);
    }
  } finally {
    web.debugger.detach();
  }

  // Resume an already-open home after a missed local calendar day.
  await run(() => {
    const nativeDate = Date;
    const later = new Date();
    later.setDate(later.getDate() + 2);
    window.Date = class extends nativeDate {
      constructor(...args) {
        super(...(args.length ? args : [later.getTime()]));
      }
      static now() {
        return later.getTime();
      }
    };
    window.dispatchEvent(new Event('focus'));
  });
  assert.deepEqual(await run(readHome), [0, 4, 3], 'Returning after a missed day keeps the best');
}

const timeout = setTimeout(() => finish(Error('Streak UI check timed out')), 45000);
function finish(error) {
  clearTimeout(timeout);
  if (error) console.error(error);
  else
    console.log('Passed no-key streak milestone, daily deduplication, reload and responsive home.');
  app.exit(error ? 1 : 0);
}
process.on('exit', () => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }));
app.once('browser-window-created', (_, win) => {
  win.webContents.once('did-finish-load', () =>
    verify(win.webContents).then(() => finish(), finish),
  );
});
require('../electron/main.cjs');
