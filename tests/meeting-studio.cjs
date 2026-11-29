// Exercise two real app launches with the same isolated profile. Only outbound OpenAI
// responses, microphone input, and window visibility are controlled by this fixture.
const assert = require('node:assert/strict');
const { primary, section, checkCurrent } = require('./grouped-navigation.cjs');
const acknowledgeToday = require('./acknowledge-today.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const Module = require('node:module');
const electron = require('electron');
const { app, BrowserWindow } = electron;

const source = path.resolve(process.env.CADENCE_TEST_APP_SOURCE || path.join(__dirname, '..'));
const stage = process.argv.indexOf('--meeting-stage');
const testKey = 'sk-meeting-smoke-fixture';
const localAttempt = 'Could we agree on the next step?';
const written =
  'Hi team, testing turned up duplicate bookings. Could we postpone Friday’s release until next Tuesday?';
const recorded =
  'Friday was our go-live date, but the reservations are not coming through correctly.';
const coaching = {
  reply: 'Thanks for the update. What decision do you need from us?',
  feedback:
    '금요일 일정을 다른 말로 잘 전달했어요. 한 예약이 두 번 잡힌다는 점을 구체화하고 일정 변경에 동의를 구해 보세요.',
  expression: 'agree on a next step',
  meaning: '다음 단계에 합의하다',
  revision: 'We were due to go live on Friday, but reservations aren’t being processed correctly.',
  coverage: ['covered', 'partial', 'missing'],
};

function useProfile(dir) {
  app.setPath('userData', dir);
  app.setPath('sessionData', dir);
  app.setAppLogsPath(path.join(dir, 'logs'));
  app.setPath('crashDumps', path.join(dir, 'crashes'));
  if (process.platform === 'darwin') app.setActivationPolicy('prohibited');
  app.commandLine.appendSwitch('mute-audio');
  app.commandLine.appendSwitch('disable-background-networking');
  app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
  app.commandLine.appendSwitch('use-fake-device-for-media-stream');
}

function startHiddenMain() {
  const original = Module._load;
  const entry = path.join(source, 'electron', 'main.cjs');
  const testElectron = Object.create(electron);
  Object.defineProperty(testElectron, 'BrowserWindow', {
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
  Module._load = function (request, parent, ...args) {
    if (request === 'electron' && parent?.filename === entry) return testElectron;
    return original.call(this, request, parent, ...args);
  };
  try {
    require(entry);
  } finally {
    Module._load = original;
  }
}

function criteria(mode, audio) {
  const ids =
    mode === 'writing'
      ? ['task', 'cohesion', 'lexical', 'grammar']
      : ['fluency', 'lexical', 'grammar', 'pronunciation'];
  const evidence = {
    task: '출시일과 중복 예약 문제를 설명하고, 화요일로 미뤄도 되는지 팀에 물었어요.',
    cohesion: '문제 설명에서 일정 변경 요청으로 이어져 팀이 다음 행동을 파악하기 쉬워요.',
    fluency: '첫 절은 한 번에 이어 말했고, 문제를 소개하는 절 앞에서 잠깐 멈췄어요.',
    lexical:
      mode === 'writing'
        ? 'duplicate bookings와 postpone을 써서 문제와 요청을 정확하게 표현했어요.'
        : 'go-live date로 출시일을 설명했어요. 예약 문제를 더 구체적으로 표현할 수 있어요.',
    grammar:
      mode === 'writing'
        ? 'Could we postpone … until …?으로 정중한 요청을 만들었어요.'
        : '과거의 계획과 현재의 문제를 한 문장에서 구분했어요.',
    pronunciation: 'Friday에 준 강세가 날짜를 분명하게 들리게 했어요.',
  };
  const tips = {
    task: '새 일정이 필요한 이유도 한 문장으로 덧붙여 보세요.',
    cohesion: '문제의 영향을 한 문장으로 이어 주면 제안의 흐름이 더 분명해져요.',
    fluency: '접속사 뒤의 짧은 구를 한 호흡으로 이어 보세요.',
    lexical: '결함의 영향을 설명할 때 a single booking goes through twice로 풀어 보세요.',
    grammar: '이유를 덧붙이는 절과 짧은 요청 문장을 함께 써 보세요.',
    pronunciation: '두 절을 나눠 읽고 각 절에서 전달할 핵심 단어를 강조해 보세요.',
  };
  return ids.map((id, i) => ({
    id,
    band:
      mode === 'speaking' && !audio && ['fluency', 'pronunciation'].includes(id)
        ? null
        : [6, 7, 6, 7][i],
    evidence: evidence[id],
    tip: tips[id],
  }));
}

function mockOpenAI(calls) {
  globalThis.fetch = async (url, request) => {
    try {
      calls.requests++;
      assert.equal(request.headers.Authorization, 'Bearer ' + testKey);
      if (url === 'https://api.openai.com/v1/audio/transcriptions') {
        const file = request.body.get('file');
        assert.ok(file.size > 44 && file.type.startsWith('audio/'));
        calls.speech++;
        return Response.json({ text: recorded });
      }
      const body = JSON.parse(request.body);
      if (url === 'https://api.openai.com/v1/chat/completions') {
        const items = body.messages.find(item => item.role === 'user').content;
        const audio = items.find(item => item.type === 'input_audio').input_audio;
        assert.equal(audio.format, 'wav');
        assert.equal(Buffer.from(audio.data, 'base64').toString('ascii', 0, 4), 'RIFF');
        assert.ok(items.some(item => item.type === 'text' && item.text.includes(recorded)));
        calls.audio++;
        if (calls.failAudio) return new Response('', { status: 503 });
        const data = { ...coaching, criteria: criteria('speaking', true) };
        return Response.json({
          choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(data) } }],
        });
      }
      assert.equal(url, 'https://api.openai.com/v1/responses');
      assert.equal(body.text.format.strict, true);
      assert.ok(body.text.format.schema.required.includes('criteria'));
      const input = JSON.parse(body.input);
      assert.equal(body.text.format.name, 'ielts_' + input.mode + '_attempt');
      assert.ok(!body.input.includes('input_audio'));
      calls.grades.push(input);
      if (input.mode === 'writing' && calls.waitForWriting) await calls.waitForWriting;
      if (input.mode === 'speaking' && calls.textSpeakingFailures++ === 0)
        return new Response('', { status: 503 });
      const answer = { ...coaching, criteria: criteria(input.mode, false) };
      if (input.mode === 'writing')
        Object.assign(answer, {
          coverage: ['covered', 'covered', 'covered'],
          feedback:
            '중복 예약과 새 출시일을 분명하게 전달했어요. 첫 문장에 문제가 고객에게 미치는 영향을 덧붙여 보세요.',
          revision:
            'Hi team, our final tests uncovered duplicate bookings. Could we move Friday’s release to next Tuesday?',
        });
      return Response.json({
        status: 'completed',
        output: [{ content: [{ type: 'output_text', text: JSON.stringify(answer) }] }],
      });
    } catch (e) {
      calls.fixtureError = e;
      throw e;
    }
  };
}

