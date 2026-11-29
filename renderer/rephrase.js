import {
  findRephraseSets,
  freshRound,
  nextRephraseSet,
  rephraseSets,
  restoreRephrasing,
  totalPhrases,
} from './rephrase-data.js';
import { createRephraseRecorder } from './rephrase-recorder.js';
import {
  rephraseCountLabel,
  rephraseLibrary,
  rephraseMatches,
  rephraseView,
} from './rephrase-view.js';

const storageKey = 'cadence:work-rephrasing:v1';
const pageSize = 8;
const categoryCounts = new Map();
for (const set of rephraseSets)
  categoryCounts.set(set.category, (categoryCounts.get(set.category) || 0) + 1);
const categories = [
  { name: '', count: rephraseSets.length },
  ...Array.from(categoryCounts, ([name, count]) => ({ name, count })),
];
// Keep the place in the catalog while changing tabs. Search text stays in this window.
const browse = { query: '', category: '', limit: pageSize, returnId: '', scrollY: 0 };
let libraryFocus = '';
let libraryScroll = 0;
let lastScreen;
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
  const savedRound = state.rounds[state.selected];
  const resumeSaved =
    savedRound?.stage === 'recall' ||
    (savedRound?.stage === 'compare' && (savedRound.workNote || savedRound.attemptId));
  let current = rephraseSets.find(set => set.id === initialId);
  if (!current && (lastScreen === 'exercise' || (!lastScreen && resumeSaved)))
    current = rephraseSets.find(set => set.id === state.selected);
  let lastTick = performance.now();
  let recorder;
  let recorderIndex;
  let storageFailed = false;
  function round() {
    return (state.rounds[current.id] ??= freshRound(current));
  }

  function trackTime() {
    const now = performance.now();
    const progress = current && state.rounds[current.id];
    if (progress?.stage === 'recall')
      progress.elapsedMs = (progress.elapsedMs || 0) + (now - lastTick);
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
    lastScreen = 'exercise';
    const progress = round();
    if (progress.stage !== 'recall' || recorderIndex !== progress.index) dropRecorder();
    root.innerHTML = rephraseView({
      sets: rephraseSets,
      current,
      progress,
      completed: state.completed.length,
      totalPhrases,
      nextTitle: nextRephraseSet(current, state.completed).title,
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

  function libraryState() {
    const all = findRephraseSets(browse.query);
    return {
      ...browse,
      categories,
      matches: browse.category ? all.filter(set => set.category === browse.category) : all,
      allCount: all.length,
      rounds: state.rounds,
      completed: state.completed,
    };
  }

  function showLibrary() {
    lastScreen = 'library';
    root.innerHTML = rephraseLibrary(libraryState());
  }

  function updateMatches() {
    const library = libraryState();
    root.querySelector('[data-rp-matches]').innerHTML = rephraseMatches(library);
    root.querySelector('[data-rp-status]').textContent = rephraseCountLabel(
      browse.query,
      library.matches.length,
    );
  }

  function backToLibrary() {
    trackTime();
    save();
    dropRecorder();
    stopSpeech();
    current = undefined;
    showLibrary();
    const row =
      browse.returnId &&
      root.querySelector('[data-rp="pick"][data-id="' + CSS.escape(browse.returnId) + '"]');
    (row || root.querySelector('[data-rp=query]')).focus({ preventScroll: true });
    window.scrollTo(0, row ? browse.scrollY : 0);
  }

  function select(set) {
    trackTime();
    dropRecorder();
    stopSpeech();
    current = set;
    state.selected = set.id;
    save();
    render('.rp-title');
    window.scrollTo(0, 0);
  }

  function libraryAction(button) {
    const { rp: action, id, rpCategory } = button.dataset;
    if (action === 'pick') {
      const set = rephraseSets.find(item => item.id === id);
      if (!set) return;
      browse.returnId = id;
      browse.scrollY = window.scrollY;
      select(set);
      return;
    }
    if (action === 'more') {
      const firstNew = browse.limit;
      browse.limit += pageSize;
      updateMatches();
      root.querySelectorAll('[data-rp=pick]')[firstNew]?.focus();
      return;
    }
    if (!['clear', 'category', 'widen'].includes(action)) return;
    const search = root.querySelector('[data-rp=query]');
    if (action === 'clear') {
      browse.query = '';
      search.value = '';
    }
    browse.category = action === 'category' ? rpCategory : '';
    browse.limit = pageSize;
    browse.returnId = '';
    for (const filter of root.querySelectorAll('[data-rp=category]'))
      filter.setAttribute('aria-pressed', String(filter.dataset.rpCategory === browse.category));
    updateMatches();
    (action === 'category' ? button : search).focus();
  }

  root.addEventListener('focusin', event => {
    const control = event.target.closest('[data-rp]');
    if (current || !control) return;
    const { rp, id, rpCategory } = control.dataset;
    libraryFocus = '[data-rp="' + CSS.escape(rp) + '"]';
    if (id) libraryFocus += '[data-id="' + CSS.escape(id) + '"]';
    if (rpCategory !== undefined)
      libraryFocus += '[data-rp-category="' + CSS.escape(rpCategory) + '"]';
  });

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
      browse.query = event.target.value;
      browse.limit = pageSize;
      browse.returnId = '';
      updateMatches();
    }
  });
  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-rp]');
    if (!button) return;
    if (!current) {
      libraryAction(button);
      return;
    }
    const { rp: action, index } = button.dataset;
    const progress = round();
    if (action === 'listen') {
      const variant = current.variants[Number(index)];
      if (variant) {
        recorder?.pause();
        speak(variant.sentence);
      }
      return;
    }
    if (action === 'browse') {
      backToLibrary();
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
        if (progress.index + 1 < current.variants.length) {
          progress.index++;
          focus = '.rp-stage-title';
        } else {
          const saved = onComplete({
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
          if (saved === false) return;
          progress.stage = 'done';
          if (!state.completed.includes(current.id)) state.completed.push(current.id);
        }
        progress.revealed = false;
        break;
      default:
        return;
    }
    stopSpeech();
    save();
    render(focus);
  });
  if (current) {
    state.selected = current.id;
    render();
    if (initialId === current.id) save();
  } else {
    const returning = lastScreen === 'library';
    showLibrary();
    if (returning) {
      // The app shell focuses its main landmark and resets scroll after mounting a tab.
      queueMicrotask(() => {
        if (!root.isConnected || current) return;
        if (libraryFocus) root.querySelector(libraryFocus)?.focus({ preventScroll: true });
        window.scrollTo(0, libraryScroll);
      });
    }
  }
  return () => {
    if (!current) libraryScroll = window.scrollY;
    trackTime();
    dropRecorder();
    if ((current && round().stage === 'recall') || storageFailed) save();
  };
}
