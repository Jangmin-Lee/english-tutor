// Exercise the real app and IPC with a private test profile, synthetic time, and synthetic API responses.
const assert = require('node:assert/strict');
const { checkCurrent } = require('./grouped-navigation.cjs');
const acknowledgeToday = require('./acknowledge-today.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { app } = require('electron');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-experience-'));
app.setPath('userData', profile);
app.setPath('sessionData', profile);
app.setAppLogsPath(path.join(profile, 'logs'));
app.setPath('crashDumps', path.join(profile, 'crashes'));
if (process.platform === 'darwin') app.setActivationPolicy('prohibited');
for (const flag of [
  'disable-background-networking',
  'disable-renderer-backgrounding',
  'use-mock-keychain',
])
  app.commandLine.appendSwitch(flag);
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
delete process.env.OPENAI_API_KEY;

const example = 'A support team piloted a new handover process.';
const first = {
  mba: 'I asked the team to choose the pilot together because the handover affected everyone.',
  pm: 'I prioritized lost handovers over report formatting and measured missed tasks.',
  fde: 'I asked the customer how a shift ends. I tested the workflow with a small team.',
};
const second = {
  mba: 'I would hear the objection in private before inviting the group to revisit the pilot.',
  pm: 'I would revisit the priority and track how many handovers the alternative saves.',
  fde: 'I would test with synthetic handovers and ask the customer to review one example.',
};
const calls = [];
let failNext = false;
let mockError;
globalThis.fetch = async (url, options) => {
  try {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization, 'Bearer sk-experience-synthetic');
    const body = JSON.parse(options.body);
    assert.equal(body.text.format.name, 'experience_feedback');
    const input = JSON.parse(body.input);
    calls.push(input);
    assert.deepEqual(Object.keys(input).sort(), [
      'answer',
      'experience',
      'prompt',
      'round',
      'track',
    ]);
    assert.equal(input.track, 'mba');
    assert.equal(input.experience, example);
    assert.equal(input.answer, input.round === 'first' ? first.mba : second.mba);
    if (failNext) {
      failNext = false;
      return new Response(null, { status: 503 });
    }
    const excerpt = input.answer.split(' ').slice(0, 3).join(' ');
    const feedback = {
      language: { excerpt, advice: '누가 행동하는지 알 수 있는 동사를 유지하세요.' },
      reasoning: { excerpt, advice: '결정을 내린 이유를 한 가지 예와 연결해 보세요.' },
    };
    return Response.json({
      status: 'completed',
      output: [{ content: [{ type: 'output_text', text: JSON.stringify(feedback) }] }],
    });
  } catch (error) {
    mockError = error;
    throw error;
  }
};

const action = name => `[data-ew-action="${name}"]`;
const track = name => `[data-ew-track="${name}"]`;
const field = name => `[data-ew-field="${name}"]`;
const enter = '#page-content [data-nav="experience"]';

