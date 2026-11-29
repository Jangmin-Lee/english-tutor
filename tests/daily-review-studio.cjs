// Real renderer, preload, main IPC and stores. Only the clock, OS delivery and OpenAI are fixtures.
const assert = require('node:assert/strict');
const { primary, section } = require('./grouped-navigation.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { app, powerMonitor } = require('electron');
const acknowledgeToday = require('./acknowledge-today.cjs');

const source = path.resolve(process.env.CADENCE_TEST_APP_SOURCE || path.join(__dirname, '..'));
const main = name => path.join(source, 'electron', name + '.cjs');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-daily-check-'));
for (const location of ['userData', 'sessionData']) app.setPath(location, profile);
app.setAppLogsPath(path.join(profile, 'logs'));
app.setPath('crashDumps', path.join(profile, 'crashes'));
if (process.platform === 'darwin') app.setActivationPolicy('prohibited');
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
delete process.env.OPENAI_API_KEY;

let now = new Date(2026, 5, 17, 9, 0);
const store = require(main('daily-review'));
const create = store.createDailyReview;
store.createDailyReview = options => create({ ...options, now: () => now });
const schedules = [],
  banners = [];
let denied = true,
  openFromSystem;
require(main('notice-delivery')).createNoticeDelivery = ({ onOpen }) => {
  openFromSystem = onOpen;
  return {
    prefix: 'fixture.',
    showNotice: item => banners.push(item),
    systemSchedule: async setting => {
      if (setting.enabled && denied) throw new Error('기기 알림 권한이 꺼져 있어요.');
      schedules.push(setting);
    },
  };
};

const names = ['일정 확인', '팀에 일정 제시', '고객과 일정 합의'];
let revisionCalls = 0,
  generated = 0,
  releaseFeedback,
  releaseRevision,
  apiFailure;
function response(value) {
  return Response.json({
    status: 'completed',
    usage: { input_tokens: 100, output_tokens: 150 },
    output: [{ content: [{ type: 'output_text', text: JSON.stringify(value) }] }],
  });
}
globalThis.fetch = async (url, options) => {
  try {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    assert.equal(options.headers.Authorization, 'Bearer sk-daily-fixture');
    const body = JSON.parse(options.body),
      input = JSON.parse(body.input);
    if (body.text.format.name === 'experience_feedback') {
      const excerpt = input.answer.split(' ').slice(0, 3).join(' ');
      return await new Promise(resolve => {
        releaseFeedback = () =>
          resolve(
            response({
              language: { excerpt, advice: '행동의 주체를 잘 밝혔어요.' },
              reasoning: { excerpt, advice: '결정의 근거를 다음 문장에 연결해 보세요.' },
            }),
          );
      });
    }
    if (body.text.format.name === 'adaptive_lesson_revision') {
      revisionCalls++;
      assert.match(input.issues.map(issue => issue.improvement).join(' '), /질문/);
      return await new Promise(resolve => {
        releaseRevision = () =>
          resolve(
            response({ ...input.lesson, followups: ['How would you confirm the new date?'] }),
          );
      });
    }
    assert.equal(body.text.format.name, 'adaptive_lesson');
    const ob = input.observations[0];
    const opening = 'When should we meet again?';
    return response({
      outcome: 'extend',
      changes: [],
      lesson: {
        evidenceId: ob.id,
        quote: ob.transcript,
        title: names[generated++],
        english: 'Confirm a meeting',
        reason: '일정에 대한 답변을 연습했어요.',
        focus: '상대에게 날짜 확인하기',
        description: '다음 주 팀 회의를 준비해요.',
        goal: '상대가 가능한 날짜를 물어봐요.',
        role: 'A colleague',
        opening,
        category: '회의',
        level: '중급',
        phrases: [
          {
            text: 'Would Tuesday work?',
            meaning: '화요일은 어때요?',
            example: 'Would Tuesday work for the team meeting?',
            translation: '팀 회의를 화요일에 잡아도 될까요?',
            cue: 'Tuesday에 강세를 주세요.',
          },
        ],
        followups: [opening],
      },
    });
  } catch (error) {
    apiFailure = error;
    throw error;
  }
};

async function exercise(web) {
  const run = (fn, ...args) =>
    web.executeJavaScript(
      '(' + fn.toString() + ')(' + args.map(arg => JSON.stringify(arg)).join(',') + ')',
      true,
    );
  async function until(check, description) {
    const limit = Date.now() + 7000;
    do {
      if (apiFailure) throw apiFailure;
      const result = await check();
      if (result) return result;
      await delay(30);
    } while (Date.now() < limit);
    throw new Error(
      description +
        ' — ' +
        (await run(() =>
          (
            document.querySelector('dialog[open]') || document.querySelector('main')
          ).innerText.slice(0, 900),
        )),
    );
  }
  const click = css =>
    until(
      () =>
        run(selector => {
          const el = [...document.querySelectorAll(selector)].find(
            item => item.checkVisibility() && !item.disabled,
          );
          if (el) el.click();
          return !!el;
        }, css),
      'Missing control ' + css,
    );
  const fill = (css, value) =>
    run(
      (selector, value) => {
        const el = document.querySelector(selector);
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      },
      css,
      value,
    );
  const visible = css =>
    run(selector => !!document.querySelector(selector)?.checkVisibility(), css);
  const open = () => click('[data-action="daily-review"]');
  const close = () => click('[data-daily-close]');
  const daily = () => run(() => window.cadence.getDailyReview());
  const lessons = () => run(async () => (await window.cadence.getAdaptive()).lessons);
  const read = (css, value) =>
    until(
      () =>
        run(
          (selector, word) => document.querySelector(selector)?.innerText.includes(word),
          css,
          value,
        ),
      'Expected ' + value,
    );
  const reload = async () => {
    const loaded = new Promise(resolve => web.once('did-finish-load', resolve));
    web.reload();
    await loaded;
  };

  await until(() => visible('[data-daily-ack]'), 'New day should prompt');
  assert.equal(await run(() => document.querySelector('dialog').matches(':modal')), true);
  assert.equal(
    await run(() =>
      document.querySelector('dialog').dispatchEvent(new Event('cancel', { cancelable: true })),
    ),
    false,
  );
  assert.equal((await daily()).acknowledged, false);
  await click('[data-reminder-form] [name=enabled]');
  await fill('[data-reminder-form] [name=time]', '09:02');
  await click('[data-reminder-form] [type=submit]');
  await read('.daily-review__status', '권한');
  assert.equal((await daily()).reminder.enabled, false);
  denied = false;
  await click('[data-reminder-form] [type=submit]');
  await read('.daily-review__status', '09:02');
  assert.deepEqual(schedules.at(-1), { enabled: true, time: '09:02' });
  await acknowledgeToday(web);
  await reload();
  assert.equal((await daily()).acknowledged, true);
  now = new Date(2026, 5, 17, 9, 2);
  powerMonitor.emit('resume');
  powerMonitor.emit('resume');
  await until(
    async () => (await daily()).notices.filter(n => n.kind === 'reminder').length === 1,
    'One daily reminder',
  );
  assert.equal(await visible('[data-daily-ack]'), false);

  process.env.OPENAI_API_KEY = 'sk-daily-fixture';
  await click(primary('interview'));
  await click(section('experience'));
  await fill('[data-ew-field=experience]', 'A team tried a new handover process.');
  await click('[data-ew-action=start]');
  await fill('[data-ew-field=draft]', 'I asked the team for feedback before the trial.');
  await click('[data-ew-action=ai]');
  await until(() => !!releaseFeedback, 'Experience feedback request');
  await click('[data-nav=home]');
  assert.equal(
    (await daily()).notices.some(n => n.kind === 'feedback'),
    false,
  );
  releaseFeedback();
  const feedback = await until(
    async () => (await daily()).notices.find(n => n.kind === 'feedback'),
    'Paid feedback arrives after navigation',
  );
  assert.equal(feedback.target, 'experience');
  assert.ok(await visible('[data-action=daily-review]'));
  openFromSystem();
  await click('[data-open-notice="' + feedback.id + '"]');
  await read('[data-result-detail]', '결정의 근거');
  await until(
    () => run(() => document.activeElement?.matches('[data-result-detail]')),
    'Move focus to the opened result',
  );
  await close();

  // Generate three distinct reviewable items through the real paid-job and ledger boundary.
  const ids = await run(async () => {
    await window.cadence.configureAdaptive({ enabled: true, monthlyBudgetUsd: 1 });
    const ids = [];
    for (let n = 0; n < 3; n++) {
      await window.cadence.observeLearning({
        id: 'turn-' + n,
        scenarioId: 'weekly-update',
        transcript: 'I can meet the team next week.',
      });
      const state = await window.cadence.runAdaptive();
      ids.push(state.lessons[0].id);
    }
    return ids;
  });
  assert.equal(new Set(ids).size, 3);
  const lessonAction = (i, act) =>
    '[data-lesson-id="' + ids[i] + '"][data-lesson-action="' + act + '"]';
  await click(primary('learning'));
  await until(() => visible('main [data-action=daily-review]'), 'Pending review link in learning');
  assert.ok(!(await visible('[data-start="' + ids[0] + '"]')));
  await open();
  await read('.daily-review__reason', '후속 질문');
  await read('.daily-review__improvement', '설명');
  web.debugger.attach();
  try {
    await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await until(() => run(() => innerWidth === 390), 'Narrow viewport');
    const layout = await run(() => {
      const scroll = document.querySelector('.daily-review__scroll');
      const close = document.querySelector('[data-daily-close]').getBoundingClientRect();
      return {
        fits:
          document.documentElement.scrollWidth <= innerWidth + 1 &&
          scroll.scrollWidth <= scroll.clientWidth + 1,
        scrolls: scroll.scrollHeight > scroll.clientHeight,
        canClose: close.height > 35 && close.bottom <= innerHeight,
      };
    });
    assert.deepEqual(layout, { fits: true, scrolls: true, canClose: true });
    const scrollAfterRefresh = await run(async () => {
      const original = document.querySelector('.daily-review__scroll');
      original.scrollTop = 180;
      window.dispatchEvent(new Event('focus'));
      const deadline = performance.now() + 2000;
      while (original.isConnected && performance.now() < deadline)
        await new Promise(resolve => setTimeout(resolve, 20));
      return {
        refreshed: !original.isConnected,
        top: document.querySelector('.daily-review__scroll').scrollTop,
      };
    });
    assert.deepEqual(scrollAfterRefresh, { refreshed: true, top: 180 });
    await run(() => {
      document.querySelector('.daily-review__scroll').scrollTop = 0;
    });
    const capture = process.env.CADENCE_DAILY_CAPTURE;
    if (capture) {
      fs.mkdirSync(capture, { recursive: true });
      const { data } = await web.debugger.sendCommand('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(capture, 'quality-390.png'), Buffer.from(data, 'base64'));
    }
  } finally {
    await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
    web.debugger.detach();
  }
  await click(lessonAction(0, 'delete'));
  await click(lessonAction(0, 'cancel-delete'));
  assert.equal((await lessons()).length, 3);
  await click(lessonAction(0, 'keep'));
  await read('.daily-review__status', '유지');
  await click(lessonAction(1, 'delete'));
  await click(lessonAction(1, 'confirm-delete'));
  await read('.daily-review__status', '삭제');
  await click(lessonAction(2, 'improve'));
  await until(() => !!releaseRevision, 'Revision request started');
  await close();
  await click('[data-nav=home]');
  await open();
  await until(() => visible('[data-daily-close]'), 'Daily review reopens during production');
  releaseRevision();
  await read('.daily-review__status', '다시 확인');
  assert.equal(revisionCalls, 1);
  assert.equal((await lessons()).find(item => item.id === ids[2]).revision, 2);
  assert.equal((await daily()).notices.filter(n => n.kind === 'lesson').length, 4);
  const improved = (await daily()).notices.find(n => n.id.endsWith(':2') && n.kind === 'lesson');
  await click('[data-open-notice="' + improved.id + '"]');
  await read('[data-result-detail]', names[2]);
  await click('[data-daily-visit]');
  await read('main', names[2]);
  await reload();
  await open();
  await click('[data-open-notice="' + feedback.id + '"]');
  await read('[data-result-detail]', '결정의 근거');
  assert.ok((await daily()).notices.find(n => n.id === feedback.id).read);
  await close();
  await click(primary('interview'));
  await click(section('experience'));
  now = new Date(2026, 5, 18, 9, 3);
  powerMonitor.emit('resume');
  await until(async () => (await daily()).date === '2026-06-18', 'Main clock rolled over');
  assert.equal(await visible('[data-daily-ack]'), false, 'Do not interrupt an active exercise');
  await click('[data-nav=home]');
  await until(() => visible('[data-daily-ack]'), 'Next local date requires a new acknowledgement');
  assert.equal((await daily()).acknowledged, false);
  await acknowledgeToday(web);
  assert.equal(banners.filter(n => n.kind === 'lesson').length, 4);
  const stored = fs.readFileSync(path.join(profile, 'daily-review.json'), 'utf8');
  assert.ok(!stored.includes('I asked the team') && !stored.includes('결정의 근거'));
  console.log(
    'Passed daily acknowledgement, calendar rollover, denied/retried schedule, background feedback and detail after reload, reviewed lessons, explicit deletion, revision and course entry.',
  );
}

const timeout = setTimeout(() => finish(new Error('Daily review smoke timed out')), 95000);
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
require(main('main'));
