import {
  findRephraseSets,
  freshRound,
  nextRephraseSet,
  rephraseSets,
  restoreRephrasing,
  totalPhrases,
} from './rephrase-data.js';
import { createRephraseRecorder } from './rephrase-recorder.js';
import { rephraseMatches, rephraseView } from './rephrase-view.js';

const storageKey = 'cadence:work-rephrasing:v1';
let memory;
function readPractice() {
  if (!memory) {
    try {
      memory = restoreRephrasing(JSON.parse(localStorage.getItem(storageKey)));
    } catch {
      memory = restoreRephrasing(null);
    }
  }
  return memory;
}

export function mountRephrasing(
  container,
  { initialId, speak, stopSpeech, setCapturing, notify, onComplete },
) {
  const state = readPractice();
  const root = document.createElement('div');
  container.replaceChildren(root);
  let current =
    rephraseSets.find(set => set.id === initialId) ||
    rephraseSets.find(set => set.id === state.selected);
  state.selected = current.id;
  let lastTick = performance.now();
  let query = '';
  let recorder;
  let recorderIndex;
  let storageFailed = false;
  function round() {
    return (state.rounds[current.id] ??= freshRound(current));
  }

  function trackTime() {
    const now = performance.now();
    if (round().stage === 'recall') round().elapsedMs = (round().elapsedMs || 0) + (now - lastTick);
    lastTick = now;
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      storageFailed = false;
    } catch {
      if (!storageFailed)
        notify('기기에 저장하지 못했어요. 이번 실행 중에는 연습을 이어갈 수 있어요.');
      storageFailed = true;
    }
  }

  function dropRecorder() {
    recorder?.dispose();
    recorder = undefined;
    recorderIndex = undefined;
  }

  function render(focusSelector) {
    const progress = round();
    if (progress.stage !== 'recall' || recorderIndex !== progress.index) dropRecorder();
    root.innerHTML = rephraseView({
      sets: rephraseSets,
      current,
      progress,
      completed: state.completed.length,
      totalPhrases,
      query,
      matches: findRephraseSets(query),
    });
    if (progress.stage === 'recall') {
      recorder ??= createRephraseRecorder({ stopSpeech, setCapturing });
      recorderIndex = progress.index;
      root.querySelector('[data-rp-recorder]').append(recorder.element);
    }
    if (focusSelector) {
      const target = root.querySelector(focusSelector);
      if (target && !target.matches('button, input, textarea, summary, [tabindex]'))
        target.tabIndex = -1;
      target?.focus();
    }
  }

  function select(set) {
    trackTime();
    dropRecorder();
    stopSpeech();
    current = set;
    state.selected = set.id;
    query = '';
    save();
    render('h1');
  }

  root.addEventListener('input', event => {
    if (event.target.dataset.rp === 'work-note') {
      round().workNote = event.target.value.slice(0, 400);
      save();
    }
    if (event.target.dataset.rp === 'answer') {
      round().answers[round().index] = event.target.value.slice(0, 800);
      save();
    }
    if (event.target.dataset.rp === 'query') {
      query = event.target.value;
      root.querySelector('[data-rp-matches]').innerHTML = rephraseMatches(
        findRephraseSets(query),
        current.id,
      );
    }
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-rp]');
    if (!button) return;
    const { rp: action, id, index } = button.dataset;
    const progress = round();
    if (action === 'listen') {
      const variant = current.variants[Number(index)];
      if (variant) {
        recorder?.pause();
        speak(variant.sentence);
      }
      return;
    }
    if (action === 'pick') {
      const set = rephraseSets.find(item => item.id === id);
      if (set) select(set);
      return;
    }
    if (action === 'next') {
      select(nextRephraseSet(current, state.completed));
      return;
    }
    let focus = 'h1';
    trackTime();
    switch (action) {
      case 'start':
      case 'restart':
        if (action === 'restart') {
          progress.index = 0;
          progress.elapsedMs = 0;
          progress.attemptId = undefined;
        }
        progress.attemptId ??= crypto.randomUUID();
        progress.stage = 'recall';
        progress.revealed = false;
        focus = '.rp-stage-title';
        break;
      case 'compare':
        progress.stage = 'compare';
        progress.revealed = false;
        focus = '[data-rp=start]';
        break;
      case 'reveal':
        progress.revealed = true;
        focus = '.rp-plate--open';
        break;
      case 'again':
        progress.revealed = false;
        focus = '.rp-stage-title';
        break;
      case 'advance':
        if (!progress.revealed) return;
        progress.revealed = false;
        if (progress.index + 1 < current.variants.length) {
          progress.index++;
          focus = '.rp-stage-title';
        } else {
          progress.stage = 'done';
          if (!state.completed.includes(current.id)) state.completed.push(current.id);
          onComplete({
            id: progress.attemptId || crypto.randomUUID(),
            date: new Date().toISOString(),
            title: current.title,
            durationSec: Math.round((progress.elapsedMs || 0) / 1000),
            rephrasing: {
              setId: current.id,
              workNote: progress.workNote || '',
              variants: current.variants.map((v, i) => ({
                phrase: v.phrase,
                answer: progress.answers[i],
              })),
            },
          });
        }
        break;
      default:
        return;
    }
    stopSpeech();
    save();
    render(focus);
  });
  render();
  if (initialId === current.id) save();
  return () => {
    trackTime();
    dropRecorder();
    if (round().stage === 'recall' || storageFailed) save();
  };
}
