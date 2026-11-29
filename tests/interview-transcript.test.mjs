import test from 'node:test';
import assert from 'node:assert/strict';
import { mountInterview, interviewNotice } from '../renderer/interview.js';

const settle = () => new Promise(resolve => setImmediate(resolve));
function surface() {
  const handlers = new Map();
  return {
    contains: () => false,
    querySelector: () => null,
    addEventListener: (key, fn) => handlers.set(key, fn),
    removeEventListener: key => handlers.delete(key),
    click(action) {
      handlers.get('click')({ target: { closest: () => ({ dataset: { ivAction: action } }) } });
    },
    input(field, value) {
      handlers.get('input')({ target: { dataset: { ivField: field }, value, checked: value } });
    },
  };
}

test('interview transcripts follow their originating question after navigation and expire on reset', async t => {
  let transcriptCalls = 0,
    stopped = 0,
    questions = 0,
    finishTranscription;
  const notices = [],
    storage = new Map();
  const api = {
    transcribe() {
      transcriptCalls++;
      return new Promise(resolve => {
        finishTranscription = text => resolve({ text });
      });
    },
    async interview() {
      return { question: 'Question ' + ++questions + '?', school: '', schoolNote: '' };
    },
    async publishNotice(data) {
      notices.push(data);
    },
  };
  const fakeWindow = new EventTarget();
  fakeWindow.cadence = api;
  fakeWindow.confirm = () => true;
  class Recorder {
    state = 'inactive';
    mimeType = 'audio/webm';
    start() {
      this.state = 'recording';
    }
    stop() {
      this.state = 'inactive';
      this.ondataavailable?.({ data: new Blob(['recording']) });
      this.onstop?.();
    }
  }
  const replacements = {
    window: fakeWindow,
    document: { activeElement: {}, querySelector: () => null },
    MediaRecorder: Recorder,
    localStorage: {
      getItem: k => storage.get(k) ?? null,
      setItem: (k, v) => storage.set(k, v),
      removeItem: k => storage.delete(k),
    },
    navigator: {
      mediaDevices: {
        async getUserMedia() {
          return {
            getTracks: () => [
              {
                stop() {
                  stopped++;
                },
              },
            ],
          };
        },
      },
    },
  };
  for (const [key, value] of Object.entries(replacements)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, key, original);
      else delete globalThis[key];
    });
  }
  let root, unmount;
  function mount() {
    root = surface();
    unmount = mountInterview(root, { api, hasKey: true, speak() {}, stopSpeech() {} });
  }
  async function requestQuestion(action, expected) {
    root.click(action);
    const deadline = Date.now() + 2000;
    while (questions < expected && Date.now() < deadline) await settle();
    assert.equal(questions, expected);
    await settle();
  }
  async function recordAndSend() {
    const before = transcriptCalls;
    root.click('record');
    await settle();
    root.click('record');
    await settle();
    assert.equal(transcriptCalls, before + 1);
  }
  mount();
  root.input('resume', 'Synthetic experience for an interview.');
  await requestQuestion('start', 1);
  await recordAndSend();
  unmount();
  mount();
  finishTranscription('A delayed answer.');
  await settle();
  assert.match(root.innerHTML, /A delayed answer\./);
  assert.equal(interviewNotice(notices[0].id).text, 'A delayed answer.');
  assert.equal(storage.size, 0, 'the default session stays in memory');

  await recordAndSend();
  unmount();
  mount();
  await requestQuestion('next', 2);
  finishTranscription('More from the first question.');
  await settle();
  assert.equal(notices.length, 2);
  assert.equal(interviewNotice(notices[1].id).text, 'More from the first question.');
  assert.doesNotMatch(root.innerHTML, /More from the first question/);

  await recordAndSend();
  unmount();
  mount();
  root.click('reset');
  finishTranscription('Discard this transcription.');
  await settle();
  assert.equal(notices.length, 2);
  assert.equal(interviewNotice(notices[0].id), undefined);

  root.input('resume', 'Start another interview.');
  await requestQuestion('start', 3);
  root.click('record');
  await settle();
  const before = stopped;
  unmount();
  assert.equal(stopped, before + 1, 'leaving stops an active microphone');
  assert.equal(transcriptCalls, 3, 'unsubmitted audio stays on the device');
});
