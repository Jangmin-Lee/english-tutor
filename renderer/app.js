import { createDailyReview } from './daily-review.js';
import { beginnerStage, mountBeginner } from './beginner.js';
import { icon } from './icons.js';
import { mountRephrasing } from './rephrase.js';
import {
  getExperienceHomeStatus,
  getExperiencePracticeDays,
  mountExperience,
} from './experience.js';
import { getInterviewPracticeDays, mountInterview } from './interview.js';
import { followingMidnight } from './experience-data.js';
import { scenarios, expressions, freeConversation } from './scenarios.js';
import { meetingBriefs } from './meeting-data.js';
import {
  shellView,
  railWeekView,
  weekBlock,
  heading,
  homeView,
  exploreView,
  scenarioCard,
  dailyBlock,
} from './design.js';
import { isPracticeDay, practiceDay, streakSummary } from './streak.js';
import { celebrationView, streakCard } from './streak-view.js';
import { mountPractice } from './practice.js';
import { createVoicePlayer, narratorLabel, voiceId } from './voice.js';
import { showNotebook, showHistory, showSavedMeetingReview } from './review.js';
import { createLearningController } from './learning-controller.js';
import { mountWorkplace, getWorkplaceJourneyState } from './workplace.js';
import { chooseJourney, homeJourney } from './journey.js';
import { phraseCatalog } from './phrase-catalog.js';
import { showPhraseLibrary } from './phrase-view.js';

const app = document.querySelector('#app');
const modalLayer = document.querySelector('#modal-layer');
const toastElement = document.querySelector('#toast');
const celebration = document.querySelector('#streak-celebration');
const storageKey = 'cadence:studio:v1';
const todayFormat = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'long',
});
const voicePlayer = createVoicePlayer(window.speechSynthesis, window.SpeechSynthesisUtterance);
let state = loadState();
let page = 'home';
let savedReviewId;
let category = '전체';
const phraseBrowseState = { query: '', category: '', topic: '', page: 0 };
const dailyPhrases = [...phraseCatalog.search(), ...expressions];
let practiceCleanup;
let beginnerHome;
let interviewCleanup;
let experienceCleanup;
let calendarTimer;
let displayedDay = practiceDay();
let celebrationTimer;
let workplaceCleanup;
let rephraseCleanup;
let toastTimeout;
const learning = createLearningController(window.cadence, {
  notify: toast,
  earlierCorrections,
  saveLocal: persist,
});

const dailyReview = createDailyReview(window.cadence, {
  layer: modalLayer,
  notify: toast,
  canPrompt: () =>
    ['home', 'explore', 'learning', 'history', 'notebook', 'phrase-library'].includes(page) &&
    !beginnerHome?.isBusy() &&
    !document.querySelector('dialog[open]') &&
    !document.activeElement?.matches('input, textarea, select'),
  navigate: render,
  hasSession: id => state.sessions.some(session => session.id === id),
  refreshLessons: learning.refresh,
});

function loadState() {
  let data;
  try {
    data = JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    data = {};
  }
  return {
    saved: Array.isArray(data.saved)
      ? data.saved.filter(item => typeof item?.text === 'string')
      : [],
    bookmarks: Array.isArray(data.bookmarks)
      ? data.bookmarks.filter(id => scenarios.some(s => s.id === id))
      : [],
    sessions: Array.isArray(data.sessions)
      ? data.sessions.filter(
          item => typeof item?.id === 'string' && Number.isFinite(Date.parse(item.date)),
        )
      : [],
    practiceDays: Array.isArray(data.practiceDays) ? data.practiceDays : null,
    goal: Number.isInteger(data.goal) && data.goal >= 1 && data.goal <= 7 ? data.goal : 3,
    autoSpeak: data.autoSpeak !== false,
    meetingMode: data.meetingMode === 'writing' ? 'writing' : 'speaking',
    narrator: typeof data.narrator === 'string' ? data.narrator : '',
  };
}

