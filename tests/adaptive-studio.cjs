// Two independent Electron launches share only an isolated, temporary learning profile.
// Pass --screenshots to save a capture of the populated learning center under the OS temp directory.
const assert = require('node:assert/strict');
const { primary, section, checkCurrent } = require('./grouped-navigation.cjs');
const acknowledgeToday = require('./acknowledge-today.cjs');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { app } = require('electron');
const checkCompactNavigation = require('./compact-navigation.cjs');

const phrases = [
  'My customer demo is called Project Harbor.',
  'The demo is on Thursday afternoon.',
  'I will invite the design team.',
];
const freeAnswers = [
  'What will you show during the demo?',
  'Who will join you on Thursday?',
  'What should the design team prepare for Project Harbor?',
];
const original = 'Yesterday I send the proposal.';
const correction = 'Yesterday I sent the proposal.';
const olderTurn = 'I manage the rollout last spring.';
const lessonTitle = '지난 업무 성과 설명하기';
const nextTitle = '고객에게 다음 일정 제안하기';
const dummyKey = 'sk-adaptive-smoke-dummy';
const calls = { free: [], coach: [], production: [] };
let fixtureError;

function useProfile(dir) {
  fs.mkdirSync(dir, { recursive: true });
  app.setPath('userData', dir);
  app.setPath('sessionData', dir);
  app.setPath('crashDumps', path.join(dir, 'crash'));
  app.setAppLogsPath(path.join(dir, 'logs'));
  app.commandLine.appendSwitch('disable-background-networking');
  app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
  app.commandLine.appendSwitch('mute-audio');
}

function learningResult(input) {
  if (input.observations.every(item => item.transcript === olderTurn)) {
    return { outcome: 'skip', changes: [], lesson: null };
  }
  const evidence =
    input.observations.find(item => item.transcript === correction) ||
    input.observations.find(item => item.transcript === original);
  assert.ok(evidence, 'Production should contain the learner’s actual attempted sentence');
  const followUp = evidence.transcript === correction;
  const quote = evidence.transcript;
  const exercise = {
    evidenceId: evidence.id,
    quote,
    reason: '최근 업무 보고에서 동사의 시제를 연습했어요.',
    focus: followUp ? '다음 일정 제안' : '지난 일의 시제',
    title: followUp ? nextTitle : lessonTitle,
    english: followUp ? 'Client next steps' : 'Reporting on yesterday',
    description: '고객에게 최근 보낸 제안서에 대해 이야기해요.',
    goal: followUp
      ? '처리한 업무에 이어 다음 일정을 제안하세요.'
      : '완료한 업무를 과거형으로 설명하세요.',
    role: followUp
      ? 'A customer asking about next steps'
      : 'A team lead asking about a completed proposal',
    opening: followUp
      ? 'Thanks for the proposal. When could we meet to discuss it?'
      : 'What did you send to the client yesterday?',
    category: '비즈니스',
    level: '중급',
    followups: ['When did the client receive it?', 'How would you follow up?'],
    phrases: [
      {
        text: 'I sent the proposal.',
        meaning: '제안서를 보냈어요.',
        example: correction,
        translation: '어제 제안서를 보냈어요.',
        cue: 'sent에 강세를 주세요.',
      },
    ],
  };
  return {
    outcome: followUp ? 'extend' : 'remediate',
    changes: [
      {
        id: 'past-tense',
        label: '과거형으로 업무 보고하기',
        summary: '지난 시점의 완료 동사를 연습했어요.',
        action: followUp ? 'resolve' : 'observe',
        evidenceId: evidence.id,
        quote,
      },
    ],
    lesson: exercise,
  };
}

