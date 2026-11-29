// Run with Electron. CADENCE_TEST_ASAR may point at the packaged app.asar or its main.cjs.
// Set CADENCE_REPHRASE_SHOTS to a directory to keep desktop and mobile capture evidence.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const electron = require('electron');
const { app, BrowserWindow, session } = electron;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-rephrasing-'));
const source = path.resolve(
  process.env.CADENCE_TEST_ASAR ||
    process.env.CADENCE_TEST_APP_SOURCE ||
    path.join(__dirname, '..'),
);
const entry = source.endsWith('.cjs') ? source : path.join(source, 'electron', 'main.cjs');
const shots = process.env.CADENCE_REPHRASE_SHOTS;
const externalRequests = [];

for (const location of ['userData', 'sessionData']) app.setPath(location, profile);
app.setAppLogsPath(path.join(profile, 'logs'));
app.setPath('crashDumps', path.join(profile, 'crashes'));
if (process.platform === 'darwin') app.setActivationPolicy('prohibited');
for (const flag of [
  'mute-audio',
  'use-mock-keychain',
  'disable-background-networking',
  'use-fake-device-for-media-stream',
  'use-fake-ui-for-media-stream',
])
  app.commandLine.appendSwitch(flag);
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
delete process.env.OPENAI_API_KEY;
globalThis.fetch = async () => {
  externalRequests.push('main');
  throw new Error('Unexpected network request in offline practice');
};

function launch() {
  const ready = new Promise(resolve =>
    app.once('browser-window-created', (_event, win) => {
      win.webContents.once('did-finish-load', () => resolve(win.webContents));
    }),
  );
  app.whenReady().then(() => {
    session.defaultSession.webRequest.onBeforeRequest(
      { urls: ['http://*/*', 'https://*/*'] },
      (_details, callback) => {
        externalRequests.push('renderer');
        callback({ cancel: true });
      },
    );
  });
  const runtime = Object.create(electron);
  Object.defineProperty(runtime, 'BrowserWindow', {
    value: class extends BrowserWindow {
      constructor(options) {
        super({
          ...options,
          show: false,
          focusable: false,
          webPreferences: { ...options.webPreferences, backgroundThrottling: false },
        });
      }
    },
  });
  const original = Module._load;
  Module._load = function (request, parent, ...args) {
    return request === 'electron' && parent?.filename === entry
      ? runtime
      : original.call(this, request, parent, ...args);
  };
  try {
    require(entry);
  } finally {
    Module._load = original;
  }
  return ready;
}

function controls(web) {
  const run = (fn, ...args) =>
    web.executeJavaScript(
      '(' + fn.toString() + ')(' + args.map(arg => JSON.stringify(arg)).join(',') + ')',
      true,
    );
  async function wait(fn, description, ...args) {
    const deadline = Date.now() + 8000;
    do {
      const value = await run(fn, ...args);
      if (value) return value;
      await delay(40);
    } while (Date.now() < deadline);
    throw new Error(
      description +
        ' — ' +
        (await run(() => document.querySelector('main')?.innerText.slice(-650))),
    );
  }
  const visible = selector =>
    run(css => [...document.querySelectorAll(css)].some(el => el.checkVisibility()), selector);
  const click = selector =>
    wait(
      css => {
        const target = [...document.querySelectorAll(css)].find(
          el => el.checkVisibility() && !el.disabled,
        );
        if (!target) return false;
        target.click();
        return true;
      },
      'Missing enabled control ' + selector,
      selector,
    );
  const input = (selector, value) =>
    run(
      (css, text) => {
        const el = document.querySelector(css);
        if (!el?.checkVisibility()) throw new Error('Missing field ' + css);
        el.value = text;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      },
      selector,
      value,
    );
  const page = () => run(() => document.querySelector('#page-content').innerText);
  return { run, wait, visible, click, input, page };
}

