// Run with Electron. CADENCE_TEST_ASAR may point at the packaged app.asar or its main.cjs.
// Set CADENCE_REPHRASE_SHOTS to a directory to keep desktop and mobile capture evidence.
const assert = require('node:assert/strict');
const { primary, section, checkCurrent } = require('./grouped-navigation.cjs');
const acknowledgeToday = require('./acknowledge-today.cjs');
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

async function responsive(web, ui, name, checkLayout) {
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
      if (checkLayout) await checkLayout(width);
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
  }
}

const action = name => '[data-rp="' + name + '"]';
const results = '[data-rp-matches] [data-rp=pick]';
const chosen = '[data-rp=pick][data-id=delivery-escalate]';
async function openRephrasing(ui) {
  await ui.click(primary('workplace'));
  await ui.click(section('rephrase'));
}
const field = 'textarea[data-rp=answer]';
const category = name => '[data-rp=category][data-rp-category="' + name + '"]';
const resultIds = ui =>
  ui.run(selector => [...document.querySelectorAll(selector)].map(el => el.dataset.id), results);
const valueOf = (ui, selector) => ui.run(css => document.querySelector(css)?.value, selector);

async function openLibrary(ui) {
  if (!(await ui.visible(action('query')))) await ui.click(action('browse'));
}

async function selectScenario(ui) {
  await openLibrary(ui);
  await ui.click(category(''));
  await ui.input(action('query'), '상사에게 보고');
  await ui.click(chosen);
}