function toast(message) {
  clearTimeout(toastTimeout);
  toastElement.textContent = message;
  toastElement.classList.add('visible');
  toastTimeout = setTimeout(() => toastElement.classList.remove('visible'), 3000);
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    toast('기기 저장 공간이 부족해 이번 변경을 보관하지 못했어요.');
    return false;
  }
}

// Import older timestamps once, then keep the calendar date earned on that device.
// Newer source records also carry their day in case a separate calendar write failed.
function restorePracticeDays() {
  const previous = state.practiceDays;
  const dates = new Set((previous || []).filter(isPracticeDay));
  const today = practiceDay();
  for (const record of [...state.sessions, ...getWorkplaceJourneyState().records]) {
    const source = record.practiceDay || (!previous && record.date);
    const day = source && practiceDay(source);
    if (day && day <= today) dates.add(day);
  }
  for (const day of [...getExperiencePracticeDays(), ...getInterviewPracticeDays()]) {
    if (day && day <= today) dates.add(day);
  }
  state.practiceDays = [...dates];
  if (
    state.practiceDays.length !== (previous?.length || 0) ||
    previous?.some((day, i) => state.practiceDays[i] !== day)
  )
    persist();
}

function weekProgress(now = new Date()) {
  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - ((now.getDay() + 6) % 7),
  );
  const practiced = new Set(state.practiceDays);
  const today = practiceDay(now);
  const weekDays = ['월', '화', '수', '목', '금', '토', '일'].map((label, index) => {
    const day = new Date(monday);
    day.setDate(monday.getDate() + index);
    const date = practiceDay(day);
    return {
      label,
      active: date <= today && practiced.has(date),
      today: date === today,
    };
  });
  return { weekDays, weekCount: weekDays.filter(day => day.active).length };
}

function refreshPracticeProgress(now = new Date()) {
  const progress = { goal: state.goal, ...weekProgress(now) };
  const rail = app.querySelector('.cd-rail-week');
  if (rail) rail.outerHTML = railWeekView(progress);
  const card = app.querySelector('[data-streak-card]');
  if (card) card.outerHTML = streakCard(streakSummary(state.practiceDays, now));
  const week = app.querySelector('.cd-week');
  if (week) {
    const focusedNav = week.contains(document.activeElement) && document.activeElement.dataset.nav;
    week.outerHTML = weekBlock({
      ...progress,
      saved: state.saved,
      sessions: state.sessions,
      workplaceCount: getWorkplaceJourneyState().records.length,
    });
    if (focusedNav)
      app.querySelector(`.cd-week [data-nav="${focusedNav}"]`)?.focus({ preventScroll: true });
  }
}

function dailyExpression() {
  const date = new Date();
  const offset = Math.floor(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(2026, 10, 29)) /
      86400000,
  );
  return dailyPhrases[((offset % dailyPhrases.length) + dailyPhrases.length) % dailyPhrases.length];
}

function refreshDailyExpression() {
  const block = app.querySelector('.cd-daily');
  if (!block) return;
  const focused = block.contains(document.activeElement) && document.activeElement.dataset.action;
  block.outerHTML = dailyBlock(dailyExpression(), state.saved);
  if (focused)
    app.querySelector(`.cd-daily [data-action="${focused}"]`)?.focus({ preventScroll: true });
}

function saveExpression(item) {
  if (state.saved.some(p => p.text === item.text)) {
    toast('표현 노트에 저장되어 있어요.');
    return;
  }
  const full = expressions.find(p => p.text === item.text) || {};
  const previous = state.saved;
  state.saved = [{ ...full, ...item }, ...previous];
  if (!persist()) {
    state.saved = previous;
    return false;
  }
  toast('표현 노트에 저장했어요.');
  return true;
}

function removeExpression(text) {
  const previous = state.saved;
  state.saved = state.saved.filter(item => item.text !== text);
  if (!persist()) {
    state.saved = previous;
    return false;
  }
  toast('표현 노트에서 지웠어요.');
  return true;
}

function speak(text) {
  voicePlayer.play(text, state.narrator, { onError: toast });
}

