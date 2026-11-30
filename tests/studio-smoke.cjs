// Run with Electron so recording, preload, IPC, storage and the app protocol are real.
const assert = require('node:assert/strict');
const acknowledgeToday = require('./acknowledge-today.cjs');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { app, shell } = require('electron');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-smoke-'));
app.setPath('userData', profile);
app.setPath('sessionData', profile);
app.setAppLogsPath(path.join(profile, 'logs'));
app.setPath('crashDumps', path.join(profile, 'crash'));
app.commandLine.appendSwitch('use-fake-device-for-media-stream');
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
process.env.OPENAI_API_KEY = 'sk-smoke-test-dummy';
process.env.OPENAI_TRANSCRIPTION_MODEL = 'whisper-1';

// The environment key takes precedence over any on-disk key. Only the learner's
// ability to remove that inactive file is under test; no keychain access is needed.
const storedKey = path.join(profile, 'openai-key.bin');
fs.writeFileSync(storedKey, 'test fixture', { mode: 0o600 });
const openedFolders = [];
const openedLinks = [];
shell.openExternal = async url => {
  openedLinks.push(url);
};
shell.openPath = async value => {
  openedFolders.push(value);
  return '';
};

const fixture = {
  transcript: 'We finished the client proposal.',
  followUp: 'We can send it on Friday.',
  replies: ['When can you send it to the client?', 'Who will send it on Friday?'],
  expression: 'Let’s circle back.',
  target: 'Let’s circle back to this after the meeting.',
  advice: {
    clarity: 'clear',
    referencePart: 'circle back',
    observation: 'back이 또렷하게 들려요.',
    exercise: 'circle BACK을 한 번 더 말해 보세요.',
  },
};
const calls = { transcriptions: [], turns: [], assessments: [] };

// Replace only the outbound HTTP boundary before main creates its API clients.
globalThis.fetch = async (url, request) => {
  assert.equal(request.headers.Authorization, 'Bearer sk-smoke-test-dummy');
  assert.equal(request.method, 'POST');
  if (url === 'https://api.openai.com/v1/audio/transcriptions') {
    const form = request.body;
    const recording = form.get('file');
    calls.transcriptions.push({
      model: form.get('model'),
      language: form.get('language'),
      size: recording.size,
      type: recording.type,
    });
    const text = calls.transcriptions.length === 1 ? fixture.transcript : fixture.target;
    return Response.json({ text, words: [{ word: text.split(' ')[0], start: 0, end: 0.2 }] });
  }
  if (url === 'https://api.openai.com/v1/responses') {
    const body = JSON.parse(request.body);
    calls.turns.push({ ...JSON.parse(body.input), format: body.text.format.type });
    const reply = fixture.replies[calls.turns.length - 1];
    const turn = {
      reply,
      feedback: '완료한 일을 분명하게 전달했어요.',
      expression: fixture.expression,
      meaning: '다음에 다시 이야기해요.',
    };
    return Response.json({
      output: [{ content: [{ type: 'output_text', text: JSON.stringify(turn) }] }],
    });
  }
  if (url === 'https://api.openai.com/v1/chat/completions') {
    const parts = JSON.parse(request.body).messages.at(-1).content;
    const { reference } = JSON.parse(parts.find(part => part.type === 'text').text);
    const audio = parts.find(part => part.type === 'input_audio').input_audio;
    const wav = Buffer.from(audio.data, 'base64');
    calls.assessments.push({
      reference,
      format: audio.format,
      signature: wav.toString('ascii', 0, 4),
      size: wav.length,
    });
    return Response.json({
      choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(fixture.advice) } }],
    });
  }
  throw Error('Unexpected outbound endpoint in smoke test: ' + url);
};