function mockOpenAI() {
  // This replacement is installed before the real main process creates its API clients.
  globalThis.fetch = async (url, options) => {
    try {
      assert.equal(url, 'https://api.openai.com/v1/responses');
      assert.equal(options.headers.Authorization, 'Bearer ' + dummyKey);
      const body = JSON.parse(options.body);
      const input = JSON.parse(body.input);
      let result;
      switch (body.text.format.name) {
        case 'free_conversation_turn': {
          calls.free.push(input);
          const i = phrases.indexOf(input.learnerUtterance);
          assert.notEqual(i, -1, 'Unexpected free conversation input');
          result = {
            reply: freeAnswers[i],
            feedback: '날짜와 맥락을 분명하게 전달했어요.',
            expression: 'How about Thursday?',
            meaning: '목요일은 어때요?',
            memory: {
              topic: 'Project Harbor',
              facts: [{ key: 'fact-' + i, quote: phrases[i], replaces: '' }],
            },
          };
          break;
        }
        case 'conversation_turn':
          calls.coach.push(input);
          result = {
            reply: 'What will you do next?',
            feedback:
              input.learnerUtterance === original
                ? '지난 일을 말할 때에는 send를 sent로 바꿔 보세요.'
                : 'sent로 완료한 일을 정확히 말했어요.',
            expression: 'I sent the proposal.',
            meaning: '제안서를 보냈어요.',
          };
          break;
        case 'adaptive_lesson':
          calls.production.push(input);
          result = learningResult(input);
          break;
        default:
          throw Error('Unexpected response schema: ' + body.text.format.name);
      }
      return Response.json({
        status: 'completed',
        usage: {
          input_tokens: 500,
          output_tokens: 350,
          input_tokens_details: { cached_tokens: 0 },
        },
        output: [
          { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(result) }] },
        ],
      });
    } catch (error) {
      fixtureError = error;
      throw error;
    }
  };
}

function controls(web) {
  const run = code => web.executeJavaScript(code, true);
  const selector = query => 'document.querySelector(' + JSON.stringify(query) + ')';
  async function until(check, description) {
    const deadline = Date.now() + 15000;
    let value;
    while (!(value = await run(check))) {
      if (fixtureError) throw fixtureError;
      if (Date.now() > deadline) {
        const notice = await run(
          'document.querySelector(".sp-notice, [role=alert]")?.textContent || document.body.innerText.slice(-600)',
        );
        throw Error(description + ' — ' + notice);
      }
      await new Promise(resolve => setTimeout(resolve, 60));
    }
    return value;
  }
  async function click(query) {
    const target =
      'Array.from(document.querySelectorAll(' +
      JSON.stringify(query) +
      ')).find(el => el.checkVisibility() && !el.disabled)';
    await until('Boolean(' + target + ')', 'No visible enabled control ' + query);
    await run(target + '.click()');
  }
  async function say(text, response) {
    await click('[data-act="type"]');
    await run(`{ const field = document.querySelector('#sp-typed'); field.value = ${JSON.stringify(text)};
      field.dispatchEvent(new Event('input',{bubbles:true})); field.form.requestSubmit(); }`);
    await until(
      `document.querySelector('.sp-msg:last-child .sp-bubble')?.textContent.includes(${JSON.stringify(response)})`,
      'Expected the conversation partner to reply',
    );
  }
  async function openForm(id) {
    const form = selector('#' + id);
    await until('!!' + form, 'Missing form ' + id);
    await run(
      `{const form = ${form}; const detail = form.closest('details:not([open])'); detail?.querySelector('summary').click();}`,
    );
    await until(form + '.getClientRects().length > 0', 'Settings form is not accessible: ' + id);
  }
  async function budget(dollars) {
    await openForm('production-form');
    await run(`{document.querySelector('#production-enabled').checked = true;
      document.querySelector('#production-budget').value = ${JSON.stringify(String(dollars))};
      document.querySelector('#production-form').requestSubmit();}`);
    await until(
      `window.cadence.getAdaptive().then(s => s.enabled && s.monthlyBudgetUsd === ${dollars})`,
      'Budget change did not persist',
    );
  }
  return { run, until, click, say, budget, openForm };
}