function controls(web) {
  const run = expr => web.executeJavaScript(expr, true);
  const query = selector => 'document.querySelector(' + JSON.stringify(selector) + ')';
  const wait = async (expr, description) => {
    const end = Date.now() + 12000;
    do {
      const result = await run(expr);
      if (result) return result;
      await new Promise(resolve => setTimeout(resolve, 40));
    } while (Date.now() < end);
    const notice = await run('document.querySelector(".sp-notice")?.textContent');
    throw Error(description + (notice ? ' — ' + notice : ''));
  };
  const click = async selector => {
    const target =
      'Array.from(document.querySelectorAll(' +
      JSON.stringify(selector) +
      ')).find(el => el.checkVisibility() && !el.disabled)';
    await wait('Boolean(' + target + ')', 'Expected visible enabled ' + selector);
    return run(target + '.click()');
  };
  const text = selector => run(query(selector) + '?.innerText || ""');
  return { run, query, wait, click, text };
}

async function capture(web, ui, name, folder) {
  await web.debugger.attach();
  try {
    for (const width of [1440, 900, 390]) {
      await web.debugger.sendCommand('Emulation.setDeviceMetricsOverride', {
        width,
        height: 900,
        deviceScaleFactor: 1,
        mobile: false,
      });
      await ui.wait('innerWidth === ' + width, 'Viewport was not resized');
      await ui.run('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))');
      assert.ok(
        await ui.run('document.documentElement.scrollWidth <= innerWidth + 1'),
        'Horizontal overflow at ' + width,
      );
      if (name.endsWith('review')) {
        const reachable = await ui.run(
          '(()=>{const last=document.querySelector("[data-act=repeat-brief]");last.scrollIntoView({block:"center"});const y=last.getBoundingClientRect().top;window.scrollTo(0,0);return y>=0&&y<innerHeight})()',
        );
        assert.ok(reachable, 'Review should scroll through every criterion to the retry action');
      }
      if (folder) {
        await ui.wait(
          'Number(getComputedStyle(document.querySelector("#toast")).opacity) === 0',
          'Transient toast has not cleared',
        );
        await ui.run('window.scrollTo(0,0)');
        await ui.run('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))');
        const { data } = await web.debugger.sendCommand('Page.captureScreenshot', {
          format: 'png',
          captureBeyondViewport: false,
        });
        fs.writeFileSync(
          path.join(folder, name + '-' + width + '.png'),
          Buffer.from(data, 'base64'),
        );
      }
    }
  } finally {
    await web.debugger.sendCommand('Emulation.clearDeviceMetricsOverride');
    web.debugger.detach();
  }
}