async function responsive(web, ui, name) {
  web.debugger.attach();
  try {
    for (const width of [1440, 390]) {
      await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await ui.wait(w => innerWidth === w, 'Viewport size', width);
      await ui.run(() => {
        window.scrollTo(0, 0);
        return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      assert.ok(
        await ui.run(() => document.documentElement.scrollWidth <= innerWidth + 1),
        name + ' overflows at ' + width,
      );
      if (shots) {
        fs.mkdirSync(shots, { recursive: true });
        const frame = await web.debugger.sendCommand('Page.captureScreenshot', {
          format: 'png',
          captureBeyondViewport: false,
        });
        fs.writeFileSync(
          path.join(shots, name + '-' + width + '.png'),
          Buffer.from(frame.data, 'base64'),
        );
      }
    }
  } finally {
    await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
    web.debugger.detach();
  }
}

const action = name => '[data-rp="' + name + '"]';
const picker = 'details[data-rp-picker]';
const chosen = '[data-rp=pick][data-id=delivery-escalate]';
const nav = '[data-nav=rephrase]';
const field = 'textarea[data-rp=answer]';

async function openPicker(ui) {
  if (!(await ui.visible(action('query')))) await ui.click(picker + ' summary');
}

async function selectScenario(ui) {
  await openPicker(ui);
  const count = () =>
    ui.run(
      () =>
        [...document.querySelectorAll('[data-rp=pick]')].filter(el => el.checkVisibility()).length,
    );
  await ui.input(action('query'), '');
  const unfiltered = await count();
  await ui.input(action('query'), 'Elaborate');
  const matches = await count();
  assert.ok(
    matches > 0 && matches < unfiltered,
    'English collocation search should narrow the choices',
  );
  await ui.input(action('query'), 'no-matching-scenario-xyz');
  assert.equal(await count(), 0, 'Empty search results');
  await ui.input(action('query'), '결제');
  await ui.click(chosen);
}

async function recordTake(ui) {
  await ui.run(() => {
    const native = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    const revoke = URL.revokeObjectURL.bind(URL);
    window.micProbe = { streams: [], revoked: [], deny: true };
    navigator.mediaDevices.getUserMedia = async constraints => {
      if (micProbe.deny) throw new DOMException('Synthetic permission denial', 'NotAllowedError');
      const stream = await native(constraints);
      micProbe.streams.push(stream);
      return stream;
    };
    URL.revokeObjectURL = url => {
      micProbe.revoked.push(url);
      return revoke(url);
    };
  });
  await ui.click('[data-rp-mic]');
  await ui.wait(
    () =>
      /시스템 설정|허용/.test(document.querySelector('.rp-recorder [role=status]')?.textContent),
    'Permission refusal should explain recovery',
  );
  await ui.run(() => {
    micProbe.deny = false;
  });
  await ui.click('[data-rp-mic]');
  await ui.wait(
    () =>
      micProbe.streams.some(stream => stream.active) &&
      document.querySelector('[data-rp-mic]')?.innerText.includes('마치기'),
    'Synthetic microphone failed to start',
  );
  await delay(450);
  await ui.click('[data-rp-mic]');
  const url = await ui.wait(() => {
    const audio = document.querySelector('.rp-recorder audio');
    return (
      audio?.checkVisibility() &&
      audio.src.startsWith('blob:') &&
      audio.readyState >= 2 &&
      audio.src
    );
  }, 'Local recording did not become playable');
  assert.ok(
    await ui.run(() => micProbe.streams.every(stream => !stream.active)),
    'Recorder must release microphone after stop',
  );
  return url;
}

async function exercise() {
  const web = await launch();
  const ui = controls(web);
  await ui.wait(() => Boolean(document.querySelector('#page-content h1')), 'First visit home');
  assert.equal(web.getURL(), 'cadence://studio/index.html');
  await ui.click(nav);
  assert.equal(
    await ui.run(() => document.querySelector('#page-content h1').textContent.trim()),
    '업무 바꿔 말하기',
  );
  await responsive(web, ui, 'compare');
  await selectScenario(ui);
  const workNote = '분기 말에 미처리된 정산 문제를 매니저에게 보고했다.';
  const noteField = action('work-note');
  const valueOf = selector => ui.run(css => document.querySelector(css)?.value, selector);
  await ui.click('.rp-personal summary');
  await ui.input(noteField, workNote);
  const models = await ui.run(() =>
    document
      .querySelector('#page-content')
      .innerText.split(/\n+/)
      .map(line => line.trim())
      .filter(line => /^I\s.+[.!?]$/.test(line)),
  );
  assert.equal(new Set(models).size, 4, 'Comparison should expose four different full examples');
  assert.ok(await ui.visible(action('listen')), 'Model listening control');
  await ui.click(action('listen'));
  await ui.click(action('start'));

  const draft = 'I flagged the <work> issue during my weekly update.';
  await ui.input(field, draft);
  await ui.click(action('compare'));
  const comparison = await ui.page();
  assert.ok(
    models.every(sentence => comparison.includes(sentence)),
    'Comparison restores all four model sentences',
  );
  await ui.click(action('start'));
  assert.equal(
    await ui.run(css => document.querySelector(css)?.value, field),
    draft,
    'Draft on return from comparison',
  );
  await ui.click('[data-nav=home]');
  await ui.click(nav);
  assert.equal(
    await ui.run(css => document.querySelector(css)?.value, field),
    draft,
    'Draft on tab return',
  );
  assert.equal(await valueOf(noteField), workNote, 'Personal work note on tab return');

  const loaded = new Promise(resolve => web.once('did-finish-load', resolve));
  web.reload();
  await loaded;
  await ui.click(nav);
  assert.equal(
    await ui.run(css => document.querySelector(css)?.value, field),
    draft,
    'Draft after reloading the app window',
  );
  assert.equal(await valueOf(noteField), workNote, 'Personal work note after reloading');
  assert.ok(
    !(await ui.run(() => Boolean(document.querySelector('work')))),
    'Typed markup must be displayed literally',
  );
  await responsive(web, ui, 'recall');
  const clip = await recordTake(ui);

  const seen = new Set();
  for (let i = 0; i < 4; i++) {
    const hidden = await ui.page();
    assert.ok(
      models.every(sentence => !hidden.includes(sentence)),
      'Models must stay concealed before recall',
    );
    await ui.click(action('reveal'));
    const revealed = await ui.page();
    const current = models.filter(sentence => revealed.includes(sentence));
    assert.equal(current.length, 1, 'Only the current prompt should be revealed');
    assert.ok(!seen.has(current[0]), 'Each new prompt should use a different expression');
    seen.add(current[0]);

    if (i === 0) {
      await ui.click(action('again'));
      assert.ok(!(await ui.page()).includes(current[0]), 'Retry should conceal the example');
      await ui.click(action('reveal'));
      assert.ok((await ui.page()).includes(current[0]), 'Retry should use the same prompt');
    }
    await ui.click(action('advance'));
    if (i === 0) {
      assert.ok(
        await ui.run(url => micProbe.revoked.includes(url), clip),
        'Disposable recording must be revoked when leaving prompt',
      );
      assert.ok(
        !(await ui.visible('.rp-recorder audio')),
        'The previous recording should not follow the learner',
      );
    }
  }
  await responsive(web, ui, 'done');
  await ui.click('[data-nav=history]');
  await ui.click('[data-action=expand]');
  const history = await ui.page();
  assert.ok(history.includes(workNote), 'History should include the personal work note');
  assert.ok(history.includes(draft), 'History should show the literal English answer');
  assert.ok(
    !(await ui.run(() => Boolean(document.querySelector('work')))),
    'History must escape markup',
  );
  await ui.click('[data-nav=rephrase][data-rephrase-id=delivery-escalate]');
  assert.equal(await valueOf(noteField), workNote, 'History should reopen the original situation');
  assert.ok(await ui.visible(action('restart')), 'Same situation can be repeated after completion');
  await ui.click(action('next'));
  const next = await ui.page();
  assert.ok(
    models.every(sentence => !next.includes(sentence)),
    'Next situation must change the model examples',
  );
  await selectScenario(ui);
  await ui.click(action('restart'));
  if (await ui.visible(action('start'))) await ui.click(action('start'));
  assert.ok(await ui.visible(action('reveal')), 'Restart should begin a new recall round');
  assert.equal(
    await valueOf(field),
    draft,
    'Restart should keep the previous English answer available to revise',
  );
  assert.equal(
    await valueOf(noteField),
    workNote,
    'Restart should preserve the personal work note',
  );
  assert.deepEqual(externalRequests, [], 'Offline practice should make no external requests');
  console.log(
    'Passed rephrasing search, four-way comparisons, recall, retry, recording, draft restoration, completion, restart and next situation.',
  );
  if (shots) console.log('Screenshots: ' + path.resolve(shots));
}

const timeout = setTimeout(() => {
  console.error('Rephrasing studio verification timed out');
  app.exit(1);
}, 60000);
app.once('quit', () => {
  clearTimeout(timeout);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 });
});
exercise().then(
  () => app.exit(0),
  error => {
    console.error(error);
    app.exit(1);
  },
);