async function seed(ui, web, screenshots) {
  await ui.until(
    '!!document.querySelector("[data-start=weekly-update]")',
    'Home did not display the original meeting',
  );
  await ui.click('[data-action="save-daily"]');
  await ui.click('[data-action="settings"]');
  await ui.run(
    'document.querySelector("#voice").checked=false; document.querySelector("dialog form").requestSubmit()',
  );
  await ui.click(primary('learning'));
  assert.equal(
    (await ui.run('window.cadence.getAdaptive()')).enabled,
    false,
    'Paid production must begin disabled',
  );
  if (screenshots) await captureLearning(ui, web, screenshots, true);
  await ui.openForm('memory-form');
  await ui.run(
    'document.querySelector("#recent-limit").value="2"; document.querySelector("#topic-limit").value="3"; document.querySelector("#memory-form").requestSubmit()',
  );
  await ui.until(
    'window.cadence.getFreeMemory().then(s=>s.recentLimit===2 && s.topicLimit===3)',
    'The learner’s memory limits did not persist',
  );
  await ui.click('[data-start="free-chat"]');
  await ui.until(
    'document.querySelector(".sp-mode")?.textContent.includes("AI")',
    'Free chat did not open without a budget',
  );
  await ui.say(phrases[0], freeAnswers[0]);
  await ui.click(section('free'));
  assert.ok(
    await ui.run(
      'document.querySelector(".sp-log")?.innerText.includes(' +
        JSON.stringify(freeAnswers[0]) +
        ')',
    ),
    'Reselecting free conversation keeps the current exchange on screen',
  );
  await ui.say(phrases[1], freeAnswers[1]);
  assert.deepEqual(
    calls.free[1].recent.map(turn => [turn.user, turn.assistant]),
    [[phrases[0], freeAnswers[0]]],
  );
  await ui.click('[data-act="end"]');
  assert.equal(
    calls.production.length,
    0,
    'Free chat does not require or trigger a production budget',
  );
  // Previous app versions stored corrections in the history without adaptive observation IDs.
  const legacy = {
    id: 'prior-session',
    scenarioId: 'job-interview',
    title: '영어 면접',
    date: '2026-10-10T12:00:00Z',
    turns: 1,
    history: [
      { role: 'user', content: olderTurn, feedback: '지난봄의 업무이므로 managed를 쓰세요.' },
    ],
  };
  await ui.run(`{const key='cadence:studio:v1'; const state=JSON.parse(localStorage.getItem(key));
    state.sessions.push(${JSON.stringify(legacy)}); localStorage.setItem(key,JSON.stringify(state));}`);
}

async function captureLearning(ui, web, folder, empty = false) {
  await ui.until(
    'getComputedStyle(document.querySelector("#toast")).opacity === "0"',
    'A transient notification did not clear',
  );
  web.debugger.attach('1.3');
  try {
    for (const [width, height] of empty
      ? [[390, 844]]
      : [
          [1440, 900],
          [900, 840],
          [390, 844],
        ]) {
      await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await ui.run(
        'new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))',
      );
      assert.ok(
        await ui.run('document.documentElement.scrollWidth <= innerWidth'),
        'Learning screen overflows at ' + width + ' pixels',
      );
      if (width === 390) {
        await checkCompactNavigation(ui);
        const chatReceivesInput = await ui.run(`(() => {
          const button = document.querySelector('[data-start="free-chat"]');
          const {left, top, width, height} = button.getBoundingClientRect();
          return button.contains(document.elementFromPoint(left + width / 2, top + height / 2));
        })()`);
        assert.equal(
          chatReceivesInput,
          true,
          'The free-chat button can be reached on the narrow learning screen',
        );
      }
      const { data } = await web.debugger.sendCommand('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: false,
      });
      fs.writeFileSync(
        path.join(folder, (empty ? 'learning-empty-' : 'learning-') + width + '.png'),
        Buffer.from(data, 'base64'),
      );
    }
  } finally {
    await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
    web.debugger.detach();
  }
}

