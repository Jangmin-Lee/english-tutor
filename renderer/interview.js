import { publishResult } from './result-notices.js';
import { interviewView } from './interview-view.js';
import { createInterviewMic } from './interview-mic.js';
import { isPracticeDay, practiceDay } from './streak.js';

const STORAGE_KEY = 'cadence:interview:v1';
const DOCUMENT_LIMIT = 40000;
const ANSWER_LIMIT = 6000;
const TURN_LIMIT = 10;
const HISTORY_LIMIT = 20;

function freshSession() {
  return {
    phase: 'setup',
    mode: 'mba',
    resume: '',
    jd: '',
    question: null,
    draft: '',
    transcriptions: [],
    turns: [],
    review: null,
    retake: '',
    remember: false,
  };
}

const filled = value => typeof value === 'string' && Boolean(value.trim());
const validQuestion = value =>
  filled(value?.question) &&
  typeof value.school === 'string' &&
  typeof value.schoolNote === 'string';
const validReview = (value, turns) =>
  Number.isInteger(value?.index) &&
  value.index >= 0 &&
  value.index < turns.length &&
  filled(value.feedback) &&
  filled(value.retryTip);

function restoreSession(session) {
  if (
    !session?.remember ||
    !['mba', 'job'].includes(session.mode) ||
    !['setup', 'interview', 'review'].includes(session.phase) ||
    !['resume', 'jd', 'draft', 'retake'].every(field => typeof session[field] === 'string') ||
    !Array.isArray(session.turns) ||
    session.turns.length > TURN_LIMIT ||
    !session.turns.every(turn => filled(turn?.question) && filled(turn.answer)) ||
    (session.phase !== 'setup' &&
      (!session.resume.trim() || (session.mode === 'job' && !session.jd.trim()))) ||
    (session.phase === 'interview' && !validQuestion(session.question)) ||
    (session.phase === 'review' && !validReview(session.review, session.turns))
  )
    return freshSession();
  return {
    ...Object.fromEntries(Object.keys(freshSession()).map(key => [key, session[key]])),
    transcriptions: Array.isArray(session.transcriptions)
      ? session.transcriptions.slice(0, 20)
      : [],
  };
}

// A pending text request stays with its session while the user visits another tab.
// Microphone ownership expires as soon as the user leaves the interview screen.
let session;
let recentQuestions = [];
let busy = '';
let error = '';
let notice = '';
let notifyView;
let draftVersion = 0;

function restore() {
  if (session) return;
  session = freshSession();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return;
    session = restoreSession(saved.session);
    if (Array.isArray(saved.recentQuestions))
      recentQuestions = saved.recentQuestions
        .filter(item => /^[a-f0-9]{64}$/.test(item?.scope) && filled(item.question))
        .slice(-HISTORY_LIMIT)
        .map(item => ({ scope: item.scope, question: item.question, saved: true }));
  } catch {
    notice = '저장한 면접을 불러올 수 없어요. 새 면접을 준비할 수 있어요.';
  }
}

function persist() {
  try {
    const savedQuestions = recentQuestions
      .filter(item => item.saved)
      .map(({ scope, question }) => ({ scope, question }));
    if (session.remember || savedQuestions.length)
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          session: session.remember ? session : null,
          recentQuestions: savedQuestions,
        }),
      );
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    error = '기기 저장소를 변경할 수 없어요. 창을 닫기 전에 저장 설정을 다시 시도해 주세요.';
    return false;
  }
  return true;
}

async function documentScope(materials) {
  const bytes = new TextEncoder().encode(JSON.stringify(materials));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
}

export function interviewNotice(id) {
  restore();
  if (session.review?.noticeId === id)
    return {
      title: '모의면접 피드백',
      text: [session.review.feedback, session.review.retryTip].join('\n'),
    };
  const transcript = session.transcriptions?.find(item => item?.id === id);
  if (transcript) return { title: '모의면접 대화록', text: transcript.text };
}

export function getInterviewPracticeDays() {
  try {
    const saved = restoreSession(JSON.parse(localStorage.getItem(STORAGE_KEY))?.session);
    if (saved.phase !== 'review') return [];
    return [saved.review.practiceDay, saved.retake && saved.review.retakeDay].filter(isPracticeDay);
  } catch {
    return [];
  }
}

