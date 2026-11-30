// Run with Electron. CADENCE_TEST_ASAR selects a packaged app.asar.
// CADENCE_BEGINNER_SHOTS optionally captures the first lesson and the hidden-answer review.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { app } = require('electron');
const acknowledgeToday = require('./acknowledge-today.cjs');

const phaseIndex = process.argv.indexOf('--beginner-phase');
const source = path.resolve(process.env.CADENCE_TEST_ASAR || path.join(__dirname, '..'));
const entry = path.join(source, 'electron', 'main.cjs');

function exerciseHome(phase) {
  const find = selector =>
    [...document.querySelectorAll(selector)].find(el => el.checkVisibility());
  const action = name => '[data-beginner-action="' + name + '"]';
  const stage = () => find('[data-beginner-stage]')?.dataset.beginnerStage;
  const card = () => find('[data-beginner-stage]').innerText.replace(/\s+/g, ' ');
  const records = () =>
    (JSON.parse(localStorage.getItem('cadence:studio:v1') || '{}').sessions || []).filter(
      record => record.beginnerLesson === 'cafe-order-v1',
    );
  const expect = (value, message) => {
    if (!value) throw Error(message);
  };
  const wait = async (condition, description) => {
    const limit = performance.now() + 8000;
    while (!condition()) {
      if (performance.now() > limit) throw Error(description + ' — ' + (stage() || 'no card'));
      await new Promise(resolve => setTimeout(resolve, 40));
    }
  };
  const click = async selector => {
    await wait(() => find(selector) && !find(selector).disabled, 'Missing enabled ' + selector);
    find(selector).click();
  };
  const type = async text => {
    if (!find('[data-beginner-answer]')) await click(action('type'));
    const field = find('[data-beginner-answer]');
    expect(field, 'The text alternative must be visible');
    field.value = text;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const nav = key => ':is(.cd-rail-nav,.cd-tabs) [data-nav="' + key + '"]';
  const mic = '[data-beginner-mic] [data-rp-mic]';
  return (async () => {
    const expectedStage = {
      first: 'first',
      waiting: 'waiting',
      recall: 'recall',
      overdue: 'overdue',
      reopened: 'complete',
      legacy: 'first',
    }[phase];
    await wait(() => stage() === expectedStage, 'Expected ' + expectedStage);

    if (phase === 'legacy') {
      expect(
        find('#page-content h1')?.innerText.includes('인수인계'),
        'Keep the existing workplace draft first',
      );
      expect(!find(action('finish')), 'Returning workplace learner gets an optional introduction');
      await click(action('expand'));
      expect(/Could I get/i.test(card()), 'Returning learner can still open the beginner practice');
      await click('[data-workplace-home] [data-journey-id=handover]');
      expect(
        find('#page-content')?.innerText.includes('메모'),
        'Saved workplace draft is still accessible',
      );
    } else if (phase === 'first') {
      expect(
        /Could I get a small iced latte, please\?/i.test(card()),
        'First home must show the English model',
      );
      expect(find('[data-beginner-stage] h1'), 'Beginner practice must be the primary home action');
      expect(find(action('finish')).disabled, 'An empty practice must not finish');
      const spoken = [];
      speechSynthesis.speak = utterance => spoken.push(utterance.text);
      await click(action('listen'));
      await wait(
        () => spoken.includes('Could I get a small iced latte, please?'),
        'Did not play the original model',
      );
      const savedMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      navigator.mediaDevices.getUserMedia = () =>
        Promise.reject(new DOMException('Denied', 'NotAllowedError'));
      await click(mic);
      await wait(
        () =>
          /권한|시스템 설정|꺼져/.test(find('[data-beginner-mic] small').innerText) &&
          !find(mic).innerText.includes('취소'),
        'Missing denied-microphone guidance',
      );
      navigator.mediaDevices.getUserMedia = savedMedia;
      await type('Could I get a small iced latte, please?');
      await click(action('finish'));
      expect(
        stage() === 'first' && records().length === 0,
        'The unchanged model earned completion',
      );
      expect(find('[data-beginner-status]').innerText.trim(), 'An unchanged word needs feedback');
      await click(nav('explore'));
      await click(nav('home'));
      expect(
        stage() === 'first' && records().length === 0,
        'Leaving partial practice earned completion',
      );

      await type('Could I get a small iced tea, please?');
      const setItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key === 'cadence:studio:v1') {
          Storage.prototype.setItem = setItem;
          throw new DOMException('Full', 'QuotaExceededError');
        }
        return setItem.call(this, key, value);
      };
      await click(action('finish'));
      expect(stage() === 'first' && records().length === 0, 'Unstored answer was marked complete');
      expect(find('[data-beginner-answer]').value.includes('tea'), 'Lost the retryable answer');
      await click(action('finish'));
      await wait(
        () => stage() === 'waiting',
        'First successful answer should unlock waiting state',
      );
      expect(
        records().length === 1 && records()[0].beginnerStep === 'first',
        'First answer saved once',
      );
    } else if (phase === 'recall') {
      expect(
        !/Could I get/i.test(card()),
        'Review exposed its English phrase before an attempt/hint',
      );
      await click(action('hint'));
      expect(/Could I get/i.test(card()), 'Hint should show the original phrase');
      await click(action('hint'));
      await click(nav('explore'));
      await click(nav('home'));
      expect(
        stage() === 'recall' && !/Could I get/i.test(card()),
        'Reopening must offer an unaided attempt',
      );
      const getMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
      let captured;
      navigator.mediaDevices.getUserMedia = async constraints => {
        captured = await getMedia(constraints);
        return captured;
      };
      await click(mic);
      await wait(
        () => captured?.active && find(mic)?.innerText.includes('마치기'),
        'Synthetic microphone did not record',
      );
      expect(find(action('finish')).disabled, 'Still recording should not count');
      await new Promise(resolve => setTimeout(resolve, 600));
      await click(mic);
      await wait(
        () => find('[data-beginner-mic] audio')?.src.startsWith('blob:') && !captured.active,
        'Recording should become playable and release the device',
      );
      const audio = find('[data-beginner-mic] audio');
      const recordingUrl = audio.src;
      for (const selector of ['[data-action=save-daily]', '[data-bookmark]']) {
        await click(selector);
        expect(
          find('[data-beginner-mic] audio') === audio && audio.src === recordingUrl,
          'Home bookmark control lost the local take',
        );
        expect(!find(action('finish')).disabled, 'A completed recording must remain submittable');
      }
      await click(action('finish'));
      await wait(() => stage() === 'complete', 'Recorded reuse should complete the review');
      expect(records().length === 2 && records()[0].beginnerStep === 'recall', 'Review saved once');
      expect(
        !JSON.stringify(records()).includes('blob:'),
        'Temporary recording persisted into history',
      );
    } else if (phase === 'overdue') {
      expect(
        !/어제|Could I get/i.test(card()),
        'Late review should hide the phrase and use an accurate day label',
      );
      await type('Could I get a small iced coffee, please?');
      await click(action('finish'));
      await wait(() => stage() === 'complete', 'A late review must still be completable');
      expect(records().length === 2, 'Late review must add one completion');
    } else {
      const count = phase === 'waiting' ? 1 : 2;
      expect(records().length === count, 'Restart duplicated or lost a practice record');
      expect(!find(action('finish')), 'Already-finished work should not submit twice');
      await click(nav('workplace'));
      await wait(
        () => find('#page-content')?.innerText.includes('인수인계'),
        'Existing work should be reachable',
      );
      await click(nav('home'));
      expect(
        stage() === expectedStage && records().length === count,
        'Returning from another tab changed progression',
      );
    }
  })();
}