async function reopened(ui, web, screenshots) {
  await ui.click(primary('learning'));
  await ui.click(section('notebook'));
  await ui.click('[data-action="flip"]');
  assert.ok(
    await ui.run('!!document.querySelector(".review-meaning")?.textContent'),
    'The existing expression notebook survives a full restart',
  );
  await ui.click(primary('learning'));
  await ui.click('[data-start="free-chat"]');
  await ui.until(
    'document.querySelector(".sp-mode")?.textContent.includes("AI")',
    'Free chat did not reopen',
  );
  await ui.say(phrases[2], freeAnswers[2]);
  assert.deepEqual(
    calls.free[0].recent.map(turn => [turn.user, turn.assistant]),
    [
      [phrases[0], freeAnswers[0]],
      [phrases[1], freeAnswers[1]],
    ],
    'Both complete prior turns survive an Electron restart',
  );
  assert.match(
    JSON.stringify(calls.free[0].topics),
    /Project Harbor/,
    'The remembered topic reaches the new conversation',
  );
  const memory = await ui.run('window.cadence.getFreeMemory()');
  assert.deepEqual(
    memory.recent.map(turn => turn.user),
    phrases.slice(1),
    'Eviction trims to two complete recent turns',
  );
  assert.ok(
    memory.topics.some(topic => topic.summary.includes('Project Harbor')),
    'Important topic facts outlive the oldest recent dialogue',
  );
  await ui.click('[data-act="end"]');
  await ui.click(primary('learning'));
  await ui.budget(0.01);
  await ui.click(primary('explore'));
  await ui.click('[data-start="weekly-update"]');
  await ui.until(
    'document.querySelector(".sp-mode")?.textContent.includes("AI")',
    'Meeting did not initialize',
  );
  await ui.say(original, 'What will you do next?');
  await ui.click('[data-act="end"]');
  await ui.click(primary('learning'));
  await ui.until(
    'window.cadence.getAdaptive().then(s => s.status === "budget" && s.queued > 0)',
    'Small budget must keep the observation queued',
  );
  assert.equal(
    calls.production.length,
    0,
    'Insufficient headroom must prevent any production API request',
  );
  await ui.budget(1);
  const readLessons = 'window.cadence.getAdaptive().then(s => s.lessons)';
  const first = await ui.until(
    readLessons + `.then(ls=>ls.find(l=>l.title===${JSON.stringify(lessonTitle)}))`,
    'Increasing the monthly budget should resume automatic production',
  );
  const beforePractice = await ui.run('window.cadence.getAdaptive()');
  assert.equal(
    beforePractice.weaknesses.find(w => w.id === 'past-tense')?.status,
    'active',
    'The observed issue appears in the learning profile',
  );
  const start = id => '[data-start="' + id + '"]';
  await ui.until(
    '!!document.querySelector(' + JSON.stringify(start(first.id)) + ')',
    'Generated lesson is missing from the normal learning screen',
  );
  if (screenshots) await captureLearning(ui, web, screenshots);
  await ui.click(start(first.id));
  await checkCurrent(web, 'learning', 'learning');
  await ui.until(
    `document.querySelector('.sp-intro h1')?.textContent.includes(${JSON.stringify(lessonTitle)})`,
    'Generated lesson did not open for practice',
  );
  await ui.say(correction, 'What will you do next?');
  await ui.click('[data-act="end"]');
  await ui.click(primary('learning'));
  const next = await ui.until(
    readLessons + `.then(ls=>ls.find(l=>l.title===${JSON.stringify(nextTitle)}))`,
    'Practice feedback did not lead to a follow-up lesson',
  );
  assert.notEqual(first.id, next.id);
  assert.equal(
    calls.production.length,
    2,
    'Distinct observations generate a lesson and its follow-up exactly once',
  );
  assert.ok(
    calls.production.every(
      job => !job.observations.some(item => [...phrases, olderTurn].includes(item.transcript)),
    ),
    'Neither prior free conversation nor legacy corrections are silently included in production',
  );
  assert.ok(
    calls.production[1].observations.some(
      item => item.scenarioId === first.id && item.transcript === correction,
    ),
    'The follow-up is grounded in a new attempt at the generated lesson',
  );
  assert.ok(
    calls.production[1].recentLessons.some(lesson => lesson.id === first.id),
    'The next job sees the lesson that was practiced',
  );
  const state = await ui.run('window.cadence.getAdaptive()');
  assert.equal(
    state.weaknesses.find(w => w.id === 'past-tense')?.status,
    'resolved',
    'The corrected attempt updates the same learning issue',
  );
  assert.ok(
    state.spentUsd > 0 && state.spentUsd <= state.monthlyBudgetUsd && state.reservedUsd === 0,
    'Background usage is settled and stays inside the limit',
  );
  await ui.click(section('history'));
  assert.ok(
    await ui.run('document.body.textContent.includes(' + JSON.stringify(lessonTitle) + ')'),
    'Generated practice appears in history',
  );
  await ui.click(primary('learning'));
  await ui.click('[data-action="import-corrections"]');
  await ui.until(
    `window.cadence.getAdaptive().then(s=>s.status==="ready" && s.spentUsd>${state.spentUsd})`,
    'Explicitly imported feedback was not processed',
  );
  assert.deepEqual(
    calls.production[2]?.observations.map(item => item.transcript),
    [olderTurn],
    'Explicit import transfers the prior-version correction without regenerating recent evidence',
  );
}

