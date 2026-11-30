import { beginnerView } from './beginner-view.js';
import { createRephraseRecorder } from './rephrase-recorder.js';
import { scenarios } from './scenarios.js';
import { isPracticeDay, practiceDay } from './streak.js';

const lesson = 'cafe-order-v1';
const order = scenarios.find(scenario => scenario.id === 'cafe-order').phrases[0];
const drafts = new WeakMap();

export function beginnerStage(sessions, today = practiceDay()) {
  let firstDay = '';
  let recallDay = '';
  for (const entry of sessions) {
    if (entry?.beginnerLesson !== lesson) continue;
    const day = isPracticeDay(entry.practiceDay)
      ? entry.practiceDay
      : typeof entry.date === 'string' && practiceDay(entry.date);
    if (!day) continue;
    if (entry.beginnerStep === 'first' && (!firstDay || day < firstDay)) firstDay = day;
    if (entry.beginnerStep === 'recall' && day > recallDay) recallDay = day;
  }
  if (!firstDay) return 'first';
  if (recallDay > firstDay) return 'complete';
  if (today <= firstDay) return 'waiting';
  // ISO calendar labels are compared at UTC midnight so local DST cannot change their distance.
  return Date.parse(today) - Date.parse(firstDay) === 86400000 ? 'recall' : 'overdue';
}

function lessonStep(stage) {
  if (stage === 'first') return 'first';
  if (stage === 'recall' || stage === 'overdue') return 'recall';
  return '';
}

export function answerPrompt(text, step) {
  const target = step === 'first' ? 'tea' : 'coffee';
  const words = (text.toLowerCase().match(/[a-z]+/g) || []).join(' ');
  if (!words.split(' ').includes(target) || /\blatte\b/.test(words)) {
    if (step === 'recall') return '오늘 주문할 음료는 커피예요. 전에 연습한 표현에 넣어 보세요.';
    return '예문의 latte를 tea로 바꿔 주문해 보세요.';
  }
  if (!new RegExp('\\bcould i get\\b.*\\b' + target + '\\b').test(words)) {
    return step === 'first'
      ? 'Could I get으로 시작해서 원하는 음료까지 한 문장으로 적어 보세요.'
      : '연습한 주문 표현부터 음료까지 한 문장으로 적어 보세요. 막히면 힌트를 열어 보세요.';
  }
  return '';
}