function savePracticeDay(day, record) {
  if (record && state.sessions.some(s => s.id === record.id)) return true;
  const today = practiceDay();
  const earned = isPracticeDay(day) && day <= today && !state.practiceDays.includes(day);
  if (!earned && !record) return true;
  if (earned) state.practiceDays.push(day);
  if (record) state.sessions.unshift({ ...record, practiceDay: day });
  if (!persist()) {
    if (earned) state.practiceDays.pop();
    if (record) state.sessions.shift();
    return false;
  }
  refreshPracticeProgress();
  if (earned && day === today) {
    celebration.hidden = false;
    celebration.innerHTML = celebrationView(streakSummary(state.practiceDays, today));
    clearTimeout(celebrationTimer);
    celebrationTimer = setTimeout(() => {
      celebration.hidden = true;
    }, 6000);
  }
  return true;
}

function writeSession(record) {
  return savePracticeDay(practiceDay(record.date), record);
}

// Older profiles had no per-turn IDs. The session ID and stable history position
// give the same evidence the same identity on every explicit import or retry.
function earlierCorrections() {
  const selected = [];
  for (const session of state.sessions) {
    if (session.scenarioId === freeConversation.id || !Array.isArray(session.history)) continue;
    for (let i = session.history.length - 1; i >= 0; i--) {
      const turn = session.history[i];
      if (turn?.role !== 'user' || !turn.content || !turn.feedback || turn.importedForStudy)
        continue;
      selected.push({
        turn,
        observation: {
          id: turn.observationId || `review-${session.id}-${i}`,
          scenarioId: session.scenarioId,
          title: session.title,
          transcript: turn.content,
          feedback: turn.feedback,
          ...(session.mode ? { mode: session.mode } : {}),
        },
      });
      if (selected.length === 4) return selected;
    }
  }
  return selected;
}

function setMeetingMode(mode) {
  if (!['speaking', 'writing'].includes(mode) || mode === state.meetingMode) return;
  state.meetingMode = mode;
  persist();
}

function revealCurrentTab() {
  const tab = app.querySelector('.cd-tab-item[aria-current="page"]');
  if (tab?.offsetWidth) tab.scrollIntoView({ inline: 'nearest', block: 'nearest' });
}

function refreshExperienceHomeLink() {
  const label = app.querySelector('[data-experience-status]');
  if (!label) return;
  label.textContent = getExperienceHomeStatus() || '경험 입력하기';
}

function mountHomePractice(main, workplace, featured) {
  const entryStage = beginnerStage(state.sessions);
  const isNew =
    !state.sessions.length &&
    !state.practiceDays.length &&
    !workplace.records.length &&
    !Object.keys(workplace.drafts).length &&
    !getExperienceHomeStatus();
  // Keep the acknowledgement in place when a learner finishes the recall they entered here.
  const isPrimary = stage =>
    stage === 'first' ? isNew : stage !== 'complete' || entryStage !== 'complete';
  const card = main.querySelector('[data-beginner-home]');
  const work = main.querySelector('[data-workplace-home]');
  const suggestion = chooseJourney(workplace);
  let wasPrimary;
  return mountBeginner(card, {
    sessions: state.sessions,
    initialExpanded: isPrimary(entryStage),
    isPrimary,
    onStageChange(stage) {
      const primary = isPrimary(stage);
      if (primary === wasPrimary) return;
      wasPrimary = primary;
      // Move the workplace section so keyboard and reading order match the visible priority.
      if (primary) card.after(work);
      else card.before(work);
      work.innerHTML = homeJourney({ suggestion, featured, secondary: primary });
    },
    speak,
    stopSpeech: () => voicePlayer.stop(),
    setCapturing: active => voicePlayer.setCaptureActive(active),
    onComplete: writeSession,
  });
}

function refreshCalendar() {
  clearTimeout(calendarTimer);
  const now = new Date();
  const day = practiceDay(now);
  if (day !== displayedDay) {
    displayedDay = day;
    refreshPracticeProgress(now);
    const label = app.querySelector('[data-calendar-date]');
    if (label) label.textContent = todayFormat.format(now);
    refreshExperienceHomeLink();
    refreshDailyExpression();
    beginnerHome?.refresh();
  }
  calendarTimer = setTimeout(refreshCalendar, followingMidnight(now) - now + 50);
}
window.addEventListener('focus', refreshCalendar);
document.addEventListener('visibilitychange', refreshCalendar);
window.addEventListener('cadence:experience-feedback', refreshExperienceHomeLink);

