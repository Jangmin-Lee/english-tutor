// Exercise the real renderer, preload, main-process handlers and recorder in a disposable profile.
// Only outbound OpenAI responses are replaced. CADENCE_TEST_APP_SOURCE can point at an app.asar.
const assert = require('node:assert/strict');
const acknowledgeToday = require('./acknowledge-today.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { app } = require('electron');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-interview-'));
app.setPath('userData', profile);
app.setPath('sessionData', profile);
app.setAppLogsPath(path.join(profile, 'logs'));
app.setPath('crashDumps', path.join(profile, 'crashes'));
if (process.platform === 'darwin') app.setActivationPolicy('prohibited');
for (const flag of [
  'use-fake-device-for-media-stream',
  'use-fake-ui-for-media-stream',
  'mute-audio',
  'disable-background-networking',
])
  app.commandLine.appendSwitch(flag);
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
delete process.env.OPENAI_API_KEY;

const sample = {
  resume: 'Project record. '.repeat(640) + '\nI led the Atlas launch.',
  jd: 'Role summary. '.repeat(380) + '\nOwn vendor risk reviews.',
  original: 'Our team shipped Atlas.',
  second: 'I postponed the launch and interviewed our first three customers.',
  retake: 'I delayed Atlas to resolve a defect and owned the revised launch date.',
  opening: 'What decision did you personally make during the Atlas launch?',
  followup: 'You said your team shipped Atlas. What did you decide yourself?',
  newOpening: 'What did the Atlas launch teach you about the kind of leader you want to become?',
  jobQuestion: 'How does leading Atlas prepare you to own vendor risk reviews?',
  jobFollowup: 'You postponed the launch. How would you handle a vendor missing a risk review?',
  feedback: '팀의 결과는 알 수 있지만 첫 답변에서 본인이 내린 결정을 찾기 어려워요.',
  jobFeedback: '출시를 연기한 판단을 이 직무의 협력사 위험 검토에 어떻게 적용할지 설명해 보세요.',
};
const requests = [];
let failNext = false;
let failAudio = true;
let transcriptions = 0;
let fixtureError;
globalThis.fetch = async (url, request) => {
  try {
    assert.equal(request.headers.Authorization, 'Bearer sk-interview-synthetic');
    if (url === 'https://api.openai.com/v1/audio/transcriptions') {
      assert.ok(request.body.get('file').size > 40);
      transcriptions++;
      if (failAudio) {
        failAudio = false;
        return new Response(null, { status: 503 });
      }
      return Response.json({ text: sample.retake });
    }
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const body = JSON.parse(request.body);
    const input = JSON.parse(body.input);
    requests.push(input);
    assert.equal(input.resume, sample.resume);
    const job = input.mode === 'job';
    if (job) assert.equal(input.jd, sample.jd);
    const latest = input.turns.at(-1)?.answer || '';
    if (failNext) {
      failNext = false;
      return new Response(null, { status: 503 });
    }
    let result;
    if (body.text.format.name === 'interview_review') {
      assert.deepEqual(
        input.turns.map(t => t.answer),
        job ? [sample.second] : [sample.original, sample.second],
      );
      result = {
        index: 0,
        feedback: job ? sample.jobFeedback : sample.feedback,
        retryTip: '직접 내린 결정과 그 이유를 한 가지씩 말해 보세요.',
        evidence: job ? sample.second : sample.original,
      };
    } else {
      assert.equal(body.text.format.name, 'interview_question');
      const repeatedRun = !latest && input.previousQuestions.includes(sample.opening);
      if (repeatedRun) assert.ok(input.previousQuestions.includes(sample.followup));
      const question = job
        ? latest
          ? sample.jobFollowup
          : sample.jobQuestion
        : latest
          ? sample.followup
          : repeatedRun
            ? sample.newOpening
            : sample.opening;
      result = {
        question,
        school: question === sample.opening ? 'HBS' : '',
        resumeEvidence: 'I led the Atlas launch.',
        jdEvidence: job ? 'Own vendor risk reviews.' : '',
        answerEvidence: latest,
      };
    }
    return Response.json({
      status: 'completed',
      output: [
        { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(result) }] },
      ],
    });
  } catch (error) {
    fixtureError = error;
    throw error;
  }
};