export function mountBeginner(
  root,
  {
    sessions,
    speak,
    stopSpeech,
    setCapturing,
    onComplete,
    initialExpanded = true,
    isPrimary,
    onStageChange,
  },
) {
  let stage = beginnerStage(sessions);
  const draft = drafts.get(sessions);
  const continuing = draft && draft.step === lessonStep(stage);
  let expanded = continuing ? draft.expanded : initialExpanded;
  let typing = continuing && draft.typing;
  let answer = continuing ? draft.answer : '';
  let hint = continuing && draft.hint;
  let recorder;
  let hasTake = false;
  let capturing = false;
  let disposed = false;
  let elapsed = continuing ? draft.elapsed : 0;
  let started;
  const elapsedMs = () => elapsed + (started === undefined ? 0 : performance.now() - started);
  const events = new AbortController();
  const find = selector => root.querySelector(selector);
  const control = name => find('[data-beginner-action="' + name + '"]');

  function sync() {
    const finish = control('finish');
    if (finish) finish.disabled = capturing || !(typing ? answer.trim() : hasTake);
    for (const el of [control('type'), control('listen'), find('[data-beginner-answer]')]) {
      if (el) el.disabled = capturing;
    }
  }

  function showTyping() {
    const field = find('[data-beginner-answer]');
    if (!field) return;
    field.hidden = !typing;
    const panel = find('[data-beginner-type-panel]');
    if (panel) panel.hidden = !typing;
    field.value = answer;
    control('type')?.setAttribute('aria-expanded', String(typing));
  }

  function view() {
    return beginnerView({
      stage,
      expanded,
      hint,
      typing,
      primary: !!isPrimary?.(stage),
      example: order.example,
    });
  }

  function render() {
    recorder?.dispose();
    recorder = undefined;
    hasTake = false;
    root.innerHTML = view();
    const slot = find('[data-beginner-mic]');
    if (slot) {
      recorder = createRephraseRecorder({
        stopSpeech,
        setCapturing(active) {
          capturing = active;
          if (active) started ??= performance.now();
          setCapturing(active);
          sync();
        },
        onTakeReady() {
          hasTake = true;
          typing = false;
          showTyping();
          feedback('');
          sync();
        },
      });
      slot.append(recorder.element);
    }
    showTyping();
    sync();
  }

  function feedback(message) {
    const status = find('[data-beginner-status]');
    if (status) status.textContent = message;
  }

  function refresh() {
    if (disposed) return;
    const next = beginnerStage(sessions);
    if (next === stage) return;
    const sameExercise = lessonStep(stage) && lessonStep(stage) === lessonStep(next);
    stage = next;
    onStageChange?.(stage);
    // Yesterday's cue becomes a late-review cue even when the learner is midway through
    // speaking. Move the same live controls back into the new copy and preserve their values.
    if (sameExercise && expanded) {
      const focused = root.contains(document.activeElement) ? document.activeElement : null;
      const fresh = document.createElement('div');
      fresh.innerHTML = view();
      for (const selector of [
        '[data-beginner-mic]',
        '[data-beginner-type-panel]',
        '[data-beginner-status]',
      ]) {
        const current = find(selector);
        const updated = fresh.querySelector(selector);
        if (current && updated) updated.replaceWith(current);
      }
      root.replaceChildren(...fresh.childNodes);
      if (focused && root.contains(focused)) focused.focus({ preventScroll: true });
      sync();
      return;
    }
    drafts.delete(sessions);
    expanded = stage === 'recall' || stage === 'overdue';
    answer = '';
    typing = hint = false;
    elapsed = 0;
    started = undefined;
    render();
  }

  function finish() {
    refresh();
    const step = lessonStep(stage);
    if (!step || capturing || !(typing ? answer.trim() : hasTake)) return;
    const text = answer.trim();
    if (typing) {
      const prompt = answerPrompt(text, step);
      if (prompt) {
        feedback(prompt);
        find('[data-beginner-answer]')?.focus();
        return;
      }
    }
    // A lesson step can only be completed once per profile. A retry uses the same identity.
    const record = {
      id: 'beginner-' + lesson + '-' + step,
      beginnerLesson: lesson,
      beginnerStep: step,
      date: new Date().toISOString(),
      title: step === 'first' ? '첫 주문 · 한 단어 바꿔 말하기' : '다시 주문하기 · 표현 떠올리기',
      durationSec: Math.max(1, Math.round(elapsedMs() / 1000)),
      turns: 1,
      history: [{ role: 'user', content: typing ? text : '기기에서 음성으로 주문을 연습했어요.' }],
    };
    let saved;
    try {
      saved = onComplete(record);
    } catch {
      saved = false;
    }
    if (!saved) {
      feedback('연습 기록을 저장하지 못했어요. 내 답을 그대로 두었으니 다시 완료해 보세요.');
      return;
    }
    refresh();
    find('h1, h2')?.focus({ preventScroll: true });
  }

  root.addEventListener(
    'click',
    event => {
      const button = event.target.closest('[data-beginner-action]');
      if (!button || button.disabled || !root.contains(button)) return;
      started ??= performance.now();
      switch (button.dataset.beginnerAction) {
        case 'expand':
          expanded = true;
          render();
          (control('listen') || find('[data-rp-mic]'))?.focus({ preventScroll: true });
          break;
        case 'listen':
          if (capturing || !(stage === 'first' || hint)) break;
          recorder?.pause();
          speak(order.example);
          break;
        case 'type':
          if (capturing) break;
          typing = !typing;
          showTyping();
          feedback('');
          if (typing) find('[data-beginner-answer]')?.focus();
          sync();
          break;
        case 'hint': {
          const panel = find('[data-beginner-hint]');
          if (!panel) break;
          hint = !hint;
          panel.hidden = !hint;
          const template = find('[data-beginner-hint-template]');
          if (hint && template) panel.replaceChildren(template.content.cloneNode(true));
          if (!hint) {
            stopSpeech();
            panel.replaceChildren();
          }
          button.setAttribute('aria-expanded', String(hint));
          sync();
          break;
        }
        case 'finish':
          finish();
          break;
      }
    },
    { signal: events.signal },
  );

  root.addEventListener(
    'input',
    event => {
      if (!event.target.matches('[data-beginner-answer]')) return;
      started ??= performance.now();
      answer = event.target.value;
      feedback('');
      sync();
    },
    { signal: events.signal },
  );

  onStageChange?.(stage);
  render();
  return {
    refresh,
    isBusy: () =>
      !!lessonStep(stage) && (capturing || hasTake || !!answer || started !== undefined),
    dispose() {
      disposed = true;
      if (lessonStep(stage) && started !== undefined) {
        drafts.set(sessions, {
          step: lessonStep(stage),
          expanded,
          typing,
          answer,
          hint,
          elapsed: elapsedMs(),
        });
      }
      events.abort();
      recorder?.dispose();
      stopSpeech();
    },
  };
}
