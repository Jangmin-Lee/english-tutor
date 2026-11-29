// Run with Electron on a Mac with English voices installed. Only the final audio output
// and the API responses are substituted. Voice discovery uses Chromium and the real OS.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { app, BrowserWindow, ipcMain } = require('electron');

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-voice-check-'));
const project = path.resolve(process.env.CADENCE_TEST_APP_SOURCE || path.join(__dirname, '..'));
app.setPath('userData', profile);
app.setPath('sessionData', profile);
app.setAppLogsPath(path.join(profile, 'logs'));
app.setPath('crashDumps', path.join(profile, 'crashes'));
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('host-resolver-rules', 'MAP * ~NOTFOUND');
if (process.platform === 'darwin') app.setActivationPolicy('prohibited');

const fixtureReply = 'Which part of the rehearsal would you like to practise?';
let replies = 0;
ipcMain.handle('cadence:getSettings', () => ({ hasKey: true, source: 'environment' }));
ipcMain.handle('cadence:getAdaptive', () => ({ enabled: false, lessons: [], weaknesses: [] }));
ipcMain.handle('cadence:getFreeMemory', () => ({
  recent: [],
  topics: [],
  recentLimit: 8,
  topicLimit: 6,
}));
ipcMain.handle('cadence:freeReply', (_event, turn) => {
  assert.equal(turn.transcript, 'I rehearsed the presentation.');
  replies++;
  return { reply: fixtureReply, feedback: '연습을 마친 상황을 설명했어요.' };
});

async function exercise(step, fixtureReply, saved) {
  const $ = selector => document.querySelector(selector);
  const click = selector => {
    const button = [...document.querySelectorAll(selector)].find(
      el => el.checkVisibility() && !el.disabled,
    );
    if (!button) throw Error('Expected enabled control ' + selector);
    button.click();
  };
  const wait = async condition => {
    const start = performance.now();
    while (!condition()) {
      if (performance.now() - start > 10000) throw Error('Timed out waiting for ' + condition);
      await new Promise(resolve => setTimeout(resolve, 30));
    }
  };

  // Avoid all OS audio until the real user has finished practising.
  const spoken = [];
  let cancellations = 0;
  speechSynthesis.speak = utterance =>
    spoken.push({ name: utterance.voice?.name, text: utterance.text });
  speechSynthesis.cancel = () => {
    cancellations++;
  };
  await wait(() => $('[data-action="settings"]'));
  click('[data-action="settings"]');
  await wait(() => $('#narrator')?.options.length > 1);
  const select = $('#narrator');
  const optionLabels = [...select.options].map(option => option.textContent);
  const voices = speechSynthesis
    .getVoices()
    .filter(voice => voice.localService && /^en[-_]/i.test(voice.lang));
  if (step === 'choose') {
    const defaultLabel = select.options[0].textContent;
    click('[data-preview]');
    const defaultVoice = spoken.at(-1)?.name;
    if (!defaultVoice || !defaultLabel.includes(defaultVoice))
      throw Error('Default preview differs from the menu default');
    const choice =
      [...select.options].find(
        option =>
          option.value &&
          /daniel/i.test(option.textContent) &&
          !option.textContent.includes(defaultVoice),
      ) ||
      [...select.options].find(
        option => option.value && !option.textContent.includes(defaultVoice),
      );
    if (!choice) throw Error('A second installed English narrator is required for the comparison');
    select.value = choice.value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    if (!cancellations) throw Error('Changing narrator should stop the previous preview');
    click('[data-preview]');
    const chosen = spoken.at(-1)?.name;
    if (!chosen || !choice.textContent.includes(chosen))
      throw Error('Preview did not use the chosen narrator');
    $('#voice').checked = true;
    $('dialog form').requestSubmit();
    await wait(() => !$('dialog[open]'));
    return { chosen, value: choice.value, defaultVoice, available: voices.length, optionLabels };
  }

  if (select.value !== saved.value) throw Error('Reopened renderer lost its saved narrator');
  click('[data-close]');
  await wait(() => !$('dialog'));
  click('[data-action="hear-daily"]');
  const expression = spoken.at(-1);
  click('[data-action="save-daily"]');
  click(':is(.cd-rail-nav, .cd-tabs) [data-nav="learning"]');
  click('.cd-section-nav [data-nav="notebook"]');
  click('[data-action="speak"]');
  const notebook = spoken.at(-1);
  click(':is(.cd-rail-nav, .cd-tabs) [data-nav="explore"]');
  click('.cd-section-nav [data-nav="free"]');
  await wait(
    () => spoken.at(-1)?.text.includes('mind') && $('.sp-mode')?.textContent.includes('AI'),
  );
  const opening = spoken.at(-1);
  click('[data-act="type"]');
  const input = $('#sp-typed');
  input.value = 'I rehearsed the presentation.';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.form.requestSubmit();
  await wait(() => spoken.at(-1)?.text === fixtureReply);
  const response = spoken.at(-1);
  const before = cancellations;
  click('[data-nav="home"]');
  if (cancellations <= before) throw Error('Navigating away did not cancel the tutor audio');
  return { expression, notebook, opening, response };
}

async function verify() {
  const win = new BrowserWindow({
    show: false,
    focusable: false,
    webPreferences: {
      preload: path.join(project, 'electron', 'preload.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });
  win.webContents.setAudioMuted(true);
  const load = () => win.loadFile(path.join(project, 'renderer', 'index.html'));
  const drive = (step, saved) =>
    win.webContents.executeJavaScript(
      '(' +
        exercise.toString() +
        ')(' +
        [step, fixtureReply, saved || null].map(a => JSON.stringify(a)).join(',') +
        ')',
      true,
    );
  await load();
  const initial = await drive('choose');
  assert.ok(
    initial.optionLabels.every(
      label => !/\b(?:Albert|Zarvox|Bells|Bad News|Bubbles)\b/i.test(label),
    ),
  );
  await load();
  const paths = await drive('reopened', initial);
  for (const speech of Object.values(paths)) assert.equal(speech.name, initial.chosen);
  assert.equal(paths.expression.text, paths.notebook.text);
  assert.equal(paths.response.text, fixtureReply);
  assert.equal(replies, 1);
  assert.equal(win.isVisible(), false);
  console.log(
    JSON.stringify({
      installedEnglishVoices: initial.available,
      settings: initial.optionLabels,
      defaultPreview: initial.defaultVoice,
      restored: initial.chosen,
      verifiedPaths: Object.keys(paths),
    }),
  );
}
const timeout = setTimeout(() => finish(Error('Voice UI verification timed out')), 45000);
function finish(error) {
  clearTimeout(timeout);
  if (error) console.error(error);
  app.exit(error ? 1 : 0);
}
process.on('exit', () => fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3 }));
app
  .whenReady()
  .then(verify)
  .then(() => finish(), finish);