async function retrySession(id, mode) {
  if (id?.startsWith('adaptive-')) await learning.refresh();
  render('practice', id, mode);
}

function render(next = page, scenarioId, requestedMode, fromExperienceHome = false) {
  setMeetingMode(requestedMode);
  const availableLessons = learning.adaptive.lessons.filter(
    lesson => lesson.quality?.status !== 'needs-review',
  );
  if (
    ['practice', 'meeting'].includes(next) &&
    scenarioId?.startsWith('adaptive-') &&
    !availableLessons.some(lesson => lesson.id === scenarioId)
  ) {
    render('learning');
    toast('삭제했거나 품질 검토를 기다리는 수업이에요. 지난 답변은 연습 기록에서 확인하세요.');
    return;
  }
  const personalBriefs = availableLessons.filter(lesson => lesson.brief);
  const allBriefs = [...meetingBriefs, ...personalBriefs];
  if (next === 'practice' && scenarioId === freeConversation.id) next = 'free';
  const archived =
    scenarioId &&
    state.sessions.find(
      session => session.scenarioId === scenarioId && session.meetingReview?.brief,
    );
  if (next === 'practice' && (archived || allBriefs.some(brief => brief.id === scenarioId)))
    next = 'meeting';
  beginnerHome?.dispose();
  beginnerHome = undefined;
  rephraseCleanup?.();
  rephraseCleanup = undefined;
  learning.unmount();
  practiceCleanup?.();
  practiceCleanup = undefined;
  interviewCleanup?.();
  interviewCleanup = undefined;
  experienceCleanup?.();
  experienceCleanup = undefined;
  workplaceCleanup?.();
  workplaceCleanup = undefined;
  voicePlayer.stop();
  page = next;
  // Read after the cleanups above, so a draft saved while leaving an activity is included.
  const workplace = getWorkplaceJourneyState();
  const context = {
    page,
    dateLabel: todayFormat.format(new Date()),
    goal: state.goal,
    ...weekProgress(),
  };
  app.innerHTML = shellView({ ...context, scenarioId });
  revealCurrentTab();
  const main = app.querySelector('#page-content');
  if (page === 'home') {
    const lastPractice = new Map();
    for (const session of state.sessions) {
      const time = Date.parse(session.date);
      if (time > (lastPractice.get(session.scenarioId) ?? 0))
        lastPractice.set(session.scenarioId, time);
    }
    const featured = [...scenarios].sort(
      (a, b) => (lastPractice.get(a.id) ?? 0) - (lastPractice.get(b.id) ?? 0),
    )[0];
    main.innerHTML = homeView({
      ...context,
      streak: streakSummary(state.practiceDays),
      scenarios,
      phrase: dailyExpression(),
      saved: state.saved,
      bookmarks: state.bookmarks,
      sessions: state.sessions,
      workplaceCount: workplace.records.length,
    });
    beginnerHome = mountHomePractice(main, workplace, featured);
    refreshExperienceHomeLink();
  } else if (page === 'experience') {
    experienceCleanup = mountExperience(main, {
      api: window.cadence,
      notify: toast,
      fromHome: fromExperienceHome,
      onPracticeDay: savePracticeDay,
    });
  } else if (page === 'rephrase') {
    rephraseCleanup = mountRephrasing(main, {
      initialId: scenarioId,
      onComplete: writeSession,
      speak,
      stopSpeech: () => voicePlayer.stop(),
      setCapturing: active => voicePlayer.setCaptureActive(active),
      notify: toast,
    });
  } else if (page === 'explore') {
    main.innerHTML = exploreView({ scenarios, category, bookmarks: state.bookmarks });
  } else if (page === 'learning') {
    learning.mount(main);
  } else if (page === 'interview') {
    interviewCleanup = mountInterview(main, {
      api: window.cadence,
      onPracticeDay: savePracticeDay,
      speak,
      stopSpeech: () => voicePlayer.stop(),
      setCapturing: active => voicePlayer.setCaptureActive(active),
    });
  } else if (page === 'workplace') {
    workplaceCleanup = mountWorkplace(main, {
      saved: state.saved,
      sessions: state.sessions,
      speak,
      notify: toast,
      stopSpeech: () => voicePlayer.stop(),
      initialActivityId: scenarioId,
      initialRecordId: scenarioId?.startsWith('record:') ? scenarioId.slice(7) : undefined,
      onRecordsChanged: day => {
        if (day) savePracticeDay(day);
      },
    });
  } else if (page === 'saved-review') {
    savedReviewId = scenarioId || savedReviewId;
    const entry = state.sessions.find(session => session.id === savedReviewId);
    if (!entry?.meetingReview) {
      render('history');
      return;
    }
    showSavedMeetingReview(main, entry, retrySession);
  } else if (['practice', 'free', 'meeting'].includes(page)) {
    let scenario;
    if (page === 'meeting') {
      const byId =
        allBriefs.find(item => item.id === scenarioId) ||
        (archived && {
          ...meetingBriefs[0],
          id: scenarioId,
          title: archived.title,
          brief: archived.meetingReview.brief,
          role: 'A colleague in the meeting',
        });
      const skillHistory = state.sessions.filter(
        session => !session.mode || session.mode === state.meetingMode,
      );
      const practiced = new Set(skillHistory.map(session => session.scenarioId));
      const lastMeeting = skillHistory.find(session =>
        allBriefs.some(item => item.id === session.scenarioId),
      );
      const nextIndex =
        (allBriefs.findIndex(item => item.id === lastMeeting?.scenarioId) + 1) % allBriefs.length;
      scenario =
        byId || personalBriefs.find(item => !practiced.has(item.id)) || allBriefs[nextIndex];
    } else {
      scenario =
        page === 'free'
          ? freeConversation
          : [...scenarios, ...availableLessons].find(s => s.id === scenarioId);
    }
    if (!scenario) {
      render('learning');
      toast('맞춤 학습에서 수업을 다시 선택해 주세요.');
      return;
    }
    practiceCleanup = mountPractice(main, scenario, {
      meetingMode: state.meetingMode,
      onMeetingMode: setMeetingMode,
      voicePlayer,
      getNarrator: () => state.narrator,
      getAutoSpeak: () => state.autoSpeak,
      onExit: () => render('home'),
      onComplete: writeSession,
      onNextBrief: () =>
        render('meeting', allBriefs[(allBriefs.indexOf(scenario) + 1) % allBriefs.length].id),
      onSettings: openSettings,
      onSaveExpression: item => saveExpression({ ...item, scenarioId: scenario.id }),
      getProductionEnabled: () => learning.adaptive.enabled,
      onObservation: learning.observe,
    });
  } else if (['notebook', 'phrase-library', 'history'].includes(page)) {
    if (page === 'history')
      main.innerHTML = heading('연습 기록', '대화와 업무 영어 연습을 날짜순으로 다시 확인하세요.');
    else if (page === 'phrase-library')
      main.innerHTML = heading(
        '업무 표현 사전',
        '하고 싶은 말을 찾아 듣고, 다시 쓸 표현을 내 노트에 담아 보세요.',
      );
    else main.innerHTML = heading('표현 노트', '저장한 표현을 듣고, 뜻을 떠올려 보세요.');
    const view = document.createElement('div');
    main.append(view);
    if (page === 'notebook')
      showNotebook(view, {
        saved: state.saved,
        onRemove: removeExpression,
        onSpeak: speak,
      });
    else if (page === 'phrase-library')
      showPhraseLibrary(view, {
        catalog: phraseCatalog,
        getSaved: () => state.saved,
        onToggle: item =>
          state.saved.some(p => p.text === item.text)
            ? removeExpression(item.text)
            : saveExpression(item),
        onSpeak: speak,
        browseState: phraseBrowseState,
      });
    else
      showHistory(view, {
        sessions: state.sessions,
        initialId: scenarioId,
        workplaceRecords: workplace.records,
        onWorkplaceReview: id => render('workplace', 'record:' + id),
        onStart: retrySession,
        onReview: id => render('saved-review', id),
        onExplore: () => render('explore'),
      });
  }
  main.tabIndex = -1;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
  dailyReview.onNavigate();
}