const modeButton = mode => '[data-act="mode-' + mode + '"]';

async function activateByKeyboard(web, ui, selector) {
  web.debugger.attach();
  try {
    await web.debugger.sendCommand('Emulation.setFocusEmulationEnabled', { enabled: true });
    await ui.run(ui.query(selector) + '.focus()');
    const enter = {
      key: 'Enter',
      code: 'Enter',
      windowsVirtualKeyCode: 13,
      nativeVirtualKeyCode: 13,
    };
    await web.debugger.sendCommand('Input.dispatchKeyEvent', {
      type: 'keyDown',
      text: '\r',
      unmodifiedText: '\r',
      ...enter,
    });
    await web.debugger.sendCommand('Input.dispatchKeyEvent', { type: 'keyUp', ...enter });
  } finally {
    web.debugger.detach();
  }
}

async function draft(ui, value) {
  await ui.wait(
    'document.querySelector("#sp-typed")?.checkVisibility()',
    'Writing did not provide a visible textarea',
  );
  await ui.run(
    '(()=>{const el=document.querySelector("#sp-typed");el.value=' +
      JSON.stringify(value) +
      ';el.dispatchEvent(new Event("input",{bubbles:true}))})()',
  );
}

async function record(ui) {
  await ui.click('[data-act="record"]');
  await ui.wait(
    '/^\\d+:0[2-9]$/.test(document.querySelector(".sp-clock")?.textContent)',
    'Synthetic microphone did not start',
  );
  await ui.click(section('meeting'));
  assert.ok(
    await ui.run('document.querySelector(\'[data-act="stop"]\')?.checkVisibility()'),
    'Reselecting the meeting section keeps the active recording',
  );
  await ui.click('[data-act="stop"]');
}

async function checkReview(ui, mode) {
  await ui.wait(
    'document.querySelector(".sp-meeting-review") && document.querySelector("h1")?.textContent.includes(' +
      JSON.stringify((mode === 'speaking' ? 'Speaking' : 'Writing') + ' 리뷰') +
      ')',
    'Expected separate ' + mode + ' review',
  );
  assert.ok(
    await ui.run('document.activeElement === document.querySelector("h1") && window.scrollY < 5'),
    'A fresh review should start at the heading after submission',
  );
  assert.equal(
    await ui.run('!!document.querySelector(".mt-brief,.sp-composer,[data-act=mode-writing]")'),
    false,
    'Review should replace the entry form and prompt',
  );
}