async function exercise(web) {
  await acknowledgeToday(web);
  const run = expr => web.executeJavaScript(expr, true);
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const query = selector => 'document.querySelector(' + JSON.stringify(selector) + ')';
  const read = text =>
    'document.querySelector("main")?.innerText.includes(' + JSON.stringify(text) + ')';
  const field = name => '[data-iv-field="' + name + '"]';
  const action = name => '[data-iv-action="' + name + '"]';
  async function capture(name) {
    if (!process.env.CADENCE_INTERVIEW_CAPTURE) return;
    const image = await web.capturePage();
    fs.writeFileSync(
      path.join(process.env.CADENCE_INTERVIEW_CAPTURE, name + '.png'),
      image.toPNG(),
    );
  }
  async function until(expr) {
    for (let i = 0; i < 140; i++) {
      if (fixtureError) throw fixtureError;
      if (await run(expr)) return;
      await delay(50);
    }
    throw new Error(
      'Missing ' +
        expr +
        ' — ' +
        (await run('document.querySelector("main")?.innerText.slice(-700)')),
    );
  }
  async function click(selector) {
    const visible =
      'Array.from(document.querySelectorAll(' +
      JSON.stringify(selector) +
      ')).find(el => el.checkVisibility() && !el.disabled)';
    await until('Boolean(' + visible + ')');
    await run(visible + '.click()');
  }
  async function input(name, value) {
    await run(
      `{const el=${query(field(name))}; el.value=${JSON.stringify(value)}; el.dispatchEvent(new Event('input',{bubbles:true}));}`,
    );
  }
  const open = () => click('[data-nav="interview"]');
  await open();
  await until(query(action('start')) + '?.disabled');
  await capture('setup');
  assert.equal(requests.length, 0);
  await input('resume', sample.resume);
  process.env.OPENAI_API_KEY = 'sk-interview-synthetic';
  await run("window.dispatchEvent(new Event('cadence:settings-changed'))");
  await click(field('remember'));
  await click(action('start'));
  await until(read(sample.opening));
  assert.ok(await run(read('HBS')));
  await capture('question');
  // Use the keyboard after a denied microphone permission, preserving the same question.
  await run(`window.originalInterviewMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('Denied','NotAllowedError');}; void 0;`);
  await click(action('record'));
  await until(read('권한이 꺼져'));
  await run('void (navigator.mediaDevices.getUserMedia=window.originalInterviewMedia)');
  await input('draft', sample.original);
  failNext = true;
  await click(action('next'));
  await until(read('다시 시도'));
  assert.equal(await run(query(field('draft')) + '.value'), sample.original);
  await click(action('next'));
  await until(read(sample.followup));
  await input('draft', sample.second);
  await click('[data-nav="home"]');
  await open();
  await until(query(field('draft')) + '?.value === ' + JSON.stringify(sample.second));
  await click(action('finish'));
  await until(read(sample.feedback));
  assert.ok(await run(read(sample.original)));
  assert.ok(await run(read(sample.opening)));
  await click(action('record'));
  await until(read('녹음 중'));
  await delay(600);
  await click(action('record'));
  await click(action('retry-mic'));
  await until(query(field('draft')) + '?.value === ' + JSON.stringify(sample.retake));
  assert.equal(transcriptions, 2);
  await click(action('save-retake'));
  await until(read(sample.retake));
  await capture('review');
  // Reload the full document to discard module memory and reopen the stored review.
  const loaded = new Promise(resolve => web.once('did-finish-load', resolve));
  web.reload();
  await loaded;
  await open();
  await until(read(sample.retake));
  await until(read(sample.original));
  await run('void (window.confirm=()=>true)');
  await click(action('restart'));
  await click(action('start'));
  await until(read(sample.newOpening));
  await click(action('reset'));
  assert.equal(await run('localStorage.getItem("cadence:interview:v1")'), null);
  await click('[data-iv-mode="job"]');
  await input('resume', sample.resume);
  assert.ok(await run(query(action('start')) + '.disabled'));
  await input('jd', sample.jd);
  await click(action('start'));
  await until(read(sample.jobQuestion));
  assert.equal(await run(read('HBS')), false);
  await input('draft', sample.second);
  await click(action('next'));
  await until(read(sample.jobFollowup));
  assert.equal(await run('localStorage.getItem("cadence:interview:v1")'), null);
  assert.deepEqual(requests.at(-1).turns, [
    { question: sample.jobQuestion, answer: sample.second },
  ]);
  await click(action('finish'));
  await until(read(sample.jobFeedback));
  await until(read(sample.second));
  console.log(
    'Passed MBA and JD interviews, full documents, school attribution, retry, mic denial, spoken retake and saved review reload.',
  );
}
const timeout = setTimeout(() => finish(Error('Interview smoke timed out')), 65000);
function finish(error) {
  clearTimeout(timeout);
  if (error) console.error(error);
  app.exit(error ? 1 : 0);
}
process.on('exit', () => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }));
app.once('browser-window-created', (_, win) =>
  win.webContents.once('did-finish-load', () =>
    exercise(win.webContents).then(() => finish(), finish),
  ),
);
require(
  path.join(
    path.resolve(process.env.CADENCE_TEST_APP_SOURCE || path.join(__dirname, '..')),
    'electron/main.cjs',
  ),
);