// This function runs in the normal sandboxed renderer and uses only the visible controls.
async function exerciseStudio(step, fixture) {
  const $ = selector => document.querySelector(selector);
  const click = selector => {
    const button = [...document.querySelectorAll(selector)].find(
      el => el.checkVisibility() && !el.disabled,
    );
    if (!button) throw Error('Expected an enabled control: ' + selector);
    button.click();
  };
  async function until(condition, message) {
    const deadline = performance.now() + 12000;
    while (!condition()) {
      if (performance.now() > deadline)
        throw Error(message + ' — ' + ($('.sp-notice')?.textContent || 'timed out'));
      await new Promise(resolve => setTimeout(resolve, 40));
    }
  }
  async function record() {
    click('[data-act="record"]');
    // Wait for two seconds of actual MediaRecorder capture from Chromium's synthetic microphone.
    await until(
      () => /^\d+:(0[2-9]|[1-5]\d)$/.test($('.sp-clock')?.textContent),
      'Microphone did not capture audio',
    );
    click('[data-act="stop"]');
  }
  function typeReply(text) {
    click('[data-act="type"]');
    const input = $('#sp-typed');
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.form.requestSubmit();
  }

  if (step === 'assessment') {
    click('[data-act="assess-shadow"]');
    await until(
      () => $('.sp-pron')?.textContent.includes(fixture.advice.exercise),
      'Requested audio feedback did not appear',
    );
    click('[data-act="end"]');
    click(':is(.cd-rail-nav, .cd-tabs) [data-nav="learning"]');
    click('.cd-section-nav [data-nav="history"]');
    click('[data-action="expand"]');
    return $('.review-record-detail').textContent;
  }
  if (step === 'notices') {
    click('[data-action="daily-review"]');
    await until(() => $('[data-open-notice]'), 'Practice results did not reach the daily review');
    const { notices } = await window.cadence.getDailyReview();
    const transcripts = notices.filter(item => item.kind === 'transcript');
    const feedback = notices.filter(item => item.kind === 'feedback');
    if (transcripts.length !== 2 || feedback.length !== 3)
      throw Error('Expected two recordings and three completed coaching results');
    click('[data-open-notice="' + transcripts.at(-1).id + '"]');
    await until(
      () => $('[data-result-detail]')?.innerText.includes(fixture.transcript),
      'Could not open the first transcript',
    );
    click('[data-open-notice="' + feedback[0].id + '"]');
    await until(
      () => $('[data-result-detail]')?.innerText.includes(fixture.advice.exercise),
      'Could not open pronunciation coaching',
    );
    click('[data-daily-close]');
    return;
  }
  if (step === 'guide') {
    click('[data-action="retry"]');
    await until(
      () => $('.sp-mode')?.textContent.includes('가이드'),
      'No-key practice did not open in guide mode',
    );
    typeReply(fixture.followUp);
    await until(
      () => $('.sp-msg-user')?.textContent.includes(fixture.followUp),
      'The guide did not accept a local reply',
    );
    return $('.sp-log').lastElementChild.textContent;
  }

  await until(() => $('[data-start="weekly-update"]'), 'Home scenario did not load');
  click('[data-action="settings"]');
  await until(() => !$('[data-remove]').hidden, 'Inactive saved key cannot be removed');
  if (!$('#api-key').disabled) throw Error('The environment key must retain precedence');
  click('[data-remove]');
  await until(() => $('[data-remove]').hidden, 'Saved key was not removed');
  if (!(await window.cadence.getSettings()).hasKey) throw Error('Environment key was disconnected');
  click('[data-local-data] summary');
  click('[data-open-data]');
  click('[data-open-privacy]');
  $('#voice').checked = false;
  $('dialog form').requestSubmit();
  await until(() => !$('dialog[open]'), 'Settings did not close');
  click('[data-start="weekly-update"]');
  await until(() => $('.sp-mode')?.textContent.includes('AI'), 'Live mode did not initialize');
  const opening = $('.sp-bubble p').textContent;
  await record();
  await until(
    () => $('.sp-log')?.textContent.includes(fixture.replies[0]),
    'Recorded turn did not receive a reply',
  );
  if (!$('.sp-msg-user')?.textContent.includes(fixture.transcript))
    throw Error('Whisper transcript is missing from the learner turn');
  typeReply(fixture.followUp);
  await until(
    () => $('.sp-log')?.textContent.includes(fixture.replies[1]),
    'Follow-up turn did not complete',
  );
  click('[data-act="shadow"][data-index="0"]');
  await record();
  await until(
    () => $('[data-act="assess-shadow"]:enabled'),
    'Shadow recording did not offer optional feedback',
  );
  return opening;
}

