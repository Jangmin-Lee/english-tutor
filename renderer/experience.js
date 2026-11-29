import { publishResult } from './result-notices.js';
import {
  ANSWER_LIMIT,
  EXPERIENCE_LIMIT,
  followingMidnight,
  homeTrack,
  isDue,
  localFeedback,
  newExperience,
  recordFeedback,
  restoreExperience,
  stageFor,
  tracks,
  trackStatus,
  validFeedback,
  validSource,
  validTrack,
} from './experience-data.js';
import { experienceView } from './experience-view.js';

const storageKey = 'cadence:experience-writing:v1';
let state;
let pending = false;
let updateMountedView;
let storageWarning = '';
let requestError = '';
let canRetry = false;

function practice() {
  if (!state) {
    try {
      state = restoreExperience(JSON.parse(localStorage.getItem(storageKey)));
    } catch {
      state = newExperience();
      storageWarning = '저장된 연습을 읽을 수 없어요. 새 경험으로 시작할 수 있어요.';
    }
  }
  return state;
}

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageWarning = '';
    return true;
  } catch {
    storageWarning =
      '기기에 저장하지 못했어요. 이 창에서는 연습을 계속할 수 있어요. 창을 닫기 전에 저장 공간을 확인해 주세요.';
    return false;
  }
}