const records = ui =>
  ui.run(
    'JSON.parse(localStorage.getItem("cadence:studio:v1")).sessions.filter(x=>x.meetingReview)',
  );

async function assertStored(ui, mode, count, resultType) {
  const saved = await records(ui);
  assert.equal(
    saved.length,
    count,
    'Every submission should save exactly once even before leaving its review',
  );
  const review = saved[0].meetingReview;
  assert.equal(review.mode, mode);
  const rubric = review.result?.rubric;
  if (resultType === 'offline') {
    assert.ok(!rubric);
    return;
  }
  const full = resultType === 'full';
  assert.equal(rubric.mode, mode);
  assert.equal(rubric.version, 'ielts-practice-v1');
  assert.equal(rubric.overall, full ? 6.5 : null);
  const expected = criteria(mode, full);
  assert.deepEqual(
    rubric.criteria.map(v => [v.id, v.band]),
    expected.map(v => [v.id, v.band]),
  );
  const view = await ui.text('main');
  for (const row of rubric.criteria)
    assert.ok(view.includes(row.evidence), 'Missing rubric evidence for ' + row.id);
  assert.equal(
    JSON.stringify(review).includes('blob:'),
    false,
    'History must not contain temporary sound URLs',
  );
}

async function exercise(win, calls, profile, captureFolder) {
  const web = win.webContents,
    ui = controls(web);
  const meeting = '[data-nav="meeting"]';
  await ui.click('[data-action="settings"]');
  await ui.run(
    'document.querySelector("#voice").checked=false; document.querySelector("dialog form").requestSubmit()',
  );
  await ui.wait('!document.querySelector("dialog[open]")', 'Settings did not close');
  await ui.click(primary('learning'));
  await ui.wait(
    'document.querySelector("#production-enabled") && !document.querySelector("#production-form [type=submit]").disabled',
    'Production settings did not initialize',
  );
  await ui.click('#production-enabled');
  await ui.run('document.querySelector("#production-form").requestSubmit()');
  await ui.wait(
    'window.cadence.getAdaptive().then(state=>state.enabled && state.monthlyBudgetUsd===0)',
    'No-spend production setup failed',
  );
  await ui.click('[data-nav="home"]');
  await ui.click(meeting);
  await ui.wait(
    'document.querySelector(".mt-brief") && document.querySelector(".sp-mode")?.textContent.includes("가이드")',
    'Offline brief did not open',
  );
  const all = await ui.run('import("cadence://studio/meeting-data.js").then(m=>m.meetingBriefs)');
  const before = await ui.text('.mt-brief');
  const scenario = all.find(s => before.includes(s.brief.paragraph));
  assert.ok(scenario, 'A complete Korean briefing paragraph should be visible');
  assert.equal(scenario.id, 'brief-release', 'The fixture practices Friday’s planned release');
  assert.ok(
    scenario.brief.terms.every(t => before.includes(t.ko) && !before.includes(t.en)),
    'Show concepts before their English hints',
  );
  assert.ok(!(await ui.text('main')).includes(scenario.brief.sample));
  await capture(web, ui, 'speaking-prompt', captureFolder);
  const hint = await ui.run(
    'document.querySelector(".mt-brief details summary") ? ".mt-brief details summary" : "[data-act=brief-hints]"',
  );
  await ui.click(hint);
  const hints = await ui.text('.mt-brief');
  for (const term of scenario.brief.terms)
    assert.ok(hints.includes(term.en), 'The expanded hint should show ' + term.en);
  assert.ok(!(await ui.text('main')).includes(scenario.brief.sample));
  assert.equal(
    await ui.run('!!document.querySelector("#sp-typed")'),
    false,
    'Speaking should not allow a typed answer',
  );
  await activateByKeyboard(web, ui, modeButton('writing'));
  await draft(ui, localAttempt);
  assert.equal(
    await ui.run('!!document.querySelector("[data-act=record],[data-act=upload]")'),
    false,
    'Writing has no microphone or file selection',
  );
  assert.ok(/7/.test(await ui.text('[data-word-count]')), 'Display current word count');
  await ui.run(
    '(()=>{let prompted=false;const prev=window.confirm;window.confirm=()=>{prompted=true;return false};' +
      'try{document.querySelector("[data-act=mode-speaking]").click()}finally{window.confirm=prev}' +
      'if(!prompted||document.querySelector("#sp-typed")?.value!==' +
      JSON.stringify(localAttempt) +
      ') throw Error("Draft changed")})()',
  );
  await ui.run('document.querySelector(".sp-form").requestSubmit()');
  await checkReview(ui, 'writing');
  const guideResult = await ui.text('.mt-feedback');
  for (const point of scenario.brief.points) assert.ok(guideResult.includes(point));
  await ui.click('.mt-feedback input[type=checkbox]');
  await ui.click('.mt-feedback details summary');
  assert.ok((await ui.text('.mt-feedback')).includes(scenario.brief.sample));
  await assertStored(ui, 'writing', 1, 'offline');
  assert.equal(calls.requests, 0);
  assert.equal((await ui.run('window.cadence.getAdaptive()')).queued, 0);
  await ui.click('[data-act="repeat-brief"]');
  assert.ok((await ui.text('.mt-brief')).includes(scenario.brief.paragraph));
  assert.ok(!(await ui.text('main')).includes(scenario.brief.sample));

  process.env.OPENAI_API_KEY = testKey;
  await ui.run('window.dispatchEvent(new Event("cadence:settings-changed"))');
  await ui.wait(
    'document.querySelector(".sp-mode")?.textContent.includes("AI")',
    'Settings did not enable AI',
  );
  await draft(ui, written);
  await capture(web, ui, 'writing-prompt', captureFolder);
  await ui.run('document.querySelector(".sp-form").requestSubmit()');
  await checkReview(ui, 'writing');
  await assertStored(ui, 'writing', 2, 'full');
  assert.equal(calls.speech, 0);
  assert.equal(calls.audio, 0);
  assert.equal(calls.grades[0].learnerUtterance, written);
  assert.equal(calls.grades[0].mode, 'writing');
  await capture(web, ui, 'writing-review', captureFolder);

  await ui.click('[data-act=other-mode]');
  await ui.wait('document.querySelector("#rubric-audio")', 'Missing audio consent');
  assert.equal(await ui.run('document.querySelector("#rubric-audio").checked'), false);
  await record(ui);
  await ui.click('[data-act="retry"]');
  await checkReview(ui, 'speaking');
  await assertStored(ui, 'speaking', 3, 'partial');
  assert.equal(calls.speech, 1, 'A failed grade must reuse the original Whisper result');
  assert.equal(
    calls.audio,
    0,
    'Unchecked consent must not forward sound to a second provider endpoint',
  );
  assert.equal(calls.grades.length, 3);
  const attempt = calls.grades.at(-1);
  assert.deepEqual(attempt, calls.grades.at(-2));
  assert.equal(attempt.learnerUtterance, recorded);
  assert.deepEqual(attempt.history, []);
  assert.deepEqual(attempt.scenario.brief.points, scenario.brief.points);
  assert.equal(attempt.scenario.brief.paragraph, scenario.brief.paragraph);
  assert.deepEqual(
    await ui.run(
      'Array.from(document.querySelectorAll(".mt-feedback [data-status]"),el=>el.dataset.status)',
    ),
    coaching.coverage,
  );
  await ui.click('[data-act="repeat-brief"]');
  await ui.click('#rubric-audio');
  await record(ui);
  await checkReview(ui, 'speaking');
  await assertStored(ui, 'speaking', 4, 'full');
  assert.equal(calls.speech, 2);
  assert.equal(calls.audio, 1);
  assert.equal(
    calls.grades.length,
    3,
    'Full recording assessment should be a single additional grading call',
  );
  await capture(web, ui, 'speaking-review', captureFolder);

  await ui.click('[data-act="repeat-brief"]');
  if (!(await ui.run('document.querySelector("#rubric-audio").checked')))
    await ui.click('#rubric-audio');
  calls.failAudio = true;
  await record(ui);
  await ui.click('[data-act="retry-transcript"]');
  await checkReview(ui, 'speaking');
  await assertStored(ui, 'speaking', 5, 'partial');
  assert.equal(calls.speech, 3);
  assert.equal(calls.audio, 2);
  assert.equal(calls.grades.length, 4);
  await ui.wait(
    'window.cadence.getAdaptive().then(state=>state.queued===4 && state.spentUsd===0)',
    'Only completed online grades should be counted',
  );
  await ui.click('[data-act="next-brief"]');
  await ui.wait(
    'document.querySelector(".mt-brief") && !document.querySelector(".mt-feedback")',
    'Next brief inherited previous assessment',
  );
  const remaining = all.filter(card => card.id !== scenario.id);
  for (const card of remaining) {
    const prompt = await ui.text('.mt-brief');
    assert.ok(prompt.includes(card.brief.paragraph), 'Unexpected next situation: ' + card.id);
    assert.ok(
      !(await ui.text('main')).includes(card.brief.sample),
      'New situation exposed its answer',
    );
    await ui.click('[data-act="next-brief"]');
  }
  assert.ok(
    (await ui.text('.mt-brief')).includes(scenario.brief.paragraph),
    'Situation rotation should wrap after a complete set',
  );
  await ui.click(primary('learning'));
  await ui.click(section('history'));
  await ui.click('[data-action="expand"]');
  assert.ok((await ui.text('.review-record-detail')).includes('Speaking'));
  assert.equal((await records(ui)).length, 5);
  const personalized = {
    ...scenario,
    id: 'adaptive-' + randomUUID(),
    title: '다음 점검 일정 합의',
    english: 'Reschedule an inspection',
    description: '팀과 장비 점검 일정을 다시 정해요.',
    goal: '남은 장비의 점검 시간을 요청해요.',
    focus: '새 일정을 제안하고 동의를 구하기',
    role: 'An operations manager',
    opening: 'When can you finish the inspection?',
    phrases: [
      {
        text: 'Could we reschedule?',
        meaning: '일정을 다시 잡을까요?',
        example: 'Could we reschedule the inspection for next week?',
        translation: '점검 일정을 다음 주로 바꿀까요?',
        cue: 'reschedule을 강조해요.',
      },
    ],
    createdAt: new Date().toISOString(),
    followups: ['Would Wednesday work for the team?'],
    image: './assets/meeting.jpg',
    level: '중급',
    reason: '변경 일정을 제안하는 연습을 해요.',
    brief: {
      paragraph:
        '오늘은 팀 장비를 모두 점검할 시간이 없습니다. 다음 주 수요일에 남은 점검을 하고 싶다고 설명하고, 팀의 동의를 구하세요.',
      terms: [
        { ko: '점검', en: 'inspection' },
        { ko: '남은', en: 'remaining' },
      ],
      points: ['오늘 시간이 부족하다고 했다.', '다음 주 수요일을 제안했다.', '팀에 동의를 구했다.'],
      sample: 'We need more time for the inspection. Could we finish the rest next Wednesday?',
    },
  };
  // Finishing a network request on another screen should save the paid review in place.
  await ui.click('[data-nav="home"]');
  await ui.click('[data-nav="meeting"]');
  await ui.click(modeButton('writing'));
  let releaseGrade;
  calls.waitForWriting = new Promise(resolve => {
    releaseGrade = resolve;
  });
  const delayed = 'Team, could we agree on a second approver this week?';
  await draft(ui, delayed);
  await ui.run('document.querySelector(".sp-form").requestSubmit()');
  const deadline = Date.now() + 4000;
  while (calls.grades.at(-1)?.learnerUtterance !== delayed && Date.now() < deadline)
    await new Promise(resolve => setTimeout(resolve, 25));
  assert.equal(calls.grades.at(-1)?.learnerUtterance, delayed);
  await ui.click('[data-nav="home"]');
  releaseGrade();
  await ui.wait(
    'JSON.parse(localStorage.getItem("cadence:studio:v1")).sessions.some(s=>s.meetingReview?.answer===' +
      JSON.stringify(delayed) +
      ')',
    'A pending grade lost its review after leaving practice',
  );
  assert.equal((await records(ui)).length, 6);
  assert.equal(
    await ui.run('!!document.querySelector(".sp-meeting-review")'),
    false,
    'A background completion must not take the current page away',
  );
  // A 1.2 history row pre-dates practice modes and numerical rubrics.
  await ui.run(`(()=>{const key='cadence:studio:v1',state=JSON.parse(localStorage.getItem(key));
    state.sessions.push({id:'legacy-assessment',scenarioId:'brief-release',title:'이전 회의 연습',
      date:'2025-01-20T00:00:00.000Z',turns:1,durationSec:40,history:[{role:'user',
      content:'We need to move the release.',meeting:{points:['기존 일정','이유','대안'],
      coverage:['covered','partial','missing'],revision:'We need to reschedule the release.'}}]});
    localStorage.setItem(key,JSON.stringify(state))})()`);
  fs.writeFileSync(
    path.join(profile, 'meeting-fixture.json'),
    JSON.stringify({ paragraph: scenario.brief.paragraph, personalized }),
  );
  assert.equal(win.isVisible(), false);
}