async function verify(win) {
  const web = win.webContents;
  await acknowledgeToday(web);
  const drive = step =>
    web.executeJavaScript(
      `(${exerciseStudio})(${JSON.stringify(step)}, ${JSON.stringify(fixture)})`,
      true,
    );
  const opening = await drive('conversation');
  assert.equal(fs.existsSync(storedKey), false, 'Settings deleted the inactive local key file');
  assert.deepEqual(openedLinks, [
    'https://github.com/Jangmin-Lee/english-tutor/blob/main/docs/privacy.md',
  ]);
  assert.deepEqual(openedFolders, [profile], 'Settings only opens the active app data directory');
  assert.equal(
    calls.transcriptions.length,
    2,
    'The conversation and shadow recordings each reach Whisper once',
  );
  for (const file of calls.transcriptions) {
    assert.equal(file.model, 'whisper-1');
    assert.equal(file.language, 'en');
    assert.ok(
      file.type.startsWith('audio/') && file.size > 44,
      'IPC delivered recorded audio bytes to multipart form data',
    );
  }
  assert.deepEqual(
    calls.turns.map(turn => turn.learnerUtterance),
    [fixture.transcript, fixture.followUp],
  );
  assert.equal(calls.turns[0].format, 'json_schema', 'Coach requests structured feedback');
  assert.deepEqual(
    calls.turns[1].history,
    [
      { role: 'assistant', content: opening },
      { role: 'user', content: fixture.transcript },
      { role: 'assistant', content: fixture.replies[0] },
    ],
    'The second request includes the opening, the transcription and its reply in order',
  );
  assert.equal(
    calls.assessments.length,
    0,
    'A shadow recording alone must not request separate audio coaching',
  );

  const detail = await drive('assessment');
  assert.equal(
    calls.assessments.length,
    1,
    'One deliberate feedback click makes one audio request',
  );
  const sample = calls.assessments[0];
  assert.equal(sample.reference, fixture.target);
  assert.ok(
    sample.format === 'wav' && sample.signature === 'RIFF' && sample.size > 44,
    'Assessment received the recording as WAV',
  );
  for (const text of [
    fixture.transcript,
    fixture.followUp,
    fixture.target,
    fixture.advice.exercise,
  ]) {
    assert.ok(detail.includes(text), 'Session history should display ' + text);
  }
  await drive('notices');
  delete process.env.OPENAI_API_KEY;
  const guideReply = await drive('guide');
  assert.ok(guideReply.includes('연습 가이드'), 'The local reply is labeled as a guide response');
  assert.equal(calls.turns.length, 2, 'Local text practice sends no conversation request');
}

const timeout = setTimeout(
  () => finish(Error('Timed out starting or running the Electron smoke test')),
  60000,
);
function finish(error) {
  clearTimeout(timeout);
  if (error) console.error(error);
  else
    console.log(
      'Passed Electron recording, conversation context, optional audio feedback and history smoke test.',
    );
  app.exit(error ? 1 : 0);
}
process.on('exit', () => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }));
app.once('browser-window-created', (_, win) => {
  // Keep the visible recorder clock running if another window covers the test.
  win.webContents.setBackgroundThrottling(false);
  win.webContents.once('did-finish-load', () => verify(win).then(() => finish(), finish));
});
require('../electron/main.cjs');