export function mountInterview(
  root,
  { api, hasKey = false, speak, stopSpeech, setCapturing, onPracticeDay },
) {
  restore();
  let mounted = true;
  let keyCheck = 0;
  let mic;
  let micState = 'idle';

  // Change only the buttons while typing so Korean IME composition and selection stay intact.
  function updateButtons() {
    const blocked = Boolean(busy) || !['idle', 'failed'].includes(micState);
    const answerReady = Boolean(session.draft.trim());
    const ready = {
      start: hasKey && session.resume.trim() && (session.mode === 'mba' || session.jd.trim()),
      next: hasKey && answerReady && session.turns.length < TURN_LIMIT - 1,
      finish: hasKey && (answerReady || session.turns.length > 0),
      'save-retake': answerReady,
    };
    for (const [action, enabled] of Object.entries(ready)) {
      const button = root.querySelector('[data-iv-action="' + action + '"]');
      if (button) button.disabled = blocked || !enabled;
    }
  }

  function render() {
    if (!mounted) return;
    const focused = document.activeElement;
    const field = root.contains(focused) && focused.dataset.ivField;
    const selection =
      field && typeof focused.selectionStart === 'number'
        ? [focused.selectionStart, focused.selectionEnd]
        : null;
    root.innerHTML = interviewView({
      ...session,
      previousCount: recentQuestions.length,
      busy,
      micState,
      error,
      notice,
      hasKey,
    });
    updateButtons();
    if (field) {
      const replacement = root.querySelector('[data-iv-field="' + field + '"]');
      replacement?.focus({ preventScroll: true });
      if (selection && replacement) replacement.setSelectionRange(...selection);
    }
  }

  async function refreshKey() {
    const version = ++keyCheck;
    if (!api?.getSettings) return;
    try {
      const settings = await api.getSettings();
      if (!mounted || version !== keyCheck) return;
      hasKey = Boolean(settings.hasKey);
    } catch {
      if (!mounted || version !== keyCheck) return;
      hasKey = false;
      error = 'API 연결 설정을 읽지 못했어요. 설정에서 키를 확인해 주세요.';
    }
    render();
  }

  function message(text) {
    error = text;
    notice = '';
    render();
  }

  function releaseMic(finishDispatched = false) {
    const active = mic;
    mic = undefined;
    micState = 'idle';
    active?.dispose({ finishDispatched });
    setCapturing?.(false);
  }

  function microphone() {
    if (mic) return mic;
    const owner = session;
    const version = draftVersion;
    const instance = createInterviewMic({
      api,
      stopSpeech,
      onText(transcript) {
        if (owner !== session || !filled(transcript)) return;
        if (version === draftVersion) {
          session.draft = [session.draft.trimEnd(), transcript.trim()].filter(Boolean).join(' ');
          error = session.draft.length > ANSWER_LIMIT ? '답변을 6,000자 이내로 다듬어 주세요.' : '';
          notice = '녹음한 답변을 글로 옮겼어요. 내용을 확인하고 제출해 주세요.';
        }
        const id = crypto.randomUUID();
        session.transcriptions = [
          { id: 'transcript:' + id, text: transcript.trim() },
          ...(session.transcriptions || []),
        ].slice(0, 20);
        persist();
        publishResult('transcript', id, 'interview');
        notifyView?.();
      },
      onState(next) {
        if (!mounted || mic !== instance) return;
        micState = next;
        setCapturing?.(next === 'permission' || next === 'recording');
        render();
      },
      onError(text) {
        if (owner !== session || version !== draftVersion) return;
        error = text;
        notice = '';
        notifyView?.();
      },
    });
    mic = instance;
    return mic;
  }

  async function submit(action) {
    if (busy || !['idle', 'failed'].includes(micState)) return;
    if ((action === 'start') !== (session.phase === 'setup') || session.phase === 'review') return;
    if (!hasKey || !api?.interview) return message('설정에서 OpenAI API 키를 연결해 주세요.');
    const mode = session.mode;
    const resume = session.resume.trim();
    const jd = mode === 'job' ? session.jd.trim() : '';
    if (!resume || (mode === 'job' && !jd))
      return message(
        !resume ? '이력서 전문을 붙여 넣어 주세요.' : '채용공고 JD 전문을 붙여 넣어 주세요.',
      );
    if (resume.length > DOCUMENT_LIMIT || jd.length > DOCUMENT_LIMIT)
      return message('이력서와 JD는 각각 40,000자까지 입력할 수 있어요.');
    const answer = session.draft.trim();
    const turns = [...session.turns];
    if (action !== 'start') {
      if (!answer && (action === 'next' || !turns.length))
        return message('먼저 영어로 답변을 녹음하거나 입력해 주세요.');
      if (answer.length > ANSWER_LIMIT) return message('답변을 6,000자 이내로 다듬어 주세요.');
      if (answer) turns.push({ question: session.question.question, answer });
      if (turns.length > TURN_LIMIT || (action === 'next' && turns.length >= TURN_LIMIT))
        return message('열 번째 답변을 포함해 면접을 마치고 피드백을 확인해 주세요.');
    }
    ++draftVersion;
    releaseMic();
    stopSpeech();
    busy = action;
    error = notice = '';
    render();
    try {
      const scope = await documentScope([mode, resume, jd]);
      const reviewing = action === 'finish';
      const result = await api.interview({
        action: reviewing ? 'review' : 'question',
        mode,
        resume,
        jd,
        turns,
        previousQuestions: reviewing
          ? []
          : recentQuestions.filter(item => item.scope === scope).map(item => item.question),
      });
      if (reviewing) {
        if (!validReview(result, turns))
          throw new Error('리뷰를 읽을 수 없어요. 다시 시도해 주세요.');
        session.review = {
          ...result,
          noticeId: 'feedback:' + crypto.randomUUID(),
          practiceDay: practiceDay(),
        };
        session.phase = 'review';
        session.question = null;
      } else {
        if (!validQuestion(result)) throw new Error('질문을 읽을 수 없어요. 다시 시도해 주세요.');
        session.question = result;
        session.phase = 'interview';
        if (action === 'start' && mode === 'mba') session.jd = '';
        recentQuestions.push({ scope, question: result.question, saved: session.remember });
        recentQuestions = recentQuestions.slice(-HISTORY_LIMIT);
      }
      session.turns = turns;
      session.draft = '';
      if (persist() && reviewing) onPracticeDay?.(session.review.practiceDay);
      if (reviewing)
        publishResult('feedback', session.review.noticeId.slice('feedback:'.length), 'interview');
    } catch (cause) {
      error =
        cause?.message || '면접 요청을 완료하지 못했어요. 같은 버튼을 눌러 다시 시도해 주세요.';
    } finally {
      busy = '';
      notifyView?.();
      if (mounted && !error && !document.querySelector('dialog[open]')) {
        const nextFocus = root.querySelector(
          session.phase === 'review' ? '#iv-picked-title' : '.iv-question',
        );
        if (nextFocus) {
          nextFocus.tabIndex = -1;
          nextFocus.focus();
        }
      }
    }
  }

  function input(event) {
    const field = event.target.dataset.ivField;
    if (busy) return;
    if (field === 'remember') {
      session.remember = event.target.checked;
      if (!session.remember) recentQuestions.forEach(item => (item.saved = false));
      persist();
      render();
      return;
    }
    if (
      (session.phase === 'setup' && ['resume', 'jd'].includes(field)) ||
      (session.phase !== 'setup' && field === 'draft')
    ) {
      session[field] = event.target.value;
      updateButtons();
      if (session.remember && !persist()) render();
    }
  }

  function click(event) {
    const control = event.target.closest('[data-iv-mode], [data-iv-action]');
    if (!control || control.disabled || busy) return;
    const { ivMode: mode, ivAction: action } = control.dataset;
    if (mode && session.phase === 'setup' && ['mba', 'job'].includes(mode)) {
      session.mode = mode;
      error = notice = '';
      persist();
      render();
      return;
    }
    if (['start', 'next', 'finish'].includes(action)) return void submit(action);
    if (action === 'reset') {
      if (!window.confirm('이 기기의 모든 면접 자료, 답변, 리뷰와 이전 질문 기록을 지울까요?'))
        return;
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        return message('기기 저장소에서 면접 자료를 지울 수 없어요. 다시 시도해 주세요.');
      }
      releaseMic();
      stopSpeech();
      session = freshSession();
      recentQuestions = [];
      error = '';
      notice = '면접 자료와 이전 질문 기록을 모두 지웠어요.';
      render();
      root.querySelector('[data-iv-mode="mba"]')?.focus();
      return;
    } else if (action === 'restart') {
      releaseMic();
      stopSpeech();
      const { mode, resume, jd, remember } = session;
      session = { ...freshSession(), mode, resume, jd, remember };
      error = '';
      notice = '같은 자료로 새 면접을 시작할 수 있어요.';
      persist();
    } else if (action === 'clear-history') {
      recentQuestions = [];
      notice = '기억한 이전 질문을 지웠어요.';
      error = '';
      persist();
    } else if (action === 'speak' && ['idle', 'failed'].includes(micState)) {
      const q = session.question || session.turns[session.review?.index];
      if (q) speak(q.question);
      return;
    } else if (session.phase !== 'setup' && (action === 'record' || action === 'retry-mic')) {
      if (['recording', 'permission'].includes(micState) && action === 'record')
        return microphone().stop();
      if (!hasKey) return message('음성 전사를 사용하려면 설정에서 OpenAI API 키를 연결해 주세요.');
      if (!['idle', 'failed'].includes(micState)) return;
      error = notice = '';
      if (action === 'retry-mic' && micState === 'failed') return microphone().retry();
      return microphone().start();
    } else if (action === 'save-retake' && session.phase === 'review') {
      if (!['idle', 'failed'].includes(micState)) return;
      if (!session.draft.trim()) return message('다시 말한 답변을 녹음하거나 입력해 주세요.');
      if (session.draft.trim().length > ANSWER_LIMIT)
        return message('답변을 6,000자 이내로 다듬어 주세요.');
      ++draftVersion;
      releaseMic();
      session.retake = session.draft.trim();
      session.review.retakeDay = practiceDay();
      session.draft = '';
      error = '';
      notice = '다시 말한 답변을 남겼어요. 첫 답변과 비교해 보세요.';
      if (persist()) onPracticeDay?.(session.review.retakeDay);
    } else return;
    render();
  }

  notifyView = render;
  root.addEventListener('input', input);
  root.addEventListener('click', click);
  window.addEventListener('cadence:settings-changed', refreshKey);
  render();
  void refreshKey();
  return () => {
    mounted = false;
    if (notifyView === render) notifyView = undefined;
    releaseMic(true);
    stopSpeech();
    root.removeEventListener('input', input);
    root.removeEventListener('click', click);
    window.removeEventListener('cadence:settings-changed', refreshKey);
  };
}