async function reopen(win, calls, profile) {
  const saved = JSON.parse(fs.readFileSync(path.join(profile, 'meeting-fixture.json')));
  const ui = controls(win.webContents);
  await ui.click(primary('learning'));
  await ui.click(section('history'));
  const savedRows = await records(ui);
  const speakingIndex = savedRows.findIndex(
    s => s.meetingReview.mode === 'speaking' && s.meetingReview.result?.rubric?.overall === null,
  );
  await ui.click('[data-action="expand"][data-index="' + speakingIndex + '"]');
  await ui.click('[data-action="open-meeting-review"]');
  await checkCurrent(win.webContents, 'learning', 'history');
  const detail = await ui.text('main');
  for (const value of [recorded, coaching.feedback, coaching.revision])
    assert.ok(detail.includes(value), 'Missing saved attempt/feedback ' + value);
  assert.ok(detail.includes('Speaking') && detail.includes('IELTS'));
  assert.ok(!(await ui.run('!!document.querySelector(".mt-brief")')));
  const writingIndex = savedRows.findIndex(
    s => s.meetingReview.mode === 'writing' && s.meetingReview.answer === written,
  );
  await ui.click('#page-content [data-nav="history"]');
  await ui.click('[data-action="expand"][data-index="' + writingIndex + '"]');
  await ui.click('[data-action="open-meeting-review"]');
  const writingDetail = await ui.text('main');
  assert.ok(
    writingDetail.includes(written) &&
      writingDetail.includes('Writing') &&
      writingDetail.includes('6.5'),
    'A specific writing score and original text should reopen from its own history entry',
  );
  await ui.click('#page-content [data-nav="history"]');
  await ui.run(
    'Array.from(document.querySelectorAll("[data-action=expand]")).find(b=>b.innerText.includes("이전 회의 연습")).click()',
  );
  await ui.click('.review-meeting summary');
  const oldDetail = await ui.text('.review-record-detail:not([hidden])');
  assert.ok(oldDetail.includes('We need to reschedule the release.'));
  assert.equal(
    await ui.run(
      '!!document.querySelector(".review-record-detail:not([hidden]) [data-action=open-meeting-review]")',
    ),
    false,
    'An older assessment must retain its original feedback without invented bands',
  );
  await ui.click(primary('explore'));
  await ui.click(section('free'));
  await ui.wait(
    'document.querySelector(".sp-mode")?.textContent.includes("가이드") && !document.querySelector(".mt-brief")',
    'Free conversation failed to remain independent',
  );
  await ui.click(primary('explore'));
  await ui.click('[data-start="weekly-update"]');
  await checkCurrent(win.webContents, 'explore', 'explore');
  assert.ok(!(await ui.run('!!document.querySelector(".mt-brief")')));
  await ui.click(primary('learning'));
  await ui.click('[data-start="' + saved.personalized.id + '"]');
  assert.ok(
    (await ui.text('.mt-brief')).includes(saved.personalized.brief.paragraph),
    'A personalized meeting lesson must open in meeting mode',
  );
  if (!(await ui.run('!!document.querySelector("#sp-typed")')))
    await ui.click(modeButton('writing'));
  await ui.run(
    '(()=>{const el=document.querySelector("#sp-typed"); el.value="Could we agree on Wednesday?"; el.dispatchEvent(new Event("input",{bubbles:true})); el.form.requestSubmit()})()',
  );
  await ui.wait(
    '!!document.querySelector(".mt-feedback")',
    'Personalized brief should produce the same offline self-check',
  );
  await ui.click(primary('learning'));
  await ui.click(section('history'));
  await ui.click('[data-action="expand"]');
  await ui.click('[data-action="open-meeting-review"]');
  assert.ok((await ui.text('main')).includes('Could we agree on Wednesday?'));
  await ui.click('[data-review-repeat]');
  assert.ok(
    (await ui.text('.mt-brief')).includes(saved.personalized.brief.paragraph),
    'Retry must reopen the exact personalized meeting ID',
  );
  assert.equal(calls.requests, 0);
}