// Substitute the app process and renderer clocks without changing OS settings. Noon on
// December 31 makes crossing the local date, month and year deterministic in any timezone.
function setCalendar(offset) {
  const Original = Date;
  const delta = new Original(2026, 11, 31 + offset, 12).getTime() - Original.now();
  globalThis.Date = class extends Original {
    constructor(...args) {
      super(...(args.length ? args : [Original.now() + delta]));
    }
    static now() {
      return Original.now() + delta;
    }
  };
}

async function capture(web, phase) {
  for (const width of [390, 1440]) {
    await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const fits = await web.executeJavaScript(`(async () => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const card = document.querySelector('[data-beginner-stage]');
      if (!card) throw Error('The beginner lesson is missing from the home page');
      const r = card.getBoundingClientRect();
      return r.left >= -1 && r.right <= innerWidth + 1 && card.scrollWidth <= card.clientWidth + 1;
    })()`);
    assert.ok(fits, phase + ' card should fit ' + width);
    const directory = process.env.CADENCE_BEGINNER_SHOTS;
    if (directory) {
      fs.mkdirSync(directory, { recursive: true });
      fs.writeFileSync(
        path.join(directory, phase + '-' + width + '.png'),
        (await web.capturePage()).toPNG(),
      );
    }
  }
  await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
}