export function getExperiencePracticeDays() {
  try {
    const saved = restoreExperience(JSON.parse(localStorage.getItem(storageKey)));
    return Object.values(saved.rounds)
      .flatMap(round => [round.first?.practiceDay, round.second?.practiceDay])
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function experienceNotice(id) {
  for (const [track, round] of Object.entries(practice().rounds)) {
    const answer = [round.first, round.second].find(item => item?.noticeId === id);
    if (answer)
      return {
        title: tracks[track].label + ' · 내 경험 쓰기',
        text: [answer.feedback.language, answer.feedback.reasoning].join('\n'),
      };
  }
}

export function getExperienceHomeStatus() {
  const state = practice();
  if (!state.started) return state.experience.trim() ? '경험 입력 이어서 하기' : '';
  if (pending) return tracks[state.track].label + ' · 피드백 받는 중';
  const now = new Date();
  const id = homeTrack(state, now);
  return tracks[id].label + ' · ' + trackStatus(state.rounds[id], now);
}

export function mountExperience(root, { api, notify, onPracticeDay, fromHome = false } = {}) {
  const session = practice();
  if (fromHome && !pending) {
    const now = new Date();
    const id = homeTrack(session, now);
    const round = session.rounds[id];
    if (isDue(round, now)) {
      session.track = id;
      round.retryStarted = true;
      requestError = '';
      canRetry = false;
      persist();
    }
  }
  let mounted = true;
  let hasKey = false;
  let settingsVersion = 0;
  let confirmReset = false;
  let midnightTimer;
  let visibleReadiness = '';
  const selected = () => session.rounds[session.track];

  function readiness(now) {
    return Object.values(session.rounds)
      .map(r => isDue(r, now))
      .join();
  }

  function render(focusHeading = false) {
    if (!mounted) return;
    const now = new Date();
    const round = selected();
    const track = tracks[session.track];
    const stage = stageFor(session, session.track, now);
    const transfer = stage === 'transfer';
    const focus = document.activeElement;
    const field = root.contains(focus) && focus.dataset.ewField;
    const selection =
      field && typeof focus.selectionStart === 'number'
        ? [focus.selectionStart, focus.selectionEnd]
        : null;
    visibleReadiness = readiness(now);
    root.innerHTML = experienceView({
      stage,
      experience: session.experience,
      source: session.source,
      track: session.track,
      tracks: Object.entries(tracks).map(([id, t]) => ({
        id,
        label: t.label,
        status: trackStatus(session.rounds[id], now),
      })),
      prompt: transfer ? track.transfer : track.prompt,
      condition: transfer || round.second ? track.condition : '',
      transferPrompt: transfer || round.second ? track.transfer : '',
      draft: round.draft,
      firstAnswer: transfer ? '' : round.first?.answer || '',
      firstFeedback: transfer ? null : round.first?.feedback || null,
      secondAnswer: round.second?.answer || '',
      secondFeedback: round.second?.feedback || null,
      dueLabel: round.first?.dueDay || '',
      ready: isDue(round, now),
      hasKey,
      busy: pending,
      confirmReset,
      error: [requestError, storageWarning].filter(Boolean).join(' '),
      canRetry: canRetry && hasKey,
    });
    if (focusHeading) {
      const heading = root.querySelector('h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    } else if (field) {
      const replacement = root.querySelector('[data-ew-field="' + field + '"]');
      replacement?.focus({ preventScroll: true });
      if (selection && replacement?.setSelectionRange) replacement.setSelectionRange(...selection);
    }
  }

  function refreshDay() {
    clearTimeout(midnightTimer);
    const now = new Date();
    if (readiness(now) !== visibleReadiness) render();
    midnightTimer = setTimeout(refreshDay, followingMidnight(now).getTime() - now.getTime() + 50);
  }

  async function refreshKey() {
    const version = ++settingsVersion;
    let next = false;
    try {
      next = Boolean((await api?.getSettings?.())?.hasKey);
    } catch {
      /* Local feedback remains available. */
    }
    if (mounted && version === settingsVersion && hasKey !== next) {
      hasKey = next;
      render();
    }
  }

  async function submit(online) {
    if (pending || confirmReset) return;
    const round = selected();
    const stage = stageFor(session);
    if (stage !== 'draft' && stage !== 'transfer') return;
    if (online && !(hasKey && api?.experienceFeedback)) return;
    const answer = round.draft.trim();
    canRetry = false;
    if (!/[a-z]/i.test(answer) || answer.length > ANSWER_LIMIT) {
      requestError = '피드백을 받을 답안을 영어로 작성해 주세요. 6,000자까지 쓸 수 있어요.';
      render();
      return;
    }
    const track = tracks[session.track];
    const transfer = stage === 'transfer';
    requestError = '';
    pending = true;
    render();
    try {
      let feedback;
      if (online) {
        const result = await api.experienceFeedback({
          track: session.track,
          round: transfer ? 'transfer' : 'first',
          experience: session.experience.trim(),
          answer,
          prompt: transfer ? track.condition + '\n' + track.transfer : track.prompt,
        });
        if (!validFeedback(result))
          throw new Error('AI 피드백을 읽을 수 없어요. 다시 시도해 주세요.');
        feedback = { mode: 'ai', language: result.language, reasoning: result.reasoning };
      } else {
        feedback = localFeedback(session.track, transfer, answer);
      }
      if (!recordFeedback(round, answer, feedback))
        throw new Error('재도전 가능 날짜를 다시 확인해 주세요.');
      const completed = transfer ? round.second : round.first;
      const id = online ? crypto.randomUUID() : '';
      if (id) completed.noticeId = 'feedback:' + id;
      if (persist()) onPracticeDay?.(completed.practiceDay);
      if (id) publishResult('feedback', id, 'experience');
    } catch (error) {
      requestError =
        error?.message || '피드백을 받지 못했어요. 같은 답안으로 다시 시도할 수 있어요.';
      canRetry = online;
    } finally {
      pending = false;
      updateMountedView?.(!requestError);
      window.dispatchEvent(new Event('cadence:experience-feedback'));
    }
  }

  function input(event) {
    const field = event.target.dataset.ewField;
    if (!field || pending || confirmReset) return;
    const stage = stageFor(session);
    const value = event.target.value;
    if (field === 'experience' && stage === 'setup')
      session.experience = value.slice(0, EXPERIENCE_LIMIT);
    else if (field === 'source' && stage === 'setup' && validSource(value)) session.source = value;
    else if (field === 'draft' && ['draft', 'transfer'].includes(stage))
      selected().draft = value.slice(0, ANSWER_LIMIT);
    else return;
    const hadWarning = Boolean(storageWarning);
    persist();
    if (storageWarning && !hadWarning) notify?.(storageWarning);
  }

  function click(event) {
    const button = event.target.closest('[data-ew-action], [data-ew-track]');
    if (!button || button.disabled || pending) return;
    const { ewTrack: track, ewAction: action } = button.dataset;
    if (confirmReset) {
      if (action === 'confirm-reset') {
        try {
          localStorage.removeItem(storageKey);
        } catch {
          storageWarning = '기기에 저장된 연습을 지울 수 없어요. 다시 시도해 주세요.';
          render();
          return;
        }
        Object.assign(session, newExperience());
        storageWarning = requestError = '';
        canRetry = false;
      } else if (action !== 'cancel-reset') return;
      confirmReset = false;
      render(action === 'confirm-reset');
      if (action === 'cancel-reset') root.querySelector('[data-ew-action="reset"]')?.focus();
      return;
    }
    if (track && validTrack(track)) {
      session.track = track;
    } else if (action === 'start' && !session.started) {
      if (!session.experience.trim()) {
        requestError = '연습할 업무 경험을 한국어나 영어로 입력해 주세요.';
        render();
        root.querySelector('[data-ew-field="experience"]')?.focus();
        return;
      }
      session.experience = session.experience.trim();
      session.started = true;
    } else if (['local', 'ai', 'retry'].includes(action)) {
      void submit(action !== 'local');
      return;
    } else if (action === 'transfer' && isDue(selected())) {
      selected().retryStarted = true;
    } else if (action === 'reset') {
      confirmReset = true;
      render();
      root.querySelector('[data-ew-action="cancel-reset"]')?.focus();
      return;
    } else return;
    requestError = '';
    canRetry = false;
    persist();
    render(true);
  }

  updateMountedView = render;
  root.addEventListener('input', input);
  root.addEventListener('click', click);
  window.addEventListener('cadence:settings-changed', refreshKey);
  window.addEventListener('focus', refreshDay);
  document.addEventListener('visibilitychange', refreshDay);
  render();
  refreshDay();
  void refreshKey();
  return () => {
    mounted = false;
    if (updateMountedView === render) updateMountedView = undefined;
    clearTimeout(midnightTimer);
    root.removeEventListener('input', input);
    root.removeEventListener('click', click);
    window.removeEventListener('cadence:settings-changed', refreshKey);
    window.removeEventListener('focus', refreshDay);
    document.removeEventListener('visibilitychange', refreshDay);
  };
}
