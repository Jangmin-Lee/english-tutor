// End-to-end verification with the actual Cadence window, preload and persistence.
// Set CADENCE_TEST_APP_SOURCE to a packaged app.asar to verify the shipped renderer.
const assert = require('node:assert/strict');
const acknowledgeToday = require('./acknowledge-today.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const Module = require('node:module');
const { spawn } = require('node:child_process');
const electron = require('electron');
const { app, BrowserWindow } = electron;
const checkCompactNavigation = require('./compact-navigation.cjs');
const { primary, section, checkCurrent, checkGroupedMenus } = require('./grouped-navigation.cjs');
const source = path.resolve(process.env.CADENCE_TEST_APP_SOURCE || path.join(__dirname, '..'));
const stageIndex = process.argv.indexOf('--workplace-stage');
const trainingKey = 'cadence:workplace:v1';
const activities = [
  'handover',
  'clarify',
  'pushback',
  'minutes',
  'email',
  'retake',
  'spaced',
  'precision',
  'revision',
  'transfer',
];
const ledger = ui =>
  ui.run('JSON.parse(localStorage.getItem(' + JSON.stringify(trainingKey) + ') || "{}")');
const unfinished = 'Could you clarify which markets should be included?';

async function installMediaProbe(ui) {
  // Use Chromium's own recorder and synthetic microphone. The probe can also
  // delay/deny a permission result and count URLs retained after navigation.
  await ui.run(`(()=>{
    const getUserMedia=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    const create=URL.createObjectURL.bind(URL), revoke=URL.revokeObjectURL.bind(URL);
    const probe=window.workplaceMediaTest={mode:'allow',streams:[],blobs:new Set(),requests:0};
    URL.createObjectURL=source=>{const url=create(source);if (source instanceof Blob)probe.blobs.add(url);return url;};
    URL.revokeObjectURL=url=>{probe.blobs.delete(url);return revoke(url);};
    navigator.mediaDevices.getUserMedia=async constraints=>{
      probe.requests++;
      delete probe.release;
      if (probe.mode==='deny') throw new DOMException('Permission denied','NotAllowedError');
      const stream=await getUserMedia(constraints);
      probe.streams.push(stream);
      if (probe.mode==='wait') await new Promise(resolve=>{probe.release=resolve;});
      return stream;
    };
  })()`);
}

function isolate(profile) {
  for (const kind of ['userData', 'sessionData']) app.setPath(kind, profile);
  app.setAppLogsPath(path.join(profile, 'logs'));
  app.setPath('crashDumps', path.join(profile, 'crashes'));
  if (process.platform === 'darwin') app.setActivationPolicy('prohibited');
  for (const flag of [
    'mute-audio',
    'disable-background-networking',
    'use-fake-device-for-media-stream',
    'use-fake-ui-for-media-stream',
  ])
    app.commandLine.appendSwitch(flag);
  app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
}

function startMain() {
  const entry = path.join(source, 'electron', 'main.cjs');
  const runtime = Object.create(electron);
  Object.defineProperty(runtime, 'BrowserWindow', {
    value: class extends BrowserWindow {
      constructor(config) {
        super({
          ...config,
          show: false,
          focusable: false,
          webPreferences: { ...config.webPreferences, backgroundThrottling: false },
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
}

function controls(web) {
  const run = expr => web.executeJavaScript(expr, true);
  const query = css => 'document.querySelector(' + JSON.stringify(css) + ')';
  async function until(expression, description) {
    const deadline = Date.now() + 6000;
    do {
      const value = await run(expression);
      if (value) return value;
      await new Promise(resolve => setTimeout(resolve, 35));
    } while (Date.now() < deadline);
    const visible = await run('document.querySelector("main")?.innerText.slice(-700)');
    throw new Error(description + ' — ' + visible);
  }
  async function click(css) {
    const target =
      'Array.from(document.querySelectorAll(' +
      JSON.stringify(css) +
      ')).find(el=>el.checkVisibility() && !el.disabled)';
    await until('Boolean(' + target + ')', 'Expected enabled ' + css);
    await run(target + '.click()');
  }
  async function input(css, value) {
    await until(query(css) + '?.checkVisibility()', 'Expected field ' + css);
    await run(
      '(()=>{const el=' +
        query(css) +
        '; el.value=' +
        JSON.stringify(value) +
        '; el.dispatchEvent(new Event("input",{bubbles:true})); el.dispatchEvent(new Event("change",{bubbles:true}))})()',
    );
  }
  const text = css => run(query(css) + '?.innerText || ""');
  const count = css => run('document.querySelectorAll(' + JSON.stringify(css) + ').length');
  return { run, query, until, click, input, text, count };
}

async function enterHub(ui, fromHome = false) {
  await ui.click(
    fromHome ? '#page-content [data-nav=workplace]:not([data-journey-id])' : primary('workplace'),
  );
  const ids = await ui.until(
    '(()=>{const cards=Array.from(document.querySelectorAll("[data-wl-open]"),card=>card.dataset.wlOpen);return cards.length ? cards : false})()',
    'Workplace hub did not open',
  );
  assert.deepEqual(
    [...new Set(ids)].sort(),
    [...activities].sort(),
    'The hub should expose every selected skill',
  );
}

async function openActivity(ui, id) {
  await ui.click('[data-wl-open="' + id + '"]');
  await ui.until(
    '!document.querySelector("[data-wl-open]")',
    'Activity should open on its own page',
  );
}

async function checkHub(web, ui, captures) {
  const journey = '#page-content [data-nav=workplace][data-journey-id]';
  await ui.until('Boolean(' + ui.query(journey) + ')', 'Initial practice recommendation on home');
  const suggested = await ui.run(ui.query(journey) + '.dataset.journeyId');
  assert.ok(activities.includes(suggested), 'Empty profile should recommend an available activity');
  await responsive(web, ui, 'workplace-home', captures);
  await ui.click(journey);
  await checkCurrent(web, 'workplace', 'workplace');
  assert.equal(
    await ui.count('[data-wl-root]'),
    1,
    'Start the recommended activity directly from home',
  );
  await ui.click('[data-nav=home]');
  await enterHub(ui, true);
  const groups = await ui.run(
    'Array.from(document.querySelectorAll("[data-wl-group]"),node=>node.dataset.wlGroup)',
  );
  assert.equal(
    new Set(groups).size,
    3,
    'Meetings, communications and recall groups should be reachable',
  );
  await responsive(web, ui, 'workplace-hub', captures);
}

async function checkedReview(ui, id, expectedText) {
  const state = await ledger(ui);
  const record = state.records[0];
  assert.equal(record.activityId, id, 'Expected the most recently submitted ' + id + ' attempt');
  assert.ok(record.id && Number.isFinite(Date.parse(record.date)), id + ' review identity/date');
  assert.equal(
    await ui.count('[data-wl-record="' + record.id + '"]'),
    1,
    'Completion should open its saved review',
  );
  assert.equal(
    await ui.count('[data-wl-root]'),
    0,
    'Review should be independent of the activity form',
  );
  assert.ok(
    record.rows.every(row => row.label && row.text),
    id + ' review row',
  );
  assert.equal(state.drafts[id], undefined, id + ' should clear the completed draft');
  for (const fragment of expectedText) {
    assert.ok(
      record.rows.some(row => row.text.includes(fragment)),
      id + ' history should include ' + fragment,
    );
    assert.ok(
      (await ui.text('#page-content')).includes(fragment),
      id + ' standalone review should show ' + fragment,
    );
  }
  return record;
}

async function reload(web, ui) {
  const loaded = new Promise(resolve => web.once('did-finish-load', resolve));
  web.reload();
  await loaded;
  await ui.until(
    'Boolean(document.querySelector("#page-content [data-nav=workplace]"))',
    'Expected the home training entry',
  );
}

async function checkBrokenStorage(web, ui) {
  // This stage has its own disposable profile; simulate a truncated ledger and
  // unexpected record/collection types created by an interrupted older version.
  for (const value of [
    '{',
    JSON.stringify({ records: [null, {}], drafts: ['unexpected'], schedule: 'invalid' }),
  ]) {
    await ui.run(
      'localStorage.setItem(' + JSON.stringify(trainingKey) + ',' + JSON.stringify(value) + ')',
    );
    await reload(web, ui);
    await enterHub(ui, true);
    await openActivity(ui, 'handover');
    assert.ok(
      (await ui.text('#page-content')).trim(),
      'Malformed progress should keep practice available',
    );
  }
  await enterHub(ui);
  await openActivity(ui, 'revision');
  assert.ok(
    await ui.count('[data-revision-source][data-source-kind=sample]'),
    'A first-time writer can choose a clearly marked sample',
  );
  assert.equal(await ui.count('[data-revision-source][data-source-kind=email]'), 0);
  const records = Array.from({ length: 45 }, (_, i) => ({
    id: 'archived-' + i,
    activityId: 'minutes',
    title: '회의록 ' + i,
    date: new Date(Date.UTC(2026, 0, i + 1)).toISOString(),
    rows: [{ label: '메모', text: 'Meeting ' + i + ' <earlier> & revised' }],
  }));
  await ui.run(
    'localStorage.setItem(' +
      JSON.stringify(trainingKey) +
      ',' +
      JSON.stringify(JSON.stringify({ records, drafts: {}, schedule: {} })) +
      ')',
  );
  await reload(web, ui);
  await enterHub(ui, true);
  await ui.click('[data-wl-history]');
  assert.equal(await ui.count('[data-wl-review]'), 40, 'Retain the forty most recent attempts');
  assert.equal(await ui.count('[data-wl-review=archived-0]'), 0);
  await ui.click('[data-wl-review=archived-44]');
  assert.ok((await ui.text('.wl-rows')).includes('<earlier> & revised'));
  assert.equal(await ui.count('earlier'), 0);
}

async function saveNotebookExpression(ui) {
  await ui.click('[data-nav=home]');
  const phrase = (await ui.text('.cd-daily-text')).trim();
  assert.ok(phrase, 'The home screen should provide a practice expression');
  await ui.click('[data-action=save-daily]');
  await ui.until(
    'document.querySelector("[data-action=save-daily]")?.getAttribute("aria-pressed")==="true"',
    'Notebook save',
  );
  await ui.click('[data-nav=notebook]');
  assert.ok(
    (await ui.text('#page-content')).includes(phrase),
    'Source expression should exist in the notebook',
  );
  await enterHub(ui);
  return phrase;
}

// Save through the finder, then restart Electron with the same isolated profile
// and retrieve that sentence through the standard notebook and recall entry.
const libraryPhrase = 'We can do the status updates in writing.';
const libraryMeaning = '진행 상황은 서면으로 공유해도 됩니다.';
async function checkLibrary(web, ui, captures) {
  await ui.click('#page-content [data-nav=phrase-library]');
  await checkCurrent(web, 'learning', 'phrase-library');
  const size = await ui.count('[data-lib-row]');
  assert.ok(size > 1 && size <= 30, 'Paginate the catalog');
  const first = await ui.text('[data-lib-row]');
  await ui.click('[data-lib-next]');
  assert.equal(await ui.run('document.activeElement.getAttribute("role")'), 'status');
  assert.notEqual(await ui.text('[data-lib-row]'), first);
  await ui.click('[data-lib-prev]');
  assert.equal(await ui.text('[data-lib-row]'), first);
  await ui.input('[data-lib-category]', '회의');
  const topic = await ui.run(
    `Array.from(document.querySelector('[data-lib-topic]').options).find(o=>o.value)?.value`,
  );
  assert.ok(topic);
  await ui.input('[data-lib-topic]', topic);
  await responsive(web, ui, 'phrase-library', captures);
  await ui.input('[data-lib-query]', 'qzxwithoutmatches');
  assert.equal(await ui.count('[data-lib-row]'), 0);
  await ui.click('[data-lib-reset]');
  assert.ok(await ui.count('[data-lib-row]'));
  await ui.input('[data-lib-query]', libraryMeaning);
  assert.ok((await ui.text('[data-lib-row]')).includes(libraryPhrase));
  await ui.input('[data-lib-query]', libraryPhrase.toUpperCase());
  await ui.click('[data-lib-save]');
  await ui.until(
    `document.querySelector('[data-lib-save]')?.getAttribute('aria-pressed') === 'true'`,
    'Save status',
  );
  await ui.run(`(() => {
    const speak = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = utterance => {
      window.libraryNarration = utterance.text;
      speak(utterance);
    };
  })()`);
  await ui.click('[data-lib-speak]');
  await ui.until(
    'window.libraryNarration === ' +
      JSON.stringify(libraryPhrase) +
      ' || document.querySelector("#toast").textContent.includes("영어 목소리가 없어요")',
    'Play the selected phrase or explain how to add a local narrator',
  );
  await ui.click('[data-nav=notebook]');
  assert.equal(await ui.text('.review-flash-phrase h2'), libraryPhrase);
  await ui.click('[data-nav=phrase-library]');
  assert.equal(await ui.run(ui.query('[data-lib-query]') + '.value'), libraryPhrase.toUpperCase());
}

async function reopenLibrary(ui) {
  await ui.click(primary('learning'));
  await ui.click(section('notebook'));
  assert.equal(await ui.text('.review-flash-phrase h2'), libraryPhrase);
  await ui.click('[data-action=flip]');
  assert.equal(await ui.text('.review-meaning'), libraryMeaning);
  await ui.click('[data-journey-id=spaced]');
  assert.ok((await ui.text('[data-wl-root]')).includes(libraryMeaning));
  await ui.input('[name=attempt]', libraryPhrase);
  await ui.click('[data-wl-action=check]');
  assert.equal(await ui.text('[data-wl-reference]'), libraryPhrase);
  await ui.click(primary('learning'));
  await ui.click(section('phrase-library'));
  await ui.input('[data-lib-query]', libraryPhrase);
  await ui.click('[data-lib-save]');
  await ui.click('[data-nav=notebook]');
  assert.equal(await ui.count('.review-expression-row'), 0);
}

async function assertReleased(ui) {
  await ui.until(
    'workplaceMediaTest.streams.every(stream=>stream.getTracks().every(track=>track.readyState==="ended"))',
    'A microphone track remained active',
  );
  await ui.until(
    'workplaceMediaTest.blobs.size===0',
    'A recording URL was retained after navigation',
  );
}

const wmField = name => '[data-wm-field="' + name + '"]';
const submitMeeting = ui => ui.click('[data-wm-submit]');
const finishMeeting = ui => ui.click('[data-wm-action=finish]');

async function checkMeetingTasks(web, ui, captures) {
  await openActivity(ui, 'handover');
  await ui.click('[data-wm-case=webinar]');
  await ui.click('[data-wm-case=onboarding]');
  await submitMeeting(ui);
  assert.ok(await ui.text('[data-wm-error]'), 'Missing classifications must block progress');
  await ui.input('[data-wm-key=accounts]', 'done');
  await ui.run(
    'window.caseConfirmCount=0;window.confirm=()=>{window.caseConfirmCount++;return false};void 0',
  );
  await ui.click('[data-wm-case=webinar]');
  assert.equal(
    await ui.run('window.caseConfirmCount'),
    1,
    'Switching an edited case requires confirmation',
  );
  assert.equal(await ui.run('document.querySelector("[data-wm-key=accounts]")?.value'), 'done');
  await ui.run('window.confirm=()=>true;void 0');
  await ui.click('[data-wm-case=webinar]');
  assert.equal(await ui.count('[data-wm-current=webinar]'), 1);
  await ui.click('[data-wm-case=onboarding]');
  await ui.run('window.confirm=()=>{throw Error("Unexpected confirmation")};void 0');
  for (const [key, answer] of Object.entries({
    accounts: 'done',
    history: 'skip',
    sso: 'block',
    guide: 'done',
    kickoff: 'next',
    omar: 'next',
  })) {
    await ui.input('[data-wm-key="' + key + '"]', answer);
  }
  await submitMeeting(ui);
  const done = 'Our team created all twelve accounts.';
  await ui.input(wmField('done'), done);
  await ui.click('[data-nav=home]');
  await responsive(web, ui, 'workplace-resume', captures);
  await ui.click('#page-content [data-nav=workplace][data-journey-id=handover]');
  assert.equal(
    await ui.run(ui.query(wmField('done')) + '.value'),
    done,
    'Draft response on revisiting',
  );
  const blocker = 'We need approval from customer IT.';
  const next = 'Maya will follow up with Omar by Wednesday.';
  await ui.input(wmField('block'), blocker);
  await ui.input(wmField('next'), next);
  await submitMeeting(ui);
  assert.ok((await ui.text('[data-wm-brief]')).includes(next));
  assert.equal(
    await ui.count('[data-wm-speak=sample]'),
    0,
    'Model should remain hidden before submission',
  );
  await submitMeeting(ui);
  await ui.click('[data-wm-check="0"]');
  await ui.run(`window.workplaceSetItem=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){if (key==='cadence:workplace:v1') throw new DOMException('Quota exceeded','QuotaExceededError');return window.workplaceSetItem.call(this,key,value)};void 0`);
  await finishMeeting(ui);
  assert.ok(await ui.text('.wl-unsaved [role=alert]'), 'A failed write must be disclosed');
  assert.equal(
    (await ledger(ui)).records.length,
    0,
    'No history entry should appear until the write succeeds',
  );
  await ui.run('Storage.prototype.setItem=window.workplaceSetItem;void 0');
  await ui.click('[data-wl-save]');
  await checkedReview(ui, 'handover', [done, blocker, next]);
  assert.equal(
    await ui.text('.cd-rail-week-count strong'),
    '1',
    'The weekly indicator should update on the result screen',
  );
  await ui.click('[data-nav=home]');
  assert.equal(
    await ui.text('.cd-week-count strong'),
    '1',
    'Workplace-only practice counts toward the daily goal',
  );
  await enterHub(ui);

  const branchScenarios = [
    {
      id: 'clarify',
      choice: 'focus',
      input: 'question',
      second: 'restate',
      first: 'When do you need the final summary?',
      answer: 'I will share the slides once the team confirms the scope.',
    },
    {
      id: 'pushback',
      choice: 'approach',
      input: 'first',
      second: 'second',
      first: 'I understand that the client is waiting. Could we send a shorter version tomorrow?',
      answer: 'The full analysis and pricing can be ready on Friday.',
    },
  ];
  for (const scenario of branchScenarios) {
    const replies = [];
    for (let branch = 0; branch < 2; branch++) {
      await openActivity(ui, scenario.id);
      const firstCase = await ui.run('document.querySelector("[data-wm-case]").dataset.wmCase');
      await ui.click('[data-wm-case="' + firstCase + '"]');
      await submitMeeting(ui);
      assert.ok(await ui.text('[data-wm-error]'), 'Empty branch submission must fail');
      const options = await ui.run(
        'Array.from(document.querySelectorAll(' +
          JSON.stringify(wmField(scenario.choice)) +
          '),el=>el.value)',
      );
      assert.ok(options.length >= 2);
      await ui.click(wmField(scenario.choice) + '[value="' + options[branch] + '"]');
      await ui.input(wmField(scenario.input), scenario.first);
      await submitMeeting(ui);
      const reply = (
        await ui.run('Array.from(document.querySelectorAll(".wl-prompt"),el=>el.innerText).at(-1)')
      ).trim();
      assert.ok(reply.length > 20, 'Scripted colleague should respond before turn two');
      replies.push(reply);
      await ui.input(wmField(scenario.second), scenario.answer);
      await submitMeeting(ui);
      await finishMeeting(ui);
      await checkedReview(ui, scenario.id, [scenario.first, scenario.answer, reply]);
      await enterHub(ui);
    }
    assert.notEqual(replies[0], replies[1], scenario.id + ' choices should change the next turn');
  }

  await openActivity(ui, 'minutes');
  assert.equal(
    await ui.run('document.querySelector("[data-wm-transcript]").checkVisibility()'),
    false,
  );
  await ui.click('[data-wm-action=transcript]');
  assert.ok((await ui.text('[data-wm-transcript]')).includes('Rachel'));
  for (const [field, value] of Object.entries({
    decision: 'Keep our existing carrier until March.',
    owner: 'Rachel',
    deadline: 'Midday on Thursday',
  })) {
    await ui.input(wmField(field), value);
  }
  await submitMeeting(ui);
  assert.equal((await ui.count('[data-wm-map=judge][value]:first-of-type')) > 0, true);
  await ui.click('[data-wm-map=judge][data-wm-key=decision]');
  await finishMeeting(ui);
  await checkedReview(ui, 'minutes', ['Rachel', 'Midday on Thursday', '대본을 펼쳐 봄']);
  await responsive(web, ui, 'minutes-review', captures);
  await ui.click('[data-wl-next=email]');
}

async function reopen(web, ui, captures) {
  await enterHub(ui, true);
  const initial = await ledger(ui);
  assert.deepEqual(
    [...new Set(initial.records.map(record => record.activityId))].sort(),
    [...activities].sort(),
  );
  assert.equal(
    new Set(initial.records.map(record => record.id)).size,
    initial.records.length,
    'Every completed attempt should keep its own stable ID',
  );
  await ui.click(primary('learning'));
  await ui.click(section('history'));
  const workplaceRows = '[data-action="open-workplace-review"]';
  assert.equal(await ui.count(workplaceRows), initial.records.length);
  await ui.click(workplaceRows);
  await checkCurrent(web, 'workplace', 'workplace');
  assert.equal(await ui.text('#wl-review-title'), initial.records[0].title);
  assert.ok(
    (await ui.text('.wl-rows')).includes(initial.records[0].rows[0].text),
    'The global history opens the most recent original workplace attempt after restart',
  );
  await enterHub(ui);
  await openActivity(ui, 'clarify');
  assert.equal(
    await ui.run(ui.query(wmField('question')) + '.value'),
    unfinished,
    'Persist the unfinished draft on application restart',
  );
  await ui.click('[data-wl-back]');
  await ui.click('[data-wl-delete-draft=clarify]');
  await ui.click('[data-wl-cancel]');
  assert.ok((await ledger(ui)).drafts.clarify);
  await ui.click('[data-wl-delete-draft=clarify]');
  await ui.click('[data-wl-confirm]');
  assert.equal((await ledger(ui)).drafts.clarify, undefined);
  await ui.click('[data-wl-history]');
  for (const record of initial.records) {
    await ui.click('[data-wl-review="' + record.id + '"]');
    assert.equal(await ui.text('.wl-review h1'), record.title);
    assert.ok(
      (await ui.text('.wl-rows')).includes(record.rows[0].text),
      'Reopen original review by attempt ID',
    );
    await ui.click('[data-wl-back]');
    await ui.click('[data-wl-history]');
  }
  await ui.input('[data-wl-filter]', 'retake');
  const retakes = initial.records.filter(record => record.activityId === 'retake');
  assert.ok(retakes.length >= 2);
  assert.equal(
    await ui.count('[data-wl-review]'),
    retakes.length,
    'History filter should match the selected activity',
  );
  await responsive(web, ui, 'retake-history', captures);
  const picked = retakes[0];
  await ui.click('[data-wl-delete-record="' + picked.id + '"]');
  await ui.click('[data-wl-cancel]');
  assert.deepEqual((await ledger(ui)).records, initial.records);
  await ui.click('[data-wl-delete-record="' + picked.id + '"]');
  await ui.click('[data-wl-confirm]');
  assert.deepEqual(
    (await ledger(ui)).records,
    initial.records.filter(record => record.id !== picked.id),
  );
  assert.deepEqual(
    (await ledger(ui)).schedule,
    initial.schedule,
    'Deleting one review preserves the recall schedule',
  );
}

const studioAct = name => '[data-studio-act="' + name + '"]';
async function composeEmail(ui, subject, draft) {
  await ui.click(studioAct('check'));
  assert.ok(await ui.text('[data-studio-error=compose]'));
  await ui.input('[data-email-subject]', subject);
  await ui.input('[data-email-body]', draft);
  await ui.click(studioAct('check'));
  assert.equal(await ui.count('[data-email-model]'), 0);
  await ui.click(studioAct('compare'));
  assert.ok(await ui.text('[data-studio-error=check]'));
  const goals = await ui.run(
    'Array.from(document.querySelectorAll("[data-email-goal]"),el=>el.dataset.emailGoal)',
  );
  assert.equal(goals.length, 3);
  for (const goal of goals) await ui.click('[data-email-goal="' + goal + '"] input');
  await ui.click(studioAct('compare'));
  assert.ok(await ui.text('[data-email-model]'));
  assert.equal(await ui.count('pilot'), 0, 'Authored learner text is displayed literally');
  await ui.click(studioAct('finish'));
  return checkedReview(ui, 'email', [subject, draft]);
}

async function checkWritingTasks(web, ui, captures) {
  assert.equal(await ui.count('[data-studio=email]'), 1, 'Minutes review should lead to email');
  const subject = 'Please confirm the launch schedule';
  const draft =
    'Hi Sam, could you confirm the updated <pilot> schedule by noon on Thursday? The team needs it for our review.';
  const original = await composeEmail(ui, subject, draft);
  await responsive(web, ui, 'email-review', captures);
  await ui.click('[data-wl-next=revision]');
  await ui.click('[data-source-kind=email] input');
  await ui.click(studioAct('use-source'));
  assert.ok((await ui.text('[data-revision-original-text]')).includes(draft));
  await ui.click('[data-revision-target] input');
  await ui.click(studioAct('write'));
  await ui.click(studioAct('compare'));
  assert.ok(await ui.text('[data-studio-error=draft]'), 'Unchanged revision should be recoverable');
  const revised =
    'Please confirm the revised pilot schedule by noon on Thursday so our team can prepare the launch review.';
  await ui.input('[data-revision-second]', revised);
  await ui.click(studioAct('compare'));
  assert.ok((await ui.text('[data-revision-second-text]')).includes(revised));
  await ui.click('input[name=ws-revision-check]');
  const reason = '누가 언제까지 무엇을 할지 첫 문장에 담았다.';
  await ui.input('[data-revision-why]', reason);
  await ui.click(studioAct('finish'));
  const revision = await checkedReview(ui, 'revision', [draft, revised, reason]);
  assert.equal(revision.sourceId, original.id, 'A revision links to its specific original email');
  await ui.click('[data-wl-review="' + original.id + '"]');
  assert.ok((await ui.text('.wl-review')).includes(draft));
  assert.deepEqual(
    (await ledger(ui)).records.find(rec => rec.id === original.id),
    original,
    'The source email is immutable',
  );
  await ui.click('[data-wl-retry=email]');
  await composeEmail(
    ui,
    'Please share the budget',
    'Could you send the proposed budget before Tuesday? We will review it with finance.',
  );
  await enterHub(ui);
  await ui.click('[data-wl-history]');
  await ui.click('[data-wl-review="' + original.id + '"]');
  await ui.click('[data-wl-next=revision]');
  const picked = await ui.run(
    'document.querySelector("input[name=ws-revision-source]:checked")?.value',
  );
  assert.equal(
    picked,
    'e:' + original.id,
    'Following an older email should select that exact source',
  );
  await enterHub(ui);
}

async function checkRetakes(web, ui, captures) {
  await installMediaProbe(ui);
  await openActivity(ui, 'retake');
  await ui.click('[name=ws-retake-mode][value=mic]');
  const record = studioAct('record');
  const reflect = async note => {
    await ui.click('[name=ws-retake-kept]');
    await ui.input('[data-retake-note=change]', note);
    await ui.click(studioAct('finish'));
    return checkedReview(ui, 'retake', [note]);
  };
  const aim = async () => {
    await ui.click('[name=ws-retake-aim]');
    await ui.click(studioAct('set-aim'));
  };
  await ui.run('workplaceMediaTest.mode="wait"');
  await ui.click(record);
  await ui.until(
    'typeof workplaceMediaTest.release==="function"',
    'Browser supplied synthetic capture stream',
  );
  await ui.click('[data-nav=home]');
  await ui.run('workplaceMediaTest.release();void 0');
  await assertReleased(ui);
  await enterHub(ui);
  await openActivity(ui, 'retake');
  const settings = '[data-action=settings]';
  const closeSettings = 'dialog[open] [data-close]';
  await ui.click(record);
  await ui.until('typeof workplaceMediaTest.release==="function"', 'Second pending permission');
  await ui.click(settings);
  await ui.until(
    'Boolean(document.querySelector("dialog[open]"))',
    'Settings opened during permission request',
  );
  await ui.run('workplaceMediaTest.release();void 0');
  await assertReleased(ui);
  await ui.click(closeSettings);
  await ui.until('!document.querySelector("dialog")', 'Settings close and focus restoration');
  await ui.run('workplaceMediaTest.mode="allow"');
  await ui.click(record);
  await ui.until(
    'Boolean(document.querySelector("[data-retake-clock]"))',
    'Capture live before settings',
  );
  await ui.click(settings);
  await ui.until(
    'Boolean(document.querySelector("dialog[open]"))',
    'Settings opened during active recording',
  );
  await assertReleased(ui);
  await ui.click(closeSettings);
  await ui.until('!document.querySelector("dialog")', 'Settings finished closing');
  assert.equal(await ui.count('[data-retake-clock]'), 0, 'No capture continues behind settings');
  await ui.run('workplaceMediaTest.mode="deny"');
  await ui.click(record);
  await ui.until(
    'Boolean(document.querySelector("[data-retake-mic-error]"))',
    'Mic denial message',
  );
  await ui.click(studioAct('use-typed'));
  for (let turn = 0; turn < 2; turn++) {
    const response = turn
      ? 'We need one extra day of testing before we launch.'
      : 'We should wait until tomorrow.';
    await ui.input('[data-retake-typed="' + turn + '"]', response);
    await ui.click(studioAct('confirm-typed') + '[data-take="' + turn + '"]');
    if (!turn) await aim();
  }
  const typed = await reflect('두 번째 시도에서는 테스트가 필요한 기간을 밝혔다.');
  assert.match(typed.rows.map(row => row.text).join(' '), /대체|글로/);
  await enterHub(ui);
  await openActivity(ui, 'retake');
  await ui.run('workplaceMediaTest.mode="allow"');
  await ui.click('[name=ws-retake-mode][value=mic]');
  const brief = await ui.run('document.querySelector("[data-retake-brief]").dataset.retakeBrief');
  for (let turn = 0; turn < 2; turn++) {
    await ui.click(record + '[data-take="' + turn + '"]');
    await ui.until(
      'document.querySelector("[data-retake-clock]")?.textContent==="0:02"',
      'Capture two seconds for take ' + (turn + 1),
    );
    await ui.click(studioAct('stop'));
    const audio = '[data-retake-audio="' + (turn + 1) + '"]';
    await ui.until(ui.query(audio) + '?.readyState>=1', 'Recorded audio metadata');
    assert.ok(await ui.run(ui.query(audio) + '.src.startsWith("blob:")'));
    assert.ok(
      await ui.run('document.querySelector("[data-retake-duration]").dataset.retakeDuration>=1000'),
    );
    if (!turn) {
      assert.equal(
        await ui.count('[data-retake-reflect]'),
        0,
        'Two genuine takes precede reflection',
      );
      await aim();
    }
  }
  assert.equal(
    await ui.run('document.querySelector("[data-retake-brief]").dataset.retakeBrief'),
    brief,
  );
  assert.equal(await ui.count('[data-retake-audio]'), 2);
  assert.equal(
    await ui.run(
      'new Set(Array.from(document.querySelectorAll("[data-retake-audio]"),a=>a.src)).size',
    ),
    2,
  );
  await responsive(web, ui, 'retake-comparison', captures);
  await reflect('두 번째에 결론을 먼저 말했다.');
  await assertReleased(ui);
  assert.doesNotMatch(
    JSON.stringify(await ledger(ui)),
    /blob:|data:audio/,
    'Raw recordings and playback URLs may not persist',
  );
  await enterHub(ui);
}

async function practice(web, ui, captures) {
  await checkHub(web, ui, captures);
  await checkMeetingTasks(web, ui, captures);
  console.log('Verified home entry, draft resumption, meeting branches and the weekly goal.');
  await checkWritingTasks(web, ui, captures);
  await checkRetakes(web, ui, captures);
  console.log(
    'Verified writing revisions, per-attempt links, local recording and settings interruptions.',
  );
  await checkRecallTasks(web, ui, captures);
  console.log('Verified scheduled recall, expression transfer and numeric listening.');
  await openActivity(ui, 'clarify');
  await ui.input(wmField('question'), unfinished);
  await ui.click('[data-wl-back]');
  assert.ok((await ledger(ui)).drafts.clarify);
}

const recallAct = name => '[data-wl-action="' + name + '"]';

async function checkRecallTasks(web, ui, captures) {
  await openActivity(ui, 'spaced');
  assert.equal(await ui.count('[data-wl-state=empty]'), 1);
  await ui.click(recallAct('start-starter'));
  assert.equal(await ui.count('[data-wl-reference]'), 0, 'Recall should withhold the answer');
  await ui.click(recallAct('dont-know'));
  await ui.click('[data-wl-mark=hard]');
  await ui.click(recallAct('stop'));
  await ui.click(recallAct('finish'));
  await checkedReview(ui, 'spaced', []);
  assert.equal(
    Object.keys((await ledger(ui)).schedule).length,
    0,
    'Example cards should never alter the notebook schedule',
  );
  const phrase = await saveNotebookExpression(ui);
  await openActivity(ui, 'spaced');
  assert.ok(
    !(await ui.text('[data-wl-root]')).toLowerCase().includes(phrase.toLowerCase()),
    'Notebook phrase must be hidden before recall',
  );
  await ui.click(recallAct('check'));
  assert.ok(await ui.text('[data-wl-error]'), 'Require a recall attempt or explicit reveal');
  await ui.input('[name=attempt]', phrase);
  await ui.click(recallAct('check'));
  assert.equal(await ui.text('[data-wl-reference]'), phrase);
  await ui.click('[data-wl-mark=good]');
  await ui.click(recallAct('finish'));
  await checkedReview(ui, 'spaced', [phrase]);
  const schedule = (await ledger(ui)).schedule;
  const entries = Object.values(schedule);
  assert.ok(entries.length === 1 && entries[0].level > 0 && entries[0].due > Date.now());
  await ui.click('[data-wl-next=transfer]');
  const option = await ui.run(
    'document.querySelector("select[name=expression] optgroup option").value',
  );
  await ui.input('select[name=expression]', option);
  assert.equal(await ui.text('[data-wl-expression]'), phrase);
  await ui.click('input[name=recipient]');
  await ui.click('input[name=purpose]');
  await ui.click(recallAct('begin'));
  await ui.input('textarea[name=sentence]', 'Hi');
  await ui.click(recallAct('check'));
  assert.ok(await ui.text('[data-wl-error]'));
  const sentence =
    'Could you confirm the timeline for the new customer pilot before our planning meeting?';
  await ui.input('textarea[name=sentence]', sentence);
  await ui.click(recallAct('check'));
  if (await ui.count('input[name=variant]'))
    await ui.input('input[name=variant]', 'confirm the timeline');
  for (const name of ['meaning', 'tone', 'purpose'])
    await ui.click('input[name="check-' + name + '"]');
  await ui.click(recallAct('finish'));
  await checkedReview(ui, 'transfer', [phrase, sentence]);
  await enterHub(ui);
  await openActivity(ui, 'spaced');
  assert.equal(
    await ui.count('[data-wl-state=upcoming]'),
    1,
    'Future cards should stay out of the due queue',
  );
  await ui.click(recallAct('start-manual'));
  await ui.click(recallAct('dont-know'));
  await ui.click('[data-wl-mark=hard]');
  await ui.click(recallAct('finish'));
  assert.deepEqual(
    (await ledger(ui)).schedule,
    schedule,
    'Early manual review must leave the due date alone',
  );
  await enterHub(ui);
  const nextVisit = entries[0].due + 1000;
  await ui.run('window.realNow=Date.now;Date.now=()=>' + nextVisit + ';void 0');
  await openActivity(ui, 'spaced');
  assert.equal(
    await ui.count('[data-wl-mode=due]'),
    1,
    'Due notebook expression becomes available on the next visit',
  );
  await ui.click(recallAct('dont-know'));
  await ui.click('[data-wl-mark=hard]');
  await ui.click(recallAct('finish'));
  const next = Object.values((await ledger(ui)).schedule)[0];
  assert.ok(
    next.level < entries[0].level && next.due > nextVisit && next.due - nextVisit < 3600000,
    'A difficult expression returns sooner',
  );
  await ui.run('Date.now=window.realNow;void 0');
  await enterHub(ui);
  await checkPrecision(ui);
}

async function checkPrecision(ui) {
  // Repeat the same generated round to verify that each worked answer accepts
  // equivalent notation, and that discarding a draft does not save a result.
  await ui.run('window.savedRandom=Math.random;Math.random=()=>0.42;void 0');
  const references = [];
  for (const repeat of [false, true]) {
    await openActivity(ui, 'precision');
    for (let i = 0; i < 6; i++) {
      const kind = await ui.run('document.querySelector("[data-wl-kind]").dataset.wlKind');
      assert.equal(
        await ui.count('[data-wl-reference],[data-wl-transcript]'),
        0,
        'Conceal precise values during listening',
      );
      await ui.click(recallAct('transcript'));
      assert.ok((await ui.text('[data-wl-transcript]')).length > 20);
      if (i === 0) {
        await ui.input('input[name=answer]', 'not a number');
        await ui.click(recallAct('submit'));
        assert.ok(
          await ui.text('[data-wl-error]'),
          'Unreadable notation should prompt for correction',
        );
      }
      if (!repeat && i < 3 && kind !== 'time') {
        const invalid = kind === 'date' ? '2027-02-29' : 'USD 0.001';
        await ui.input('input[name=answer]', invalid);
        await ui.click(recallAct('submit'));
        assert.equal(await ui.count('[data-wl-result]'), 0, 'Retry invalid ' + kind + ' notation');
        assert.ok(await ui.text('[data-wl-error]'));
      }
      const input = repeat
        ? references[i]
        : { money: '$0.01', time: '23:59', date: '2040-01-01' }[kind];
      await ui.input('input[name=answer]', input);
      await ui.click(recallAct('submit'));
      assert.ok(await ui.text('[data-wl-worked]'), 'Explain the precise value');
      assert.equal(
        await ui.run('document.querySelector("[data-wl-result]").dataset.wlResult'),
        repeat ? 'match' : 'mismatch',
        kind + ' ' + input,
      );
      if (!repeat) {
        const key = (await ui.text('[data-wl-reference]')).split(' (')[0];
        references.push(kind === 'money' ? key.replaceAll(',', ' ') : key);
      }
      await ui.click(recallAct('next'));
    }
    if (!repeat) {
      await ui.click('[data-wl-back]');
      await ui.click('[data-wl-delete-draft=precision]');
      await ui.click('[data-wl-confirm]');
    }
  }
  await ui.run('Math.random=window.savedRandom;void 0');
  assert.equal(await ui.run('document.querySelector("[data-wl-matched]").dataset.wlMatched'), '6');
  await ui.click(recallAct('finish'));
  await checkedReview(ui, 'precision', []);
  await enterHub(ui);
}

async function responsive(web, ui, label, captures) {
  web.debugger.attach();
  try {
    for (const width of [1440, 900, 390]) {
      await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await ui.until('innerWidth===' + width, 'Viewport resize');
      await ui.run(
        'window.scrollTo(0,0);new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))',
      );
      assert.ok(
        await ui.run('document.documentElement.scrollWidth<=innerWidth+1'),
        'Horizontal overflow at ' + width + ' in ' + label,
      );
      const nameless =
        await ui.run(`Array.from(document.querySelectorAll('#page-content button,input:not([type=hidden]),textarea,select')).filter(el=>{
        if (!el.checkVisibility() || !el.closest('#page-content')) return false;
        const labelledBy=(el.getAttribute('aria-labelledby') || '').split(/\\s+/).map(id=>document.getElementById(id)?.textContent).join(' ');
        return !(el.getAttribute('aria-label') || labelledBy.trim() || [...(el.labels || [])].some(node=>node.textContent.trim()) ||
          (el.tagName==='BUTTON' && el.textContent.trim()) || el.title);
      }).map(el=>el.outerHTML.slice(0,100))`);
      assert.deepEqual(nameless, [], 'Controls without accessible names in ' + label);
      if (label === 'workplace-hub' && width === 390) {
        await checkCompactNavigation(ui);
      }
      if (label === 'workplace-home' && width !== 900) await checkGroupedMenus(web, ui);
      if (captures) {
        await ui.until(
          'Number(getComputedStyle(document.querySelector("#toast")).opacity)===0',
          'Transient toast',
        );
        const shot = await web.debugger.sendCommand('Page.captureScreenshot', {
          format: 'png',
          captureBeyondViewport: false,
        });
        fs.writeFileSync(
          path.join(captures, label + '-' + width + '.png'),
          Buffer.from(shot.data, 'base64'),
        );
      }
      if (label === 'workplace-hub' && width === 390) {
        await ui.click('[data-wl-jump=recall]');
        assert.equal(
          await ui.run('document.activeElement.closest("[data-wl-group]")?.dataset.wlGroup'),
          'recall',
          'Group jump should move keyboard focus',
        );
      }
    }
  } finally {
    await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
    web.debugger.detach();
  }
}

function child(stage, profile, captures) {
  return new Promise((resolve, reject) => {
    const processHandle = spawn(
      process.execPath,
      [__filename, '--workplace-stage', stage, profile, captures || ''],
      { stdio: 'inherit' },
    );
    processHandle.once('error', reject);
    processHandle.once('exit', (code, signal) =>
      code === 0 ? resolve() : reject(Error('Workplace ' + stage + ' failed: ' + (signal || code))),
    );
  });
}

async function main() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-workplace-'));
  isolate(path.join(root, 'supervisor'));
  const profile = path.join(root, 'learner');
  fs.mkdirSync(profile);
  const captures = process.env.CADENCE_WORKPLACE_CAPTURE
    ? fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-workplace-shots-'))
    : '';
  try {
    await app.whenReady();
    await child('practice', profile, captures);
    await child('reopen', profile, captures);
    const damaged = path.join(root, 'damaged-profile');
    fs.mkdirSync(damaged);
    await child('damaged', damaged, '');
    const library = path.join(root, 'library-profile');
    fs.mkdirSync(library);
    await child('library', library, captures);
    await child('library-reopen', library, '');
    console.log('Passed workplace training and cross-launch progress verification.');
    if (captures) console.log('Workplace screenshots: ' + captures);
  } finally {
    fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 });
  }
}

async function runStage(which, profile, captures) {
  delete process.env.OPENAI_API_KEY;
  isolate(profile);
  let unexpectedRequest = false;
  globalThis.fetch = async () => {
    unexpectedRequest = true;
    throw new Error('An offline exercise attempted an external request');
  };
  const ready = new Promise(resolve => {
    app.once('browser-window-created', (_, win) =>
      win.webContents.once('did-finish-load', () => resolve(win.webContents)),
    );
  });
  startMain();
  const web = await ready;
  await acknowledgeToday(web);
  const ui = controls(web);
  await ui.until(
    'document.querySelector("#page-content")?.innerText.length',
    'Home failed to render',
  );
  assert.equal(web.getURL(), 'cadence://studio/index.html');
  if (which === 'practice') await practice(web, ui, captures);
  else if (which === 'reopen') await reopen(web, ui, captures);
  else if (which === 'damaged') await checkBrokenStorage(web, ui);
  else if (which === 'library') await checkLibrary(web, ui, captures);
  else if (which === 'library-reopen') await reopenLibrary(ui);
  else throw Error('Unknown verification stage');
  assert.equal(unexpectedRequest, false, 'Training without a key should run offline');
}

const timeout = setTimeout(
  () => {
    console.error('Workplace verification timed out');
    app.exit(1);
  },
  stageIndex < 0 ? 240000 : 110000,
);
const task = stageIndex < 0 ? main() : runStage(...process.argv.slice(stageIndex + 1));
task.then(
  () => {
    clearTimeout(timeout);
    app.exit(0);
  },
  err => {
    console.error(err);
    app.exit(1);
  },
);