const stageFlag = process.argv.indexOf('--adaptive-stage');
if (stageFlag < 0) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-adaptive-'));
  const capture = process.argv.includes('--screenshots')
    ? fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-learning-capture-'))
    : '';
  useProfile(path.join(root, 'supervisor'));
  async function sequentialLaunches() {
    for (const stage of ['seed', 'reopen']) {
      const child = spawn(
        process.execPath,
        [__filename, '--adaptive-stage', stage, path.join(root, 'learner'), capture],
        { stdio: 'inherit' },
      );
      const code = await new Promise((resolve, reject) => {
        child.once('error', reject);
        child.once('exit', (code, signal) =>
          signal ? reject(Error('Electron exited on ' + signal)) : resolve(code),
        );
      });
      assert.equal(code, 0, 'Electron failed in stage ' + stage);
    }
    console.log(
      'Passed cross-launch free memory, budget boundaries and adaptive practice feedback.',
    );
    if (capture) console.log('Learning center screenshots: ' + capture);
  }
  app
    .whenReady()
    .then(sequentialLaunches)
    .then(() => {
      fs.rmSync(root, { recursive: true, force: true });
      app.exit(0);
    })
    .catch(error => {
      console.error(error);
      app.exit(1);
    });
} else {
  const [stage, profile, screenshots] = process.argv.slice(stageFlag + 1);
  useProfile(profile);
  process.env.OPENAI_API_KEY = dummyKey;
  mockOpenAI();
  const timeout = setTimeout(() => {
    console.error('Electron smoke test timed out:', stage);
    app.exit(1);
  }, 70000);
  app.once('browser-window-created', (_, win) =>
    win.webContents.once('did-finish-load', async () => {
      try {
        const ui = controls(win.webContents);
        await acknowledgeToday(win.webContents);
        if (stage === 'seed') await seed(ui, win.webContents, screenshots);
        else await reopened(ui, win.webContents, screenshots);
        if (fixtureError) throw fixtureError;
        clearTimeout(timeout);
        app.exit(0);
      } catch (error) {
        console.error(error);
        app.exit(1);
      }
    }),
  );
  require('../electron/main.cjs');
}