function child(stageName, profile, captures) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      process.execPath,
      [__filename, '--meeting-stage', stageName, profile, captures || ''],
      { stdio: 'inherit' },
    );
    proc.on('error', reject);
    proc.on('exit', (code, signal) =>
      code === 0
        ? resolve()
        : reject(Error('Meeting test ' + stageName + ' failed: ' + (signal || code))),
    );
  });
}

if (stage < 0) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-meeting-'));
  useProfile(path.join(root, 'driver'));
  app
    .whenReady()
    .then(async () => {
      const profile = path.join(root, 'learner');
      fs.mkdirSync(profile);
      const captures = process.env.CADENCE_MEETING_CAPTURE
        ? fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-meeting-shots-'))
        : '';
      await child('exercise', profile, captures);
      // Seed a previously generated lesson between launches to exercise a real dynamic
      // ID on the Learn and History routes, independently of the production model tests.
      const ledgerFile = path.join(profile, 'adaptive-learning.json');
      const ledger = JSON.parse(fs.readFileSync(ledgerFile));
      const fixture = JSON.parse(fs.readFileSync(path.join(profile, 'meeting-fixture.json')));
      ledger.lessons.unshift(fixture.personalized);
      fs.writeFileSync(ledgerFile, JSON.stringify(ledger));
      await child('reopen', profile);
      console.log(
        'Passed separate Speaking/Writing assessment, audio consent, error recovery, saved reviews and cross-launch replay.',
      );
      if (captures) console.log('Meeting screenshots: ' + captures);
    })
    .then(
      () => app.exit(0),
      err => {
        console.error(err);
        app.exit(1);
      },
    );
  process.on('exit', () => fs.rmSync(root, { recursive: true, force: true, maxRetries: 3 }));
} else {
  const [which, profile, captures] = process.argv.slice(stage + 1);
  delete process.env.OPENAI_API_KEY;
  process.env.OPENAI_TRANSCRIPTION_MODEL = 'whisper-1';
  useProfile(profile);
  const calls = { requests: 0, speech: 0, audio: 0, textSpeakingFailures: 0, grades: [] };
  mockOpenAI(calls);
  const timeout = setTimeout(() => {
    console.error('Meeting ' + which + ' timed out');
    app.exit(1);
  }, 90000);
  app.once('browser-window-created', (_, win) =>
    win.webContents.once('did-finish-load', async () => {
      try {
        await acknowledgeToday(win.webContents);
        await (which === 'exercise'
          ? exercise(win, calls, profile, captures)
          : reopen(win, calls, profile));
        if (calls.fixtureError) throw calls.fixtureError;
        clearTimeout(timeout);
        app.exit(0);
      } catch (error) {
        console.error(calls.fixtureError || error);
        app.exit(1);
      }
    }),
  );
  startHiddenMain();
}