function isolateProfile(profile) {
  for (const key of ['userData', 'sessionData']) app.setPath(key, profile);
  app.setAppLogsPath(path.join(profile, 'logs'));
  app.setPath('crashDumps', path.join(profile, 'crashes'));
}

async function runPhase(phase, profile) {
  const offset = { legacy: 0, first: 0, waiting: 0, recall: 1, reopened: 1, overdue: 4 }[phase];
  setCalendar(offset);
  isolateProfile(profile);
  for (const flag of [
    'use-mock-keychain',
    'mute-audio',
    'disable-background-networking',
    'use-fake-ui-for-media-stream',
    'use-fake-device-for-media-stream',
  ])
    app.commandLine.appendSwitch(flag);
  app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
  delete process.env.OPENAI_API_KEY;
  let requests = 0;
  globalThis.fetch = async () => {
    requests++;
    throw Error('Unexpected external request');
  };
  const ready = once(app, 'browser-window-created');
  require(entry);
  const [, win] = await ready;
  const web = win.webContents;
  web.session.webRequest.onBeforeRequest(
    { urls: ['http://*/*', 'https://*/*'] },
    (_details, callback) => {
      requests++;
      callback({ cancel: true });
    },
  );
  web.setBackgroundThrottling(false);
  await once(web, 'did-finish-load');
  web.debugger.attach();
  try {
    await web.debugger.sendCommand('Page.enable');
    await web.debugger.sendCommand('Page.addScriptToEvaluateOnNewDocument', {
      source: '(' + setCalendar + ')(' + offset + ')',
    });
    if (phase === 'legacy') {
      // Old versions had no beginner records; keep an unfinished workplace activity discoverable.
      await web.executeJavaScript(`localStorage.setItem('cadence:workplace:v1', JSON.stringify({
        drafts: { handover: { step: 'sort', sort: {accounts: 'done'} } }, records: []
      }))`);
    }
    const reloaded = once(web, 'did-finish-load');
    web.reload();
    await reloaded;
    await acknowledgeToday(web);
    if (phase === 'first' || phase === 'recall') await capture(web, phase);
    await web.executeJavaScript('(' + exerciseHome + ')(' + JSON.stringify(phase) + ')', true);
    await web.session.flushStorageData();
    assert.equal(requests, 0, 'Offline practice made a network request');
    console.log('Beginner home verified:', phase);
  } finally {
    web.debugger.detach();
  }
}

async function orchestrate() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-beginner-'));
  const supervisor = path.join(root, 'supervisor');
  fs.mkdirSync(supervisor);
  isolateProfile(supervisor);
  const learner = path.join(root, 'learner');
  const late = path.join(root, 'late');
  async function launch(phase, profile) {
    const child = spawn(process.execPath, [__filename, '--beginner-phase', phase, profile], {
      stdio: 'inherit',
      timeout: 50000,
    });
    const [code, signal] = await once(child, 'exit');
    assert.equal(code, 0, phase + ' failed' + (signal ? ' (' + signal + ')' : ''));
  }
  try {
    await app.whenReady();
    fs.mkdirSync(learner);
    await launch('first', learner);
    await launch('waiting', learner);
    // Independent return paths reuse the same learner-created first-day answer.
    fs.cpSync(learner, late, { recursive: true });
    await launch('recall', learner);
    await launch('reopened', learner);
    await launch('overdue', late);
    const legacy = path.join(root, 'legacy');
    fs.mkdirSync(legacy);
    await launch('legacy', legacy);
  } finally {
    fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
  }
}

const task = phaseIndex < 0 ? orchestrate() : runPhase(...process.argv.slice(phaseIndex + 1));
task.then(
  () => app.quit(),
  error => {
    console.error(error);
    app.exit(1);
  },
);