app.addEventListener('click', event => {
  const source = event.target.closest('[data-rubric-source]');
  if (source) {
    window.cadence
      .openRubricSource(source.dataset.rubricSource)
      .catch(() => toast('IELTS 공식 기준 문서를 열 수 없어요.'));
    return;
  }
  const el = event.target.closest(
    '[data-nav],[data-start],[data-bookmark],[data-category],[data-action]',
  );
  if (!el) return;
  const { nav, start, bookmark, category: filter, action } = el.dataset;
  if (nav) {
    // A second click on the open activity must keep its recording or draft alive.
    // Workplace uses its section button to return from an activity to the list.
    if (
      nav === page &&
      el.closest('nav') &&
      (['home', 'free', 'meeting', 'rephrase', 'experience', 'learning'].includes(page) ||
        (page === 'interview' && interviewCleanup))
    )
      return;
    if (nav === 'explore') category = '전체';
    render(
      nav,
      el.dataset.rephraseId || el.dataset.journeyId,
      el.dataset.mode,
      el.hasAttribute('data-experience-home'),
    );
    return;
  }
  if (start) {
    render('practice', start);
    return;
  }
  if (bookmark || filter) {
    if (bookmark) {
      const previous = state.bookmarks;
      const exists = previous.includes(bookmark);
      state.bookmarks = exists
        ? state.bookmarks.filter(id => id !== bookmark)
        : [...state.bookmarks, bookmark];
      if (!persist()) {
        state.bookmarks = previous;
        return;
      }
      toast(exists ? '저장한 시나리오에서 지웠어요.' : '시나리오를 저장했어요.');
      if (page === 'home') {
        const card = el.closest('.cd-card');
        const scenario = scenarios.find(item => item.id === bookmark);
        if (card && scenario) {
          card.outerHTML = scenarioCard(scenario, state.bookmarks);
          app.querySelector(`[data-bookmark="${scenario.id}"]`)?.focus({ preventScroll: true });
        }
        return;
      }
    } else category = filter;
    const previousY = window.scrollY;
    render();
    window.scrollTo(0, previousY);
    const selector = bookmark ? '[data-bookmark]' : '[data-category]';
    [...app.querySelectorAll(selector)]
      .find(button =>
        bookmark ? button.dataset.bookmark === bookmark : button.dataset.category === filter,
      )
      ?.focus({ preventScroll: true });
    return;
  }
  if (action === 'daily-review') dailyReview.open();
  if (action === 'settings') openSettings();
  if (action === 'hear-daily') speak(dailyExpression().text);
  if (action === 'save-daily') {
    const item = dailyExpression();
    if (state.saved.some(p => p.text === item.text)) removeExpression(item.text);
    else saveExpression(item);
    refreshDailyExpression();
    refreshPracticeProgress();
  }
});