async function chooseWithKeyboard(web, ui, selector) {
  const press = async (key, code) => {
    const event = { key, code: key, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code };
    const text = key === 'Enter' ? '\r' : '';
    await web.debugger.sendCommand('Input.dispatchKeyEvent', {
      type: 'keyDown',
      text,
      unmodifiedText: text,
      ...event,
    });
    await web.debugger.sendCommand('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
  };
  // Begin at the search input, then use ordinary Tab and Enter through both screens.
  await ui.run(() => document.querySelector('[data-rp=query]').focus());
  for (const target of [selector, action('browse')]) {
    for (let i = 0; i < 40; i++) {
      if (await ui.run(css => document.activeElement?.matches(css), target)) break;
      await press('Tab', 9);
    }
    assert.ok(
      await ui.run(css => document.activeElement?.matches(css), target),
      'Tab reaches ' + target,
    );
    await press('Enter', 13);
  }
  assert.ok(
    await ui.run(css => document.activeElement?.matches(css), selector),
    'Keyboard return focuses selected row',
  );
}

async function inspectLibrary(web, ui) {
  const query = action('query');
  assert.match(await ui.page(), /어떤 일을 영어로 설명하고 싶으세요\?/);
  assert.ok(!(await ui.visible(action('start'))), 'First visit should show situation choices');
  assert.ok(
    !/표현 이어서|연습 완료|메모 있음/.test(await ui.page()),
    'First visit should not mark any work in progress',
  );
  await responsive(web, ui, 'discovery', async width => {
    await ui.run(() => window.scrollTo(0, 0));
    const visibleInFirstScreen = await ui.run(
      (search, rows) => {
        return [search, '[data-rp=category]', rows].every(css => {
          const el = document.querySelector(css);
          const rect = el?.getBoundingClientRect();
          return el?.checkVisibility() && rect.top >= 0 && rect.bottom <= innerHeight;
        });
      },
      query,
      results,
    );
    assert.ok(
      visibleInFirstScreen,
      'Search, categories and first result on first screen at ' + width,
    );
  });
  assert.match(
    await ui.run(() => document.querySelector('[data-rp-status]').textContent),
    /^상황 \d+개$/,
  );
  const firstPageCount = (await resultIds(ui)).length;
  assert.equal(firstPageCount, 8, 'Initial library page');
  await ui.click(category('보고·분석'));
  await ui.click(action('more'));
  const extended = await resultIds(ui);
  assert.equal(extended.length, firstPageCount + 8);
  assert.ok(
    extended.every(id => id.startsWith('reporting-')),
    'More should respect the category',
  );
  const scrolled = await ui.run(selector => {
    const row = document.querySelectorAll(selector)[15];
    row.focus({ preventScroll: true });
    row.scrollIntoView({ block: 'center', behavior: 'instant' });
    return { scroll: window.scrollY, id: row.dataset.id };
  }, results);
  assert.ok(scrolled.scroll > 0, 'Deep result is below initial fold');
  await ui.click('[data-rp=pick][data-id="' + scrolled.id + '"]');
  await ui.click(action('browse'));
  async function assertCatalogPosition(reason) {
    await ui.wait(
      (id, scroll) =>
        document.activeElement?.dataset.id === id && Math.abs(window.scrollY - scroll) <= 2,
      reason + ' restores keyboard focus and scroll',
      scrolled.id,
      scrolled.scroll,
    );
    assert.deepEqual(
      await resultIds(ui),
      extended,
      reason + ' keeps category and expanded results',
    );
  }
  await assertCatalogPosition('Back from practice');
  await ui.click('[data-nav=home]');
  await openRephrasing(ui);
  await assertCatalogPosition('Back from home');

  await ui.input(query, '보고서 취합');
  assert.ok(
    (await resultIds(ui)).slice(0, 3).includes('reporting-weekly-reports'),
    'Korean report intent',
  );
  await chooseWithKeyboard(web, ui, '[data-rp=pick][data-id=reporting-weekly-reports]');
  assert.equal(await valueOf(ui, query), '보고서 취합', 'Returning keeps the search');
  await ui.click(category(''));
  await ui.input(query, 'no-matching-scenario-xyz');
  assert.deepEqual(await resultIds(ui), []);
  assert.equal(
    await ui.run(() => document.querySelector('[data-rp-status]').textContent),
    '검색 결과 0개',
  );
  await ui.click(action('clear'));
  assert.equal(await valueOf(ui, query), '');
  assert.equal((await resultIds(ui)).length, firstPageCount, 'Reset restores initial results');
  await ui.click(category('보고·분석'));
  await ui.input(query, 'escalate an issue to a manager');
  assert.deepEqual(await resultIds(ui), [], 'English target is outside the selected category');
  await ui.click(action('widen'));
  assert.equal(await valueOf(ui, query), 'escalate an issue to a manager');
  assert.ok((await resultIds(ui)).includes('delivery-escalate'), 'Widen searches all categories');
  await ui.input(query, 'Elaborate');
  assert.ok((await resultIds(ui)).includes('reporting-explain-forecast'), 'English expression');
  await ui.input(query, '상사에게 보고');
  assert.ok(
    (await resultIds(ui)).slice(0, 3).includes('delivery-escalate'),
    'Korean manager intent',
  );
  await responsive(web, ui, 'discovery-search');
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

async function verifyResume(web, ui, { noteField, workNote, secondDraft, models }) {
  async function assertSecondPrompt() {
    assert.match(await ui.page(), /2\s*\/\s*4/);
    assert.equal(await valueOf(ui, field), secondDraft);
    assert.equal(await valueOf(ui, noteField), workNote);
    const text = await ui.page();
    assert.ok(
      models.every(sentence => !text.includes(sentence)),
      'Prompt remains covered',
    );
    assert.ok(!(await ui.run(() => Boolean(document.querySelector('work')))), 'Escaped draft');
  }
  await ui.click(action('browse'));
  const library = await ui.page();
  assert.match(
    await ui.run(css => document.querySelector(css).innerText, chosen),
    /두 번째 표현 이어서/,
  );
  assert.ok(!library.includes(workNote) && !library.includes(secondDraft), 'Library hides drafts');
  assert.ok(
    models.every(sentence => !library.includes(sentence)),
    'Library hides model answers',
  );
  const elapsed = () =>
    ui.run(
      () =>
        JSON.parse(localStorage.getItem('cadence:work-rephrasing:v1')).rounds['delivery-escalate']
          .elapsedMs,
    );
  const before = await elapsed();
  await ui.run(() => {
    // Simulate five minutes of browsing without delaying the suite.
    const clock = performance.now.bind(performance);
    Object.defineProperty(performance, 'now', {
      value: () => clock() + 300000,
      configurable: true,
    });
  });
  await ui.input(action('query'), '보고서 취합');
  await ui.click('[data-rp=pick][data-id=reporting-weekly-reports]');
  await ui.click(action('browse'));
  await selectScenario(ui);
  await assertSecondPrompt();
  await ui.click('[data-nav=home]');
  assert.ok(
    (await elapsed()) - before < 300000,
    'Library time must not be logged as speaking time',
  );
  await openRephrasing(ui);
  await assertSecondPrompt();
  const loaded = new Promise(resolve => web.once('did-finish-load', resolve));
  web.reload();
  await loaded;
  await openRephrasing(ui);
  await assertSecondPrompt();
}

async function exercise() {
  const web = await launch();
  // A hidden window needs focus emulation to dispatch the same focusin events as a visible app.
  web.debugger.attach();
  await web.debugger.sendCommand('Emulation.setFocusEmulationEnabled', { enabled: true });
  await acknowledgeToday(web);
  const ui = controls(web);
  await ui.wait(() => Boolean(document.querySelector('#page-content h1')), 'First visit home');
  assert.equal(web.getURL(), 'cadence://studio/index.html');
  await openRephrasing(ui);
  await inspectLibrary(web, ui);
  await responsive(web, ui, 'compare');
  const workNote = '분기 말에 미처리된 정산 문제를 매니저에게 보고했다.';
  const noteField = action('work-note');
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
      const secondDraft = 'I asked for a decision on extra support.';
      await ui.input(field, secondDraft);
      await verifyResume(web, ui, { noteField, workNote, secondDraft, models });
    }
  }
  await responsive(web, ui, 'done');
  await ui.click(primary('learning'));
  await ui.click(section('history'));
  await ui.click('[data-action=expand]');
  const history = await ui.page();
  assert.ok(history.includes(workNote), 'History should include the personal work note');
  assert.ok(history.includes(draft), 'History should show the literal English answer');
  assert.ok(
    !(await ui.run(() => Boolean(document.querySelector('work')))),
    'History must escape markup',
  );
  await ui.click('[data-nav=rephrase][data-rephrase-id=delivery-escalate]');
  await checkCurrent(web, 'workplace', 'rephrase');
  assert.equal(
    await valueOf(ui, noteField),
    workNote,
    'History should reopen the original situation',
  );
  assert.ok(await ui.visible(action('restart')), 'Same situation can be repeated after completion');
  const nextLabel = await ui.run(css => document.querySelector(css).innerText, action('next'));
  await ui.click(action('next'));
  const nextTitle = await ui.run(() => document.querySelector('.rp-title').innerText);
  assert.ok(nextLabel.includes(nextTitle), 'Next control names the upcoming situation');
  const next = await ui.page();
  assert.ok(
    models.every(sentence => !next.includes(sentence)),
    'Next situation must change the model examples',
  );
  await openLibrary(ui);
  await ui.input(action('query'), '상사에게 보고');
  assert.match(await ui.run(css => document.querySelector(css).innerText, chosen), /연습 완료/);
  await ui.click(chosen);
  await ui.click(action('restart'));
  if (await ui.visible(action('start'))) await ui.click(action('start'));
  assert.ok(await ui.visible(action('reveal')), 'Restart should begin a new recall round');
  assert.equal(
    await valueOf(ui, field),
    draft,
    'Restart should keep the previous English answer available to revise',
  );
  assert.equal(
    await valueOf(ui, noteField),
    workNote,
    'Restart should preserve the personal work note',
  );
  // Older builds saved a compare-stage round even when nobody had started speaking.
  await ui.click('[data-nav=home]');
  await ui.run(() => {
    const id = 'reporting-weekly-reports';
    localStorage.setItem(
      'cadence:work-rephrasing:v1',
      JSON.stringify({
        selected: id,
        rounds: {
          [id]: { stage: 'compare', index: 0, revealed: false, answers: ['', '', '', ''] },
        },
        completed: [],
      }),
    );
  });
  const restored = new Promise(resolve => web.once('did-finish-load', resolve));
  web.reload();
  await restored;
  await openRephrasing(ui);
  assert.ok(await ui.visible(action('query')), 'Empty legacy comparison opens the library');
  assert.doesNotMatch(await ui.page(), /표현 이어서|연습 완료|메모 있음/);
  assert.deepEqual(externalRequests, [], 'Offline practice should make no external requests');
  console.log(
    'Passed situation discovery, category paging, search recovery, focus and scroll restoration, four-way recall, local recording, second-prompt resume, history and next situation.',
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