async function exercise(web) {
  await acknowledgeToday(web);
  const run = (fn, ...args) =>
    web.executeJavaScript(
      '(' + fn.toString() + ')(' + args.map(arg => JSON.stringify(arg)).join(',') + ')',
      true,
    );
  async function wait(fn, ...args) {
    const end = Date.now() + 6500;
    do {
      if (mockError) throw mockError;
      const result = await run(fn, ...args);
      if (result) return result;
      await delay(40);
    } while (Date.now() < end);
    throw new Error(
      `Missing ${fn.name} ${args.join(' ')} — ` +
        (await run(() => document.querySelector('main')?.innerText.slice(-800))),
    );
  }
  const click = css =>
    wait(function clickEnabled(selector) {
      const el = [...document.querySelectorAll(selector)].find(
        item => item.checkVisibility() && !item.disabled,
      );
      if (el) el.click();
      return Boolean(el);
    }, css);
  const input = (css, text) =>
    wait(
      function fill(selector, value) {
        const el = document.querySelector(selector);
        if (!el?.checkVisibility()) return false;
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        return true;
      },
      css,
      text,
    );
  const shown = text =>
    wait(function hasText(value) {
      return document.querySelector('main').innerText.includes(value);
    }, text);
  const draft = value =>
    wait(
      function answerEquals(selector, text) {
        return document.querySelector(selector)?.value === text;
      },
      field('draft'),
      value,
    );
  const available = css =>
    run(
      selector =>
        [...document.querySelectorAll(selector)].some(el => el.checkVisibility() && !el.disabled),
      css,
    );
  const clock = day =>
    run(function changeTestClock(localDay) {
      if (!window.experienceRealDate) {
        window.experienceRealDate = Date;
        window.Date = class extends window.experienceRealDate {
          constructor(...args) {
            super(...(args.length ? args : [window.experienceTestTime]));
          }
          static now() {
            return window.experienceTestTime;
          }
        };
      }
      // June 17 at 23:58 and June 18 at 00:02 local time, four minutes apart.
      window.experienceTestTime = new window.experienceRealDate(
        2026,
        5,
        localDay,
        localDay === 17 ? 23 : 0,
        localDay === 17 ? 58 : 2,
      ).getTime();
      window.dispatchEvent(new Event('focus'));
    }, day);
  async function reopen(day) {
    const loaded = new Promise(resolve => web.once('did-finish-load', resolve));
    web.reload();
    await loaded;
    await clock(day);
    await click(enter);
  }
  async function inspectLayout(name, width) {
    const directory = process.env.CADENCE_EXPERIENCE_CAPTURE;
    web.debugger.attach();
    try {
      await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await wait(function viewportMatches(expected) {
        return innerWidth === expected;
      }, width);
      assert.ok(
        await run(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `${name} overflows at ${width}px`,
      );
      if (directory) {
        fs.mkdirSync(directory, { recursive: true });
        await run(() => {
          window.scrollTo(0, 0);
          return new Promise(resolve =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
        });
        const shot = await web.debugger.sendCommand('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(
          path.join(directory, `${name}-${width}.png`),
          Buffer.from(shot.data, 'base64'),
        );
      }
    } finally {
      await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
      web.debugger.detach();
    }
  }
  const changeKey = async enabled => {
    if (enabled) process.env.OPENAI_API_KEY = 'sk-experience-synthetic';
    else delete process.env.OPENAI_API_KEY;
    await run(() => window.dispatchEvent(new Event('cadence:settings-changed')));
  };

  await clock(17);
  await click(enter);
  await checkCurrent(web, 'interview', 'experience');
  if (await available(action('start'))) {
    await click(action('start'));
    await shown('입력');
    assert.equal(await available(field('experience')), true);
  }
  await input(field('experience'), example);
  await click(action('start'));
  await shown('personally decide');
  await input(field('draft'), first.mba);
  await inspectLayout('draft', 1440);
  assert.equal(await available(action('ai')), false);
  await click(track('pm'));
  await shown('customer problem');
  await draft('');
  await input(field('draft'), first.pm);
  await click(track('fde'));
  await shown('clarify with the customer');
  await draft('');
  await input(field('draft'), first.fde);
  await click(action('local'));
  await shown(first.fde);
  assert.equal(await available(action('transfer')), false);
  await click(track('pm'));
  await draft(first.pm);
  await click('[data-nav="home"]');
  await click(enter);
  await draft(first.pm);
  await click(track('mba'));
  await draft(first.mba);
  assert.equal(calls.length, 0);

  await changeKey(true);
  failNext = true;
  await click(action('ai'));
  await shown('다시 시도');
  await draft(first.mba);
  await click(action('retry'));
  await shown('누가 행동하는지');
  assert.equal(calls.length, 2);
  assert.deepEqual(calls[0], calls[1]);
  assert.equal(calls[1].round, 'first');
  assert.ok(calls[1].prompt.includes('personally decide'));
  assert.equal(await available(action('transfer')), false);
  await reopen(17);
  await shown(first.mba);
  assert.equal(await available(action('transfer')), false);
  await clock(18);
  await click(action('transfer'));
  await shown('teammate');
  await draft('');
  assert.equal(
    await run(text => document.querySelector('main').textContent.includes(text), first.mba),
    false,
  );
  await inspectLayout('transfer', 750);
  await input(field('draft'), second.mba);
  await click(action('ai'));
  await shown(second.mba);
  await shown(first.mba);
  assert.equal(calls.length, 3);
  assert.equal(calls[2].round, 'transfer');
  assert.ok(calls[2].prompt.includes('teammate'));
  assert.notEqual(calls[2].prompt, calls[1].prompt);
  await reopen(18);
  await shown('data available');
  await draft('');
  await click(track('mba'));
  await shown(first.mba);
  await shown(second.mba);

  await changeKey(false);
  await click(track('fde'));
  await shown('data available');
  await input(field('draft'), second.fde);
  await reopen(18);
  await draft(second.fde);
  assert.equal(await available(action('ai')), false);
  await click(action('local'));
  await shown(first.fde);
  await shown(second.fde);
  await inspectLayout('complete', 1440);
  await click(track('pm'));
  await draft(first.pm);
  // This track first receives feedback one day later than the other tracks.
  await click(action('local'));
  await shown(first.pm);
  assert.equal(await available(action('transfer')), false);
  await reopen(18);
  await shown(first.pm);
  assert.equal(await available(action('transfer')), false);
  await clock(19);
  await click(action('transfer'));
  await shown('new evidence');
  await draft('');
  await input(field('draft'), second.pm);
  await click(action('local'));
  await shown(first.pm);
  await shown(second.pm);
  assert.equal(calls.length, 3);
  console.log(
    'Passed: home entry, three independent tracks, AI and local feedback, retry, next calendar date, changed condition, blind retry, saved comparison and reload.',
  );
}

const timeout = setTimeout(() => finish(new Error('Experience smoke timed out')), 75_000);
function finish(error) {
  clearTimeout(timeout);
  if (error) console.error(error);
  app.exit(error ? 1 : 0);
}
process.on('exit', () => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }));
app.once('browser-window-created', (_, win) => {
  win.webContents.once('did-finish-load', () =>
    exercise(win.webContents).then(() => finish(), finish),
  );
});
require(
  path.join(
    path.resolve(process.env.CADENCE_TEST_APP_SOURCE || path.join(__dirname, '..')),
    'electron/main.cjs',
  ),
);