let activeSettings;
function openSettings() {
  if (activeSettings) return activeSettings;
  window.dispatchEvent(new Event('cadence:settings-opening'));
  voicePlayer.stop();
  const opener = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'settings-dialog';
  dialog.setAttribute('aria-labelledby', 'settings-title');
  dialog.innerHTML = `<div class="settings-head"><h2 id="settings-title">학습 설정</h2>
    <button type="button" class="icon-button" data-close aria-label="설정 닫기">${icon('x', 19)}</button></div>
    <form class="settings-form">
      <label class="field-label" for="api-key">OpenAI API 키</label>
      <p id="key-status" class="field-hint" role="status">연결 정보를 확인하고 있어요.</p>
      <input type="password" id="api-key" placeholder="sk-…" autocomplete="off" spellcheck="false" aria-describedby="key-status">
      <button type="button" class="setting-secondary" data-open-keys>OpenAI에서 API 키 발급받기 ↗</button>
      <p class="field-hint">AI 대화를 시작하면 녹음과 대화 내용이 OpenAI로 전송되며 API 사용료가 발생해요. 가이드 연습은 키 없이 이용할 수 있어요.</p>
      <button type="button" class="setting-secondary" data-remove hidden>저장한 키 지우기</button>
      <div class="setting-row"><label class="field-label" for="voice">튜터 답변 자동 재생</label>
      <input type="checkbox" id="voice" ${state.autoSpeak ? 'checked' : ''}></div>
      <label class="field-label" for="narrator">영어 목소리</label>
      <div class="setting-row"><select id="narrator" aria-describedby="narrator-info"></select>
      <button type="button" class="setting-secondary" data-preview>미리 듣기</button></div>
      <p class="field-hint" id="narrator-info" role="status"></p>
      <div class="setting-row"><label class="field-label" for="goal">주간 연습 목표</label>
      <select id="goal">${[1, 2, 3, 4, 5, 6, 7].map(day => `<option value="${day}" ${day === state.goal ? 'selected' : ''}>주 ${day}일</option>`).join('')}</select></div>
      <details data-local-data>
        <summary class="field-label">이 Mac의 학습 데이터</summary>
        <p class="field-hint">연습 기록, 전사문, 피드백과 저장하기로 한 면접 자료는 이 Mac에 보관해요. 모든 로컬 기록과 저장한 키를 지우려면 아래에서 폴더를 열고 Cadence를 완전히 종료한 뒤 해당 폴더를 휴지통으로 옮기세요.</p>
        <button type="button" class="setting-secondary" data-open-privacy>개인정보 처리 안내 ↗</button>
        <button type="button" class="setting-secondary" data-open-data>학습 데이터 폴더 열기</button>
      </details>
      <p class="setting-error" role="alert"></p>
      <button type="submit" class="setting-primary">설정 저장</button>
    </form>`;
  modalLayer.append(dialog);
  dialog.showModal();
  const narratorSelect = dialog.querySelector('#narrator');
  const narratorInfo = dialog.querySelector('#narrator-info');
  const preview = dialog.querySelector('[data-preview]');
  let draftNarrator = state.narrator;
  function updateNarrators() {
    const available = voicePlayer.voices();
    const suggested = available[0];
    const availableSelection = available.some(v => voiceId(v) === draftNarrator);
    const defaultOption = new Option(
      suggested ? '자동 선택 · ' + narratorLabel(suggested) : '자동 선택',
      '',
    );
    narratorSelect.replaceChildren(
      defaultOption,
      ...available.map(v => new Option(narratorLabel(v), voiceId(v))),
    );
    if (draftNarrator && !availableSelection) {
      narratorSelect.add(new Option('기존 선택 · 현재 자동 선택 사용', draftNarrator));
    }
    narratorSelect.value = draftNarrator;
    preview.disabled = !suggested;
    narratorInfo.textContent = suggested
      ? '튜터 답변과 표현 듣기에 같은 목소리를 사용해요. 기기에서 재생하며 추가 요금은 없어요.'
      : '사용 가능한 영어 목소리를 찾는 중이에요. 목록이 비어 있으면 기기의 읽기 음성에 영어를 추가해 주세요.';
  }
  narratorSelect.onchange = () => {
    draftNarrator = narratorSelect.value;
    voicePlayer.stop('preview');
  };
  preview.onclick = () =>
    voicePlayer.play(
      'Let’s practice together. What would you like to talk about today?',
      draftNarrator,
      {
        kind: 'preview',
        onError: message => {
          narratorInfo.textContent = message;
        },
      },
    );
  const stopUpdatingNarrators = voicePlayer.onVoicesChanged(updateNarrators);
  updateNarrators();
  const keyInput = dialog.querySelector('#api-key');
  const status = dialog.querySelector('#key-status');
  const error = dialog.querySelector('.setting-error');
  const removeBtn = dialog.querySelector('[data-remove]');
  const submitBtn = dialog.querySelector('[type=submit]');
  const bridge = window.cadence;
  const openKeys = dialog.querySelector('[data-open-keys]');
  openKeys.hidden = !bridge?.openKeyPage;
  openKeys.onclick = () =>
    bridge.openKeyPage().catch(() => {
      error.textContent = '브라우저에서 platform.openai.com/api-keys를 열어 주세요.';
    });
  const openData = dialog.querySelector('[data-open-data]');
  dialog.querySelector('[data-local-data]').hidden = !bridge?.openDataFolder;
  const openPrivacy = dialog.querySelector('[data-open-privacy]');
  openPrivacy.hidden = !bridge?.openPrivacyGuide;
  openPrivacy.onclick = () =>
    bridge.openPrivacyGuide().catch(() => {
      error.textContent = '개인정보 안내를 열 수 없어요. 인터넷 연결을 확인해 주세요.';
    });
  openData.onclick = async () => {
    error.textContent = '';
    try {
      await bridge.openDataFolder();
    } catch (err) {
      error.textContent = err.message;
    }
  };
  const sync = ({ source, hasStoredKey = source === 'stored' }) => {
    status.textContent =
      source === 'environment'
        ? '환경 변수에 설정된 키를 사용하고 있어요.'
        : source === 'stored'
          ? '이 Mac의 암호화 저장소에 키가 저장되어 있어요.'
          : bridge
            ? '개인 키를 입력하면 Whisper 전사와 AI 대화를 사용할 수 있어요.'
            : 'API 키는 Cadence 데스크톱 앱에서 연결할 수 있어요.';
    keyInput.disabled = !bridge || source === 'environment';
    removeBtn.hidden = !hasStoredKey;
  };
  if (bridge)
    bridge
      .getSettings()
      .then(sync)
      .catch(err => {
        error.textContent = err.message;
        sync({ source: 'none' });
      });
  else sync({ source: 'none' });
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    )
      dialog.close();
  });
  removeBtn.onclick = async () => {
    removeBtn.disabled = true;
    try {
      const settings = await bridge.setKey('');
      sync(settings);
      keyInput.value = '';
      window.dispatchEvent(new Event('cadence:settings-changed'));
      toast('이 기기에 저장한 키를 지웠어요.');
    } catch (err) {
      error.textContent = err.message;
    } finally {
      removeBtn.disabled = false;
    }
  };
  dialog.querySelector('form').onsubmit = async event => {
    event.preventDefault();
    error.textContent = '';
    submitBtn.disabled = true;
    try {
      if (!keyInput.disabled && keyInput.value.trim()) await bridge.setKey(keyInput.value.trim());
      state.goal = Number(dialog.querySelector('#goal').value);
      state.autoSpeak = dialog.querySelector('#voice').checked;
      state.narrator = draftNarrator;
      persist();
      window.dispatchEvent(new Event('cadence:settings-changed'));
      dialog.close();
      if (page === 'home') refreshPracticeProgress();
      else if (
        ![
          'rephrase',
          'practice',
          'free',
          'learning',
          'meeting',
          'workplace',
          'interview',
          'experience',
        ].includes(page)
      )
        render();
      toast('학습 설정을 저장했어요.');
    } catch (err) {
      error.textContent = err.message;
    } finally {
      submitBtn.disabled = false;
    }
  };
  activeSettings = new Promise(resolve =>
    dialog.addEventListener(
      'close',
      () => {
        stopUpdatingNarrators();
        voicePlayer.stop('preview');
        keyInput.value = '';
        dialog.remove();
        activeSettings = undefined;
        opener?.focus?.({ preventScroll: true });
        resolve();
      },
      { once: true },
    ),
  );
  return activeSettings;
}
window.matchMedia('(max-width: 899px)').addEventListener('change', revealCurrentTab);
window.addEventListener('beforeunload', () => {
  clearTimeout(calendarTimer);
  clearTimeout(celebrationTimer);
  beginnerHome?.dispose();
  experienceCleanup?.();
  rephraseCleanup?.();
  interviewCleanup?.();
  practiceCleanup?.();
  workplaceCleanup?.();
  voicePlayer.stop();
});
restorePracticeDays();
render();
refreshCalendar();
learning.start();
dailyReview.start();
