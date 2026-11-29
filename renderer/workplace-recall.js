// Workplace recall activities: spaced recall of saved expressions (spaced),
// listening for exact amounts, times and dates (precision), and reusing an
// expression in a new workplace situation (transfer).
// Nothing is imported from the hub: data, persistence and speech arrive via ctx.

const TASKS = ['spaced', 'precision', 'transfer'];
const DAY = 86400000;
const MAX_DATE = 8.64e15;
const MAX_PHRASE = 200;

/* ---------- text helpers ---------- */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ESCAPES[char]);
const list = value => (Array.isArray(value) ? value : []);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const clean = (value, max = 400) =>
  typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
const row = (label, text) => ({ label: clean(String(label), 80), text: clean(String(text), 600) });
const pad = value => String(value).padStart(2, '0');

// Case, typographic quotes, width and punctuation never decide whether two answers match.
// (Quote marks are folded first: NFKC would split a typed acute accent into a space.)
const fold = value =>
  String(value ?? '')
    .replace(/[’‘ʼ`´]/g, "'")
    .normalize('NFKC')
    .toLowerCase();
const normalize = value =>
  fold(value)
    .replace(/[^\p{L}\p{N}'\s]/gu, ' ')
    .replace(/(^|\s)'+|'+(?=\s|$)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
const tokens = value => {
  const text = normalize(value);
  return text ? text.split(' ') : [];
};
const containsPhrase = (text, phrase) => {
  const needle = normalize(phrase);
  return Boolean(needle) && ` ${normalize(text)} `.includes(` ${needle} `);
};

/* ---------- seeded variety ---------- */

function prng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (rand, items) => items[Math.floor(rand() * items.length)];
const between = (rand, min, max) => min + Math.floor(rand() * (max - min + 1));
function shuffled(rand, items) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(rand() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}
const newSeed = () => Math.floor(Math.random() * 0x100000000);
const validSeed = value => Number.isInteger(value) && value >= 0 && value <= 0xffffffff;

/* ---------- DOM helpers ---------- */

function showError(root, message, selector) {
  const box = root.querySelector('[data-wl-error]');
  if (box) {
    box.textContent = message;
    box.hidden = false;
  }
  const field = selector ? root.querySelector(selector) : null;
  if (!field) return;
  if (field.matches('input:not([type="radio"]), textarea, select'))
    field.setAttribute('aria-invalid', 'true');
  field.focus();
}

function clearError(root) {
  const box = root.querySelector('[data-wl-error]');
  if (!box || box.hidden) return;
  box.hidden = true;
  box.textContent = '';
  for (const field of root.querySelectorAll('[aria-invalid]'))
    field.removeAttribute('aria-invalid');
}

function focusOn(root, selector) {
  const target = root.querySelector(selector);
  if (!target || typeof target.focus !== 'function') return;
  target.focus();
  if (!target.matches('input[type="text"], textarea')) return;
  try {
    target.setSelectionRange(target.value.length, target.value.length);
  } catch {
    /* caret placement is a nicety */
  }
}

function actionButton(event, root) {
  const target = event.target;
  const button =
    target && typeof target.closest === 'function'
      ? target.closest('button[data-wl-action]')
      : null;
  return button && root.contains(button) && !button.disabled && button.type !== 'submit'
    ? button
    : null;
}

/* ---------- mount ---------- */

function createEnv(root, id, task, ctx) {
  const controller = new AbortController();
  let alive = true;
  let finished = false;
  const call = (name, ...args) => {
    if (typeof ctx[name] !== 'function') return false;
    try {
      // A hub call that answers false refused the request; no return value counts as success.
      return ctx[name](...args) !== false;
    } catch (error) {
      console.error(`[workplace-recall] ctx.${name}`, error);
      return false;
    }
  };
  return {
    root,
    task,
    ctx,
    saved: list(ctx.saved),
    records: list(ctx.records).filter(
      record =>
        isObject(record) &&
        (record.activityId === id ||
          (Boolean(task) &&
            String(record.activityId ?? '')
              .toLowerCase()
              .includes(task))),
    ),
    draft: isObject(ctx.draft) && ctx.draft.v === 1 && ctx.draft.task === task ? ctx.draft : {},
    canSpeak: typeof ctx.speak === 'function',
    alive: () => alive,
    on(type, handler) {
      root.addEventListener(
        type,
        event => {
          if (!alive) return;
          try {
            handler(event);
          } catch (error) {
            console.error('[workplace-recall]', error);
            call('notify', '방금 동작을 처리하지 못했어요. 다시 시도해 주세요.');
          }
        },
        { signal: controller.signal },
      );
    },
    notify(message) {
      call('notify', message);
    },
    speak(text) {
      if (!alive || !text) return;
      if (!call('speak', text)) call('notify', '이 화면에서는 영어 음성을 재생할 수 없어요.');
    },
    quiet() {
      call('stopSpeech');
    },
    // The schedule write must still land if an earlier hub call remounted this activity.
    setSchedule: (phrase, entry) => call('setSchedule', phrase, entry),
    saveDraft(data) {
      if (alive && !finished) call('saveDraft', { v: 1, task, ...data });
    },
    clearDraft() {
      if (alive && !finished) call('saveDraft', {});
    },
    finish(record) {
      if (!alive || finished) return;
      call('stopSpeech');
      finished = true;
      if (!call('finish', record)) {
        finished = false;
        call('notify', '기록을 저장하지 못했어요. 잠시 후 다시 눌러 주세요.');
      }
    },
    cleanup() {
      if (!alive) return;
      alive = false;
      controller.abort();
      call('stopSpeech');
    },
  };
}

export function mountRecall(root, id, ctx) {
  if (!root || typeof root.addEventListener !== 'function') return () => {};
  const task = TASKS.find(name =>
    String(id ?? '')
      .toLowerCase()
      .includes(name),
  );
  const env = createEnv(root, id, task, isObject(ctx) ? ctx : {});
  try {
    if (!task) throw new Error(`Unknown recall activity: ${String(id)}`);
    MOUNTS[task](env);
  } catch (error) {
    console.error('[workplace-recall]', error);
    root.innerHTML =
      '<section class="wl-panel wl-stack"><p class="wl-error" role="alert">이 연습을 여는 중에 문제가 생겼어요. 목록으로 돌아가 다시 열어 주세요.</p></section>';
  }
  return env.cleanup;
}

/* ---------- shared expression data ---------- */

// Practice-only expressions. They are never written to the notebook or the schedule.
const STARTERS = [
  {
    id: 'touch-base',
    text: 'touch base',
    meaning: '짧게 연락해서 서로 상황을 맞춰 보다',
    example: 'Let’s touch base on Thursday before the client demo.',
  },
  {
    id: 'keep-me-posted',
    text: 'keep me posted',
    meaning: '진행 상황을 계속 알려 주세요',
    example: 'Please keep me posted on the vendor’s reply.',
  },
  {
    id: 'look-into-it',
    text: 'I’ll look into it',
    meaning: '제가 알아볼게요',
    example: 'I’ll look into it and get back to you by noon.',
  },
  {
    id: 'push-back',
    text: 'push back the deadline',
    meaning: '마감일을 뒤로 미루다',
    example: 'We may need to push back the deadline by two days.',
  },
  {
    id: 'loop-in',
    text: 'loop in',
    meaning: '논의에 (누군가를) 참여시키다',
    example: 'Could you loop in the design team on this thread?',
  },
  {
    id: 'same-page',
    text: 'on the same page',
    meaning: '같은 내용으로 이해하고 있는',
    example: 'I want to make sure we’re on the same page about the scope.',
  },
  {
    id: 'follow-up-on',
    text: 'follow up on',
    meaning: '~에 대해 후속 확인을 하다',
    example: 'I’m writing to follow up on the invoice we sent last week.',
  },
  {
    id: 'short-notice',
    text: 'at short notice',
    meaning: '촉박하게, 갑작스럽게',
    example: 'Thanks for joining the call at short notice.',
  },
  {
    id: 'sign-off-on',
    text: 'sign off on',
    meaning: '~을 최종 승인하다',
    example: 'Finance needs to sign off on the budget before we order.',
  },
  {
    id: 'heads-up',
    text: 'a quick heads-up',
    meaning: '미리 알려 드리는 짧은 안내',
    example: 'Just a quick heads-up: the office Wi-Fi will be down tonight.',
  },
  {
    id: 'run-it-by',
    text: 'run it by',
    meaning: '(의견을 구하려고) ~에게 먼저 보여 주다',
    example: 'Let me run it by my manager first.',
  },
  {
    id: 'wrap-up',
    text: 'wrap up',
    meaning: '마무리하다',
    example: 'Let’s wrap up the meeting with next steps.',
  },
];

// One card per distinct saved expression. `key` stays the stored text because the
// schedule is keyed by it; everything shown to the learner uses the tidied copy.
function savedCards(saved) {
  const seen = new Map();
  const cards = [];
  let skipped = 0;
  for (const item of list(saved)) {
    if (!isObject(item) || typeof item.text !== 'string') continue;
    const text = clean(item.text, MAX_PHRASE + 1);
    const identity = normalize(text);
    if (!identity) continue;
    if (text.length > MAX_PHRASE) {
      skipped += 1;
      continue;
    }
    const known = seen.get(identity);
    if (known) {
      // The same expression saved twice (case or punctuation apart) is one card;
      // its other stored spelling follows the same schedule.
      if (item.text !== known.key && !known.aliases.includes(item.text))
        known.aliases.push(item.text);
      continue;
    }
    const card = {
      key: item.text,
      aliases: [],
      text,
      meaning: clean(item.meaning, 240),
      example: clean(item.example, 400),
    };
    seen.set(identity, card);
    cards.push(card);
  }
  return { cards, skipped };
}

/* ==========================================================================
   spaced — due cards from the learner's notebook, Korean cue first
   ========================================================================== */

const HARD_DELAY = 10 * 60000;
const GOOD_DAYS = [1, 3, 7, 14, 30, 60];
const CYCLE_CAP = 8;
const STARTER_ROUND = 4;
const MAX_ATTEMPT = 160;
const CUE_LABELS = { cloze: '예문 빈칸', meaning: '한국어 뜻', initials: '단어별 첫 글자' };
const MODES = {
  due: { title: '내 표현 복습', scope: '복습할 차례가 된 내 저장 표현' },
  starter: {
    title: '예시 세트 연습',
    scope: '연습용 예시 세트 (표현 노트와 복습 일정에 저장되지 않음)',
  },
  manual: { title: '미리 연습', scope: '내 저장 표현 미리 연습 (복습 일정 변경 없음)' },
};
const BLANK = '<span aria-hidden="true">_____</span><span class="sr-only" lang="ko"> 빈칸 </span>';

const dueFormat = new Intl.DateTimeFormat('ko-KR', {
  month: 'long',
  day: 'numeric',
  weekday: 'short',
  hour: 'numeric',
  minute: '2-digit',
});

function gapLabel(ms) {
  const minutes = Math.round(ms / 60000);
  if (minutes < 1) return '곧';
  if (minutes < 60) return `${minutes}분 뒤`;
  const hours = Math.round(ms / 3600000);
  if (hours < 24) return `약 ${hours}시간 뒤`;
  return `약 ${Math.round(ms / DAY)}일 뒤`;
}

function dueLabel(due, now) {
  const date = new Date(due);
  return Number.isNaN(date.getTime()) ? '' : `${dueFormat.format(date)} (${gapLabel(due - now)})`;
}

// "Hard" steps the level back and brings the card back within minutes; "good"
// moves it one interval further out.
function nextSchedule(level, mark, now) {
  if (mark === 'hard') return { level: Math.max(0, level - 1), due: now + HARD_DELAY };
  const next = Math.min(GOOD_DAYS.length, level + 1);
  return { level: next, due: now + GOOD_DAYS[next - 1] * DAY };
}

function scheduleBook(source) {
  const stored = isObject(source) ? source : {};
  const updates = new Map();
  return {
    get(key, now) {
      if (updates.has(key)) return updates.get(key);
      const entry = Object.prototype.hasOwnProperty.call(stored, key) ? stored[key] : null;
      if (!isObject(entry) || !Number.isFinite(entry.level) || !Number.isFinite(entry.due))
        return null;
      // No interval reaches a year, so such an entry is damaged: review the card now.
      if (Math.abs(entry.due) > MAX_DATE || entry.due > now + 366 * DAY) return null;
      return {
        level: Math.min(GOOD_DAYS.length, Math.max(0, Math.floor(entry.level))),
        due: entry.due,
      };
    },
    set(key, entry) {
      updates.set(key, entry);
    },
  };
}

function sortDue(cards, book, now) {
  const overdue = [];
  const fresh = [];
  const upcoming = [];
  for (const card of cards) {
    const entry = book.get(card.key, now);
    if (!entry) fresh.push(card);
    else (entry.due <= now ? overdue : upcoming).push({ card, due: entry.due });
  }
  overdue.sort((a, b) => a.due - b.due);
  upcoming.sort((a, b) => a.due - b.due);
  return { due: [...overdue.map(item => item.card), ...fresh], upcoming };
}

// The example becomes a cloze only when it contains the saved phrase exactly and
// still leaves context once every occurrence is hidden. Anything else — including
// a phrase saved with final punctuation that the example continues past — falls
// back to the Korean cue, so the phrase can never leak before recall.
function clozeParts(phrase, example) {
  const target = phrase.trim();
  if (!target || !example || example.length > 320) return null;
  const words = target
    .split(/\s+/)
    .map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[’‘'`´]/g, "[’‘'`´]"));
  const lead = /^[\p{L}\p{N}]/u.test(target) ? '(?<![\\p{L}\\p{N}])' : '';
  const tail = /[\p{L}\p{N}]$/u.test(target) ? '(?![\\p{L}\\p{N}])' : '';
  let pattern;
  try {
    pattern = new RegExp(lead + words.join('\\s+') + tail, 'giu');
  } catch {
    return null;
  }
  const parts = example.split(pattern);
  if (parts.length < 2) return null;
  const rest = parts.join(' ');
  if (tokens(rest).length < 2 || containsPhrase(rest, target)) return null;
  return parts;
}

function skeleton(text) {
  const letter = /[\p{L}\p{N}]/u;
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map(word => {
      const chars = [...word];
      const count = chars.filter(char => letter.test(char)).length;
      let shown = count < 2;
      return chars
        .map(char => {
          if (!letter.test(char)) return char;
          if (shown) return '_';
          shown = true;
          return char;
        })
        .join('');
    })
    .join(' ');
}

function buildCue(card) {
  const meaning = card.meaning && !containsPhrase(card.meaning, card.text) ? card.meaning : '';
  const parts = clozeParts(card.text, card.example);
  if (parts) return { type: 'cloze', meaning, parts };
  if (meaning) return { type: 'meaning', meaning };
  return { type: 'initials', meaning: '', skeleton: skeleton(card.text) };
}

function leftover(from, remove) {
  const pool = [...remove];
  return from.filter(word => {
    const at = pool.indexOf(word);
    if (at < 0) return true;
    pool.splice(at, 1);
    return false;
  });
}

function compareAttempt(attempt, reference) {
  const mine = tokens(attempt);
  const target = tokens(reference);
  if (mine.join(' ') === target.join(' ')) return { same: true };
  const bare = words => words.join(' ').replace(/'/g, '');
  const missing = leftover(target, mine);
  const extra = leftover(mine, target);
  return {
    same: false,
    apostrophe: bare(mine) === bare(target),
    reordered: !missing.length && !extra.length,
    missing,
    extra,
  };
}

function compareNote(result) {
  if (result.same)
    return '글자 비교: 내 답이 기준 표현과 같아요 (대소문자와 문장부호 차이는 보지 않았어요). 얼마나 수월하게 떠올랐는지에 따라 직접 평가해 주세요.';
  if (result.apostrophe)
    return '글자 비교: 아포스트로피(’)만 달라요. 줄임말에서 ’가 들어가는 자리를 기준 표현에서 확인해 보세요.';
  if (result.reordered)
    return '글자 비교: 단어는 모두 같고 순서가 달라요. 기준 표현을 소리 내어 읽으며 순서를 확인해 보세요.';
  const parts = [];
  if (result.missing.length) parts.push(`기준 표현에만 있는 단어: ${result.missing.join(', ')}`);
  if (result.extra.length) parts.push(`내 답에만 있는 단어: ${result.extra.join(', ')}`);
  return `글자 비교: ${parts.join(' · ')}. 뜻이 통하는 다른 표현일 수도 있지만, 저장한 표현 그대로 떠올렸는지를 기준으로 직접 평가해 주세요.`;
}

function mountSpaced(env) {
  const { root } = env;
  const { cards, skipped } = savedCards(env.saved);
  const byKey = new Map(cards.map(card => [card.key, card]));
  const starterCards = new Map(
    STARTERS.map(item => [
      item.id,
      { key: item.id, text: item.text, meaning: item.meaning, example: item.example },
    ]),
  );
  const schedule = scheduleBook(env.ctx.schedule);
  const state = { mode: 'due', phase: 'home', queue: [], results: [], attempt: '', known: true };

  const dueNow = () => sortDue(cards, schedule, Date.now()).due;

  function starterPick() {
    const owned = new Set(cards.map(card => normalize(card.text)));
    const open = STARTERS.filter(item => !owned.has(normalize(item.text)));
    const pool = open.length >= STARTER_ROUND ? open : STARTERS;
    // Each saved record moves the window on, so a repeat round brings new expressions.
    const offset = (env.records.length * STARTER_ROUND) % pool.length;
    return Array.from({ length: STARTER_ROUND }, (_, index) =>
      starterCards.get(pool[(offset + index) % pool.length].id),
    );
  }

  function restore() {
    const draft = env.draft;
    const mode = ['starter', 'manual'].includes(draft.mode) ? draft.mode : 'due';
    const find = key => (mode === 'starter' ? starterCards.get(key) : byKey.get(key));
    state.mode = mode;
    state.results = list(draft.results)
      .slice(0, CYCLE_CAP)
      .map(entry => {
        if (!isObject(entry) || typeof entry.k !== 'string' || !['h', 'g'].includes(entry.m))
          return null;
        const card = find(entry.k);
        if (!card && mode === 'starter') return null;
        const dated =
          Number.isFinite(entry.l) && Number.isFinite(entry.d) && Math.abs(entry.d) <= MAX_DATE;
        const attempt = clean(entry.a, MAX_ATTEMPT);
        return {
          key: entry.k,
          text: card ? card.text : clean(entry.k, MAX_PHRASE),
          meaning: card ? card.meaning : '',
          attempt,
          known: entry.n !== 0 && Boolean(attempt),
          mark: entry.m === 'g' ? 'good' : 'hard',
          next: dated ? { level: entry.l, due: entry.d } : null,
          cue: CUE_LABELS[entry.c] ? entry.c : 'meaning',
        };
      })
      .filter(Boolean);
    if (mode === 'due') {
      state.queue = dueNow().slice(0, Math.max(0, CYCLE_CAP - state.results.length));
    } else {
      const done = new Set(state.results.map(result => result.key));
      state.queue = [...new Set(list(draft.pending))]
        .map(find)
        .filter(card => card && !done.has(card.key))
        .slice(0, CYCLE_CAP);
      if (!state.queue.length && !state.results.length) {
        state.mode = 'due';
        state.queue = dueNow().slice(0, CYCLE_CAP);
      }
    }
    const current = isObject(draft.cur) ? draft.cur : null;
    const at = current ? state.queue.findIndex(card => card.key === current.k) : -1;
    if (at >= 0) {
      state.queue.unshift(...state.queue.splice(at, 1));
      state.attempt = clean(current.a, MAX_ATTEMPT);
      // A card whose answer was already shown stays revealed; it cannot be re-attempted as unseen.
      if (current.seen) {
        state.phase = 'reveal';
        state.known = current.n !== 0 && Boolean(state.attempt);
        return;
      }
    }
    state.phase = state.queue.length ? 'attempt' : state.results.length ? 'summary' : 'home';
  }

  function persist() {
    const head = state.queue[0];
    const seen = state.phase === 'reveal';
    env.saveDraft({
      mode: state.mode,
      pending: state.mode === 'due' ? [] : state.queue.map(card => card.key),
      results: state.results.map(result => ({
        k: result.key,
        a: result.attempt,
        n: result.known ? 1 : 0,
        m: result.mark === 'good' ? 'g' : 'h',
        l: result.next ? result.next.level : null,
        d: result.next ? result.next.due : null,
        c: result.cue,
      })),
      cur:
        head && (seen || state.attempt.trim())
          ? {
              k: head.key,
              a: clean(state.attempt, MAX_ATTEMPT),
              seen: seen ? 1 : 0,
              n: state.known ? 1 : 0,
            }
          : null,
    });
  }

  function coaching() {
    const hard = state.results.filter(result => result.mark === 'hard').map(result => result.text);
    if (!hard.length)
      return '모두 기억났다고 평가했어요. 다음 복습 날짜에 다시 떠올려 보고, 그 전에 내 업무 상황의 문장으로 한 번씩 직접 써 보면 더 오래 남아요.';
    const names =
      hard.slice(0, 4).join(' / ') + (hard.length > 4 ? ` 외 ${hard.length - 4}개` : '');
    const when =
      state.mode === 'due'
        ? '약 10분 뒤부터 다시 복습 목록에 나와요'
        : '복습 일정이 바뀌지 않았어요';
    return `어려웠다고 평가한 표현(${names})은 ${when}. 기준 표현을 듣고 두 번 따라 말한 다음, 화면을 보지 않고 한 번 더 적어 보세요.`;
  }

  const markLabel = result => (result.mark === 'good' ? '기억났어요' : '어려웠어요');
  const nextLabel = (result, now) =>
    result.next ? `다음 복습: ${dueLabel(result.next.due, now)}` : '복습 일정 변경 없음';

  function record() {
    const now = Date.now();
    const good = state.results.filter(result => result.mark === 'good').length;
    return {
      title: `간격 복습 · ${MODES[state.mode].title}`,
      rows: [
        row('복습 범위', `${MODES[state.mode].scope} · ${state.results.length}개`),
        row(
          '자기 평가 요약',
          `기억났어요 ${good}개 · 어려웠어요 ${state.results.length - good}개. 학습자가 직접 고른 평가이며 자동 채점이 아니에요.`,
        ),
        ...state.results.map((result, index) =>
          row(
            `${index + 1}. ${result.text}`,
            [
              result.meaning && `뜻: ${result.meaning}`,
              `단서: ${CUE_LABELS[result.cue]}`,
              result.known ? `내 답: ${result.attempt}` : '내 답: 모르겠다고 표시',
              `자기 평가: ${markLabel(result)}`,
              nextLabel(result, now),
            ]
              .filter(Boolean)
              .join(' · '),
          ),
        ),
        row('다음 단계', coaching()),
      ],
    };
  }

  function homeView() {
    const now = Date.now();
    const { upcoming } = sortDue(cards, schedule, now);
    const empty = !cards.length;
    const next = upcoming[0];
    const status = empty
      ? `<h3 tabindex="-1">아직 복습할 내 표현이 없어요</h3>
        <p>표현 노트에 표현을 저장하면, 이곳에서 간격을 두고 다시 떠올리는 복습이 시작돼요.</p>`
      : `<h3 tabindex="-1">지금 복습할 차례인 표현이 없어요</h3>
        ${next ? `<p data-wl-next-due>다음 복습 예정: <strong>${esc(dueLabel(next.due, now))}</strong> · 대기 중인 표현 ${upcoming.length}개</p>` : ''}`;
    return `<section class="wl-panel wl-stack" data-wl-state="${empty ? 'empty' : 'upcoming'}">
        ${status}
        ${skipped ? `<p class="wl-note">${MAX_PHRASE}자를 넘는 저장 항목 ${skipped}개는 떠올려 쓰기에 너무 길어 복습에서 제외했어요.</p>` : ''}
      </section>
      <section class="wl-panel wl-stack" data-wl-optional>
        <h3>선택 연습 · 복습 일정에 반영되지 않아요</h3>
        <div class="wl-row">
          <button type="button" class="${empty ? 'wl-primary' : 'wl-secondary'}" data-wl-action="start-starter">연습용 예시 세트로 해 보기 · 예시 표현 ${STARTER_ROUND}개</button>
          ${upcoming.length ? `<button type="button" class="wl-secondary" data-wl-action="start-manual">내 저장 표현 미리 연습하기 · ${Math.min(upcoming.length, CYCLE_CAP)}개</button>` : ''}
        </div>
        <p class="wl-note">예시 세트는 앱이 준비한 연습용 표현이라 내 표현 노트와 복습 일정에 저장되지 않아요.${upcoming.length ? ' 미리 연습은 내 표현을 일정과 상관없이 떠올려 보는 것으로, 어떤 표현의 복습 날짜도 바꾸지 않아요.' : ''}</p>
      </section>`;
  }

  function attemptView() {
    const card = state.queue[0];
    const cue = buildCue(card);
    const done = state.results.length;
    const fresh = state.mode === 'due' && !schedule.get(card.key, Date.now());
    const heading = {
      cloze: '빈칸에 들어갈 표현 떠올리기',
      meaning: '뜻에 맞는 영어 표현 떠올리기',
      initials: '첫 글자 단서로 표현 떠올리기',
    }[cue.type];
    const waiting = state.mode === 'due' ? 0 : dueNow().length;
    return `<section class="wl-panel wl-stack" data-wl-mode="${state.mode}" data-wl-cue="${cue.type}">
        <p class="wl-note">${MODES[state.mode].title} · ${done + 1} / ${done + state.queue.length}${fresh ? ' · 처음 복습하는 표현' : ''}</p>
        <h3 tabindex="-1">${heading}</h3>
        ${state.mode === 'due' ? '' : `<p class="wl-note">${state.mode === 'starter' ? '연습용 예시 표현이에요. 내 표현 노트와 복습 일정에 저장되지 않아요.' : '미리 연습 중이에요. 복습 일정은 바뀌지 않아요.'}${waiting ? ` 복습할 차례가 된 내 표현이 ${waiting}개 있어요. 이 연습을 끝내면 이어서 복습할 수 있어요.` : ''}</p>`}
        ${cue.meaning ? `<p data-wl-meaning><strong>한국어 단서</strong> ${esc(cue.meaning)}</p>` : ''}
        ${
          cue.type === 'cloze'
            ? `<p class="wl-prompt" lang="en" data-wl-cloze>${cue.parts.map(esc).join(BLANK)}</p>
          ${cue.meaning ? '' : '<p class="wl-note">저장된 뜻이 없어 예문의 빈칸만 단서로 보여 드려요.</p>'}`
            : ''
        }
        ${
          cue.type === 'initials'
            ? `<p class="wl-prompt" lang="en" data-wl-initials>${esc(cue.skeleton)}</p>
          <p class="wl-note">저장된 뜻과 빈칸으로 쓸 수 있는 예문이 없어 단어별 첫 글자만 단서로 보여 드려요.</p>`
            : ''
        }
        <form class="wl-stack" data-wl-form="attempt" novalidate>
          <label class="wl-field"><span>${cue.type === 'cloze' ? '빈칸에 들어갈 영어 표현' : '영어 표현'}</span>
            <input type="text" name="attempt" value="${esc(state.attempt)}" maxlength="${MAX_ATTEMPT}" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="wl-recall-error"></label>
          <p class="wl-error" role="alert" id="wl-recall-error" data-wl-error hidden></p>
          <div class="wl-row">
            <button type="submit" class="wl-primary" data-wl-action="check">답 확인하기</button>
            <button type="button" class="wl-secondary" data-wl-action="dont-know">모르겠어요 · 답 보기</button>
            ${done ? '<button type="button" class="wl-secondary" data-wl-action="stop">여기까지 하고 정리 보기</button>' : ''}
            ${!done && state.mode !== 'due' ? '<button type="button" class="wl-secondary" data-wl-action="quit">연습 그만두기</button>' : ''}
          </div>
        </form>
        <p class="wl-note">기준 표현은 답을 입력하거나 ‘모르겠어요’를 누른 뒤에 보여 드려요.</p>
      </section>`;
  }

  function revealView() {
    const card = state.queue[0];
    const now = Date.now();
    const done = state.results.length;
    const scheduled = state.mode === 'due';
    const level = scheduled ? (schedule.get(card.key, now)?.level ?? 0) : 0;
    const compared = state.known ? compareAttempt(state.attempt, card.text) : null;
    const lean = !state.known ? 'hard' : compared.same ? 'good' : '';
    const hardLabel = scheduled
      ? `어려웠어요 · ${gapLabel(nextSchedule(level, 'hard', now).due - now)} 다시`
      : '어려웠어요';
    const goodLabel = scheduled
      ? `기억났어요 · ${gapLabel(nextSchedule(level, 'good', now).due - now)} 복습`
      : '기억났어요';
    const identity = normalize(card.text);
    return `<section class="wl-panel wl-stack" data-wl-mode="${state.mode}">
        <p class="wl-note">${MODES[state.mode].title} · ${done + 1} / ${done + state.queue.length}</p>
        <h3 tabindex="-1">기준 표현 확인</h3>
        <p class="wl-prompt" lang="en" data-wl-reference>${esc(card.text)}</p>
        ${card.meaning && normalize(card.meaning) !== identity ? `<p><strong>뜻</strong> ${esc(card.meaning)}</p>` : ''}
        ${card.example && normalize(card.example) !== identity ? `<p class="wl-example" lang="en">${esc(card.example)}</p>` : ''}
        ${env.canSpeak ? '<div class="wl-row"><button type="button" class="wl-secondary" data-wl-action="speak">기준 표현 듣기</button></div>' : ''}
        <p data-wl-attempt><strong>내 답</strong> ${state.known ? `<span lang="en">${esc(state.attempt)}</span>` : '모르겠다고 표시했어요'}</p>
        <p class="wl-note" data-wl-compare>${esc(state.known ? compareNote(compared) : '기준 표현을 듣고 두 번 따라 말한 뒤, 화면에서 눈을 떼고 한 번 더 말해 보세요. 그다음 아래에서 직접 평가해 주세요.')}</p>
      </section>
      <section class="wl-panel wl-stack" data-wl-self-mark>
        <h3>자기 평가</h3>
        <p>${scheduled ? '다음 복습 시점은 여기서 고른 평가로만 정해져요. 글자 비교 결과는 참고용이에요.' : '연습 모드라서 어떤 평가를 골라도 복습 일정은 바뀌지 않아요. 기록에만 남아요.'}</p>
        <div class="wl-row">
          <button type="button" class="${lean === 'hard' ? 'wl-primary' : 'wl-secondary'}" data-wl-action="mark" data-wl-mark="hard">${hardLabel}</button>
          <button type="button" class="${lean === 'good' ? 'wl-primary' : 'wl-secondary'}" data-wl-action="mark" data-wl-mark="good">${goodLabel}</button>
        </div>
      </section>`;
  }

  function summaryView() {
    const now = Date.now();
    const good = state.results.filter(result => result.mark === 'good').length;
    const waiting = state.mode === 'due' ? Math.max(0, dueNow().length - state.queue.length) : 0;
    return `<section class="wl-panel wl-stack" data-wl-mode="${state.mode}">
        <h3 tabindex="-1">이번 복습 정리</h3>
        <p>${esc(MODES[state.mode].scope)} ${state.results.length}개 · 기억났어요 ${good}개 · 어려웠어요 ${state.results.length - good}개 (직접 고른 평가)</p>
        <ol>${state.results
          .map(
            (result, index) => `<li data-wl-mark="${result.mark}">
          <p><strong lang="en">${esc(result.text)}</strong>${result.meaning ? ` — ${esc(result.meaning)}` : ''}</p>
          <p class="wl-note">${result.known ? `내 답: <span lang="en">${esc(result.attempt)}</span>` : '내 답: 모르겠다고 표시'} · 자기 평가: ${markLabel(result)} · ${esc(nextLabel(result, now))}</p>
          ${env.canSpeak ? `<button type="button" class="wl-secondary" data-wl-action="speak-result" data-wl-index="${index}" aria-label="${esc(result.text)} 듣기">듣기</button>` : ''}
        </li>`,
          )
          .join('')}</ol>
        <p data-wl-coaching><strong>다음 단계</strong> ${esc(coaching())}</p>
        ${waiting ? `<p class="wl-note">복습할 차례인 표현이 ${waiting}개 더 있어요. 기록을 저장한 뒤 이 연습을 다시 열면 이어서 나와요.</p>` : ''}
        <div class="wl-row">
          <button type="button" class="wl-primary" data-wl-action="finish">기록 저장하고 리뷰 보기</button>
          ${state.queue.length ? `<button type="button" class="wl-secondary" data-wl-action="resume">남은 표현 ${state.queue.length}개 계속하기</button>` : ''}
        </div>
      </section>`;
  }

  function render(focus = true) {
    if (!env.alive()) return;
    if (['attempt', 'reveal'].includes(state.phase) && !state.queue.length)
      state.phase = state.results.length ? 'summary' : 'home';
    if (state.phase === 'summary' && !state.results.length)
      state.phase = state.queue.length ? 'attempt' : 'home';
    const view = { home: homeView, attempt: attemptView, reveal: revealView, summary: summaryView }[
      state.phase
    ]();
    root.innerHTML = `<div class="wl-stack" data-wl-recall="spaced" data-wl-step="${state.phase}">${view}</div>`;
    if (focus) focusOn(root, state.phase === 'attempt' ? 'input[name="attempt"]' : 'h3[tabindex]');
  }

  function startPractice(mode, queue) {
    if (!queue.length) return;
    env.quiet();
    Object.assign(state, { mode, queue, results: [], attempt: '', known: true, phase: 'attempt' });
    persist();
    render();
  }

  function readAttempt() {
    const field = root.querySelector('input[name="attempt"]');
    if (field) state.attempt = field.value;
  }

  const actions = {
    attempt() {
      readAttempt();
      if (state.phase !== 'attempt' || !state.queue.length) return;
      if (!state.attempt.trim()) {
        showError(
          root,
          '영어 표현을 입력해 주세요. 떠오르지 않으면 ‘모르겠어요 · 답 보기’를 누르세요.',
          'input[name="attempt"]',
        );
        return;
      }
      state.known = true;
      state.phase = 'reveal';
      persist();
      render();
    },
    'dont-know'() {
      if (state.phase !== 'attempt' || !state.queue.length) return;
      state.attempt = '';
      state.known = false;
      state.phase = 'reveal';
      persist();
      render();
    },
    speak() {
      env.speak(state.queue[0]?.text);
    },
    'speak-result'(button) {
      env.speak(state.results[Number(button.dataset.wlIndex)]?.text);
    },
    mark(button) {
      const card = state.queue[0];
      if (!card || state.phase !== 'reveal') return;
      const mark = button.dataset.wlMark === 'good' ? 'good' : 'hard';
      const now = Date.now();
      // Practice sets and early practice never produce a schedule entry.
      const next =
        state.mode === 'due'
          ? nextSchedule(schedule.get(card.key, now)?.level ?? 0, mark, now)
          : null;
      if (next) {
        // A review date is only reported once it is durably saved. If the write is refused or fails,
        // the revealed card, cached schedule, draft, queue and results all stay as they were, so
        // rating again recomputes from the same previous level and advances the schedule exactly once.
        const stored = [card.key, ...list(card.aliases)].every(key =>
          env.setSchedule(key, { level: next.level, due: next.due }),
        );
        if (!stored) {
          env.notify(
            '복습 일정을 저장하지 못해서 이 평가는 아직 기록되지 않았어요. 잠시 후 같은 평가 버튼을 다시 눌러 주세요.',
          );
          return;
        }
        schedule.set(card.key, next);
      }
      state.results.push({
        key: card.key,
        text: card.text,
        meaning: card.meaning,
        known: state.known,
        attempt: state.known ? clean(state.attempt, MAX_ATTEMPT) : '',
        mark,
        next,
        cue: buildCue(card).type,
      });
      state.queue.shift();
      state.attempt = '';
      state.known = true;
      state.phase = state.queue.length ? 'attempt' : 'summary';
      env.quiet();
      persist();
      render();
    },
    stop() {
      if (!state.results.length) return;
      state.attempt = '';
      state.phase = 'summary';
      persist();
      render();
    },
    resume() {
      if (!state.queue.length) return;
      state.phase = 'attempt';
      render();
    },
    quit() {
      env.quiet();
      Object.assign(state, {
        mode: 'due',
        queue: dueNow().slice(0, CYCLE_CAP),
        results: [],
        attempt: '',
        known: true,
      });
      state.phase = state.queue.length ? 'attempt' : 'home';
      env.clearDraft();
      render();
    },
    'start-starter'() {
      startPractice('starter', starterPick());
    },
    'start-manual'() {
      startPractice(
        'manual',
        sortDue(cards, schedule, Date.now())
          .upcoming.map(item => item.card)
          .slice(0, CYCLE_CAP),
      );
    },
    finish() {
      if (state.results.length) env.finish(record());
    },
  };

  env.on('submit', event => {
    event.preventDefault();
    actions[event.target?.dataset?.wlForm]?.();
  });
  env.on('click', event => {
    const button = actionButton(event, root);
    if (button) actions[button.dataset.wlAction]?.(button);
  });
  env.on('input', event => {
    if (event.target?.name !== 'attempt') return;
    state.attempt = event.target.value;
    clearError(root);
  });
  env.on('change', event => {
    if (event.target?.name === 'attempt' && state.phase === 'attempt') persist();
  });

  restore();
  render(false);
}

/* ==========================================================================
   precision — hear an amount, a time or a date and write it in figures
   ========================================================================== */

const ROUND_SLOTS = 2;
const MAX_ANSWER = 40;
const KINDS = { money: '금액', time: '시각', date: '날짜' };
const SMALL = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const ORDINALS = [
  '',
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
  'ninth',
  'tenth',
  'eleventh',
  'twelfth',
  'thirteenth',
  'fourteenth',
  'fifteenth',
  'sixteenth',
  'seventeenth',
  'eighteenth',
  'nineteenth',
];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const MONTH_DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const TEEN_TY = [
  [13, 30],
  [14, 40],
  [15, 50],
  [16, 60],
  [17, 70],
  [18, 80],
  [19, 90],
];
const UNITS = {
  dollar: { symbol: '$', name: 'dollars', ko: '달러', decimals: 2 },
  euro: { symbol: '€', name: 'euros', ko: '유로', decimals: 2 },
  pound: { symbol: '£', name: 'pounds', ko: '파운드', decimals: 2 },
  won: { symbol: '₩', name: 'won', ko: '원', decimals: 0 },
};
const UNIT_PATTERN =
  /us\$|\$|usd|dollars?|달러|불|€|euros?|eur|유로|£|gbp|pounds?|파운드|₩|krw|won|원/g;
const SCALES = {
  billion: 1e9,
  bn: 1e9,
  million: 1e6,
  mil: 1e6,
  mn: 1e6,
  m: 1e6,
  thousand: 1e3,
  k: 1e3,
};

const FORMATS = {
  money: {
    label: () => '금액 (숫자와 통화)',
    hint: () =>
      '숫자와 통화를 함께 쓰세요. 예 형식: $0,000.00 · 0,000 EUR · 000만 원. 쉼표와 띄어쓰기는 자유이고, 소수점은 마침표(.)로 써요.',
  },
  time: {
    label: () => '시각 (숫자)',
    hint: () =>
      '24시간제는 시를 두 자리로 HH:MM, 12시간제는 h:mm 뒤에 AM/PM을 붙이거나 앞에 오전/오후를 붙여 쓰세요.',
  },
  date: {
    label: item => (item.year ? '날짜 (연·월·일)' : '날짜 (월·일)'),
    hint: item =>
      `월과 일의 순서가 분명하게 쓰세요: ${item.year ? 'YYYY-MM-DD · Month D, YYYY · YYYY년 M월 D일' : 'M월 D일 · Month D(영어 월 이름) · YYYY-MM-DD'}. ‘0/0’처럼 숫자만 쓰면 순서를 알 수 없어 다시 여쭤봐요.`,
  },
};

/* ----- English number words (also what the device voice reads) ----- */

const under100 = n =>
  n < 20 ? SMALL[n] : TENS[Math.floor(n / 10)] + (n % 10 ? `-${SMALL[n % 10]}` : '');
const under1000 = n => {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  return hundreds
    ? `${SMALL[hundreds]} hundred${rest ? ` ${under100(rest)}` : ''}`
    : under100(rest);
};
function cardinal(n) {
  if (n === 0) return SMALL[0];
  const millions = Math.floor(n / 1e6);
  const thousands = Math.floor((n % 1e6) / 1000);
  const rest = n % 1000;
  return [
    millions && `${under1000(millions)} million`,
    thousands && `${under1000(thousands)} thousand`,
    rest && under1000(rest),
  ]
    .filter(Boolean)
    .join(' ');
}
function ordinal(n) {
  if (n < 20) return ORDINALS[n];
  if (n % 10 === 0) return n === 20 ? 'twentieth' : 'thirtieth';
  return `${TENS[Math.floor(n / 10)]}-${ORDINALS[n % 10]}`;
}
function spokenClock(minutes, period = true) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const said =
    SMALL[hour % 12 || 12] +
    (minute === 0 ? '' : minute < 10 ? ` oh ${SMALL[minute]}` : ` ${under100(minute)}`);
  return period ? `${said} ${hour < 12 ? 'a.m.' : 'p.m.'}` : said;
}
const dayPart = minutes =>
  minutes < 720 ? 'in the morning' : minutes < 1080 ? 'in the afternoon' : 'in the evening';
const endSentence = text => (/[.?!]$/.test(text) ? text : `${text}.`);

/* ----- figures shown after an answer ----- */

function group(value) {
  const [whole, fraction] = (Number.isInteger(value) ? String(value) : value.toFixed(2)).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (fraction ? `.${fraction}` : '');
}
const cents = amount => Math.round(amount * 100);
const moneyLabel = (amount, unit) => `${UNITS[unit].symbol}${group(amount)}`;
const hhmm = minutes => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const plainClock = minutes => `${Math.floor(minutes / 60) % 12 || 12}:${pad(minutes % 60)}`;
const halfDay = minutes => (minutes < 720 ? '오전' : '오후');
const clockLabel = minutes => `${hhmm(minutes)} (${halfDay(minutes)} ${plainClock(minutes)})`;

/* ----- item builders ----- */

function teenTy(rand) {
  const [teen, ty] = pick(rand, TEEN_TY);
  const useTeen = rand() < 0.5;
  return { value: useTeen ? teen : ty, other: useTeen ? ty : teen, teen, ty };
}
const stressNote = (teen, ty) =>
  `-teen(${teen})은 뒤 음절을 길고 세게, -ty(${ty})는 앞 음절을 세게 말해요.`;

function moneyItem({ scene, ask, spoken, amount, unit, extra = '', worked, traps = [], focus }) {
  return {
    kind: 'money',
    scene,
    ask,
    spoken: endSentence(spoken),
    key: cents(amount),
    unit,
    display: `${moneyLabel(amount, unit)}${extra ? ` (${extra})` : ''}`,
    worked,
    focus,
    traps: traps.map(trap => ({ key: cents(trap.amount), hint: trap.hint })),
  };
}

function timeItem({ scene, ask, spoken, minutes, worked, traps = [], focus }) {
  return {
    kind: 'time',
    scene,
    ask,
    spoken: endSentence(spoken),
    key: minutes,
    display: clockLabel(minutes),
    worked,
    focus,
    traps: traps
      .filter(trap => trap.minutes >= 0 && trap.minutes < 1440 && trap.minutes !== minutes)
      .map(trap => ({ key: trap.minutes, hint: trap.hint })),
  };
}

function dateItem({ scene, ask, spoken, month, day, year = 0, worked, traps = [], focus }) {
  return {
    kind: 'date',
    scene,
    ask,
    spoken: endSentence(spoken),
    key: month * 100 + day,
    month,
    day,
    year,
    display: year
      ? `${year}년 ${month}월 ${day}일 (${year}-${pad(month)}-${pad(day)})`
      : `${month}월 ${day}일 (${MONTHS[month - 1]} ${day})`,
    worked,
    focus,
    traps: traps.map(trap => ({ key: trap.month * 100 + trap.day, hint: trap.hint })),
  };
}

const MONEY = [
  rand => {
    const { value, other, teen, ty } = teenTy(rand);
    const extra = pick(rand, [0, 200, 500, 800]);
    const amount = value * 1000 + extra;
    const said = `${cardinal(amount)} dollars`;
    const frame = pick(rand, [
      {
        scene: '인쇄 업체가 보낸 수정 견적을 동료가 전화로 알려 줍니다.',
        ask: '수정 견적 금액은 얼마인가요?',
        spoken: `The revised quote from the print vendor comes to ${said}, including delivery.`,
      },
      {
        scene: '팀장이 다음 분기 고객 행사에 쓸 수 있는 예산 한도를 말합니다.',
        ask: '고객 행사 예산 한도는 얼마인가요?',
        spoken: `We can spend up to ${said} on the customer event next quarter.`,
      },
    ]);
    return moneyItem({
      ...frame,
      amount,
      unit: 'dollar',
      focus: '-teen / -ty 구분 (금액)',
      worked: `${under100(value)} thousand = ${group(value * 1000)}${extra ? `, ${under1000(extra)} = ${extra} → 합쳐서 ${group(amount)}` : ''}. ${stressNote(teen, ty)}`,
      traps: [
        {
          amount: other * 1000 + extra,
          hint: `-teen과 -ty를 바꿔 들었어요. ${under100(value)}의 강세 위치를 다시 들어 보세요.`,
        },
      ],
    });
  },
  rand => {
    const whole = between(rand, 12, 89);
    const part = pick(rand, [25, 40, 50, 75, 95, 99]);
    const unit = pick(rand, ['dollar', 'euro']);
    const said = `${under100(whole)} ${UNITS[unit].name} and ${under100(part)} cents`;
    const frame = pick(rand, [
      {
        scene: 'IT 담당자가 새 협업 도구의 사용자당 월 요금을 알려 줍니다.',
        ask: '사용자 한 명당 월 요금은 얼마인가요?',
        spoken: `The new collaboration tool costs ${said} per user each month.`,
      },
      {
        scene: '물류 담당자가 샘플 상자 한 개의 배송비를 알려 줍니다.',
        ask: '샘플 상자 한 개의 배송비는 얼마인가요?',
        spoken: `Shipping each sample box now costs ${said}.`,
      },
    ]);
    return moneyItem({
      ...frame,
      amount: whole + part / 100,
      unit,
      focus: '센트를 소수점 아래 두 자리로 쓰기',
      worked: `${under100(whole)} ${UNITS[unit].name} = ${whole}, ${under100(part)} cents = 0.${part} → ${whole}.${part}. cents는 소수점 아래 두 자리로 적어요.`,
      traps: [
        { amount: whole, hint: '센트 부분이 빠졌어요. “and … cents”가 소수점 아래 두 자리예요.' },
        {
          amount: whole * 100 + part,
          hint: '소수점이 빠졌어요. cents 앞의 숫자까지가 정수 부분이에요.',
        },
      ],
    });
  },
  rand => {
    const whole = between(rand, 1, 9);
    const tenth = between(rand, 1, 9);
    const amount = whole * 1000000 + tenth * 100000;
    const said = `${SMALL[whole]} point ${SMALL[tenth]} million won`;
    const frame = pick(rand, [
      {
        scene: '본부장이 다음 분기 마케팅 예산을 발표합니다.',
        ask: '다음 분기 마케팅 예산은 얼마인가요?',
        spoken: `The marketing budget for next quarter is ${said}.`,
      },
      {
        scene: '구매팀이 새 회의실 장비의 견적을 알려 줍니다.',
        ask: '회의실 장비 견적은 얼마인가요?',
        spoken: `The quote for the new meeting room equipment is ${said}.`,
      },
    ]);
    return moneyItem({
      ...frame,
      amount,
      unit: 'won',
      extra: `${whole * 100 + tenth * 10}만 원`,
      focus: 'million을 만·억 단위로 바꾸기',
      worked: `${SMALL[whole]} point ${SMALL[tenth]} million = ${whole}.${tenth} × 1,000,000 = ${group(amount)}. million은 0이 여섯 개(백만)라서 ${whole * 100 + tenth * 10}만 원이에요.`,
    });
  },
  rand => {
    const millions = pick(rand, [110, 120, 130, 140, 150, 160, 170, 180, 190, 210, 250, 320, 450]);
    const amount = millions * 1000000;
    const korean = `${Math.floor(millions / 100)}억 ${group((millions % 100) * 100)}만 원`;
    const said = `${under1000(millions)} million won`;
    const frame = pick(rand, [
      {
        scene: '지점장 회의에서 올해 지점 매출 목표가 발표됩니다.',
        ask: '올해 지점 매출 목표는 얼마인가요?',
        spoken: `Our sales target for the Busan branch this year is ${said}.`,
      },
      {
        scene: '재무팀이 승인된 설비 투자 금액을 알려 줍니다.',
        ask: '승인된 설비 투자 금액은 얼마인가요?',
        spoken: `The board has approved ${said} for the new equipment.`,
      },
    ]);
    return moneyItem({
      ...frame,
      amount,
      unit: 'won',
      extra: korean,
      focus: 'hundred million을 억 단위로 바꾸기',
      worked: `${under1000(millions)} million = ${millions} × 1,000,000 = ${group(amount)}. 100 million이 1억이므로 ${korean}이에요.`,
    });
  },
  rand => {
    const count = pick(rand, [12, 14, 15, 16, 18, 24, 25, 36]);
    const amount = count * 100;
    const said = `${under100(count)} hundred dollars`;
    const frame = pick(rand, [
      {
        scene: '행사 담당자가 케이터링 계약금을 알려 줍니다.',
        ask: '케이터링 계약금은 얼마인가요?',
        spoken: `The catering deposit is ${said}, and it’s due up front.`,
      },
      {
        scene: '시설팀이 고장 난 프로젝터의 수리 견적을 전합니다.',
        ask: '프로젝터 수리 견적은 얼마인가요?',
        spoken: `The repair shop quoted ${said} to fix the projector.`,
      },
    ]);
    return moneyItem({
      ...frame,
      amount,
      unit: 'dollar',
      focus: '“twelve hundred”처럼 hundred로 묶은 금액',
      worked: `${under100(count)} hundred = ${count} × 100 = ${group(amount)} (= ${cardinal(amount)}). 천 단위 금액을 hundred로 묶어 말하는 구어 표현이에요.`,
      traps: [
        { amount: count * 1000, hint: 'hundred(× 100)를 thousand(× 1,000)로 계산했어요.' },
        { amount: count, hint: 'hundred(× 100)가 빠졌어요.' },
      ],
    });
  },
  rand => {
    const { value, other, teen, ty } = teenTy(rand);
    const hundreds = between(rand, 2, 9);
    const unit = pick(rand, ['euro', 'pound']);
    const amount = hundreds * 100 + value;
    const said = `${SMALL[hundreds]} hundred and ${under100(value)} ${UNITS[unit].name}`;
    const frame = pick(rand, [
      {
        scene: '경영지원팀이 지난달 출장비 정산 금액을 알려 줍니다.',
        ask: '정산받을 출장비는 얼마인가요?',
        spoken: `Your travel reimbursement for last month comes to ${said}.`,
      },
      {
        scene: '거래처 담당자가 다음 달부터 오르는 유지보수 요금을 알려 줍니다.',
        ask: '인상된 월 유지보수 요금은 얼마인가요?',
        spoken: `From next month, the monthly maintenance fee will be ${said}.`,
      },
    ]);
    return moneyItem({
      ...frame,
      amount,
      unit,
      focus: '-teen / -ty 구분 (금액)',
      worked: `${SMALL[hundreds]} hundred = ${hundreds * 100}, ${under100(value)} = ${value} → ${amount}. ${stressNote(teen, ty)}`,
      traps: [
        {
          amount: hundreds * 100 + other,
          hint: `-teen과 -ty를 바꿔 들었어요. ${under100(value)}의 강세 위치를 다시 들어 보세요.`,
        },
      ],
    });
  },
];

const TIME = [
  rand => {
    const hour = between(rand, 8, 18);
    const minute = pick(rand, [15, 50, 30, 40, 45, 20]);
    const swap = { 15: 50, 50: 15, 30: 13, 40: 14 }[minute] || 0;
    const minutes = hour * 60 + minute;
    const said = spokenClock(minutes);
    const frame = pick(rand, [
      {
        scene: '예산 검토 회의의 시작 시간이 바뀌었다는 안내를 듣습니다.',
        ask: '예산 검토 회의는 몇 시에 시작하나요?',
        spoken: `Quick update: the budget review now starts at ${said}`,
      },
      {
        scene: '안내 데스크에서 본사 방문객의 도착 예정 시간을 알려 줍니다.',
        ask: '방문객은 몇 시에 도착하나요?',
        spoken: `Your visitors from the head office will arrive at ${said}`,
      },
    ]);
    return timeItem({
      ...frame,
      minutes,
      focus: '분에서 -teen / -ty 구분과 a.m./p.m.',
      worked: `${said} → ${halfDay(minutes)} ${plainClock(minutes)} → 24시간제 ${hhmm(minutes)}.${swap ? ` 분의 ${under100(minute)}(${minute})와 ${under100(swap)}(${swap})는 강세 위치로 구분해요.` : ''}`,
      traps: swap
        ? [
            {
              minutes: hour * 60 + swap,
              hint: `분에서 -teen과 -ty를 바꿔 들었어요. ${under100(minute)}의 강세 위치를 다시 들어 보세요.`,
            },
          ]
        : [],
    });
  },
  rand => {
    const from = between(rand, 9, 15) * 60 + pick(rand, [15, 30, 45]);
    const to = from + pick(rand, [30, 45, 60, 75]);
    const samePeriod = from < 720 === to < 720;
    const said = `from ${spokenClock(from, !samePeriod)} to ${spokenClock(to)}`;
    const frame = pick(rand, [
      {
        scene: '고객사와의 통화 일정이 바뀌었다고 동료가 알려 줍니다.',
        ask: '바뀐 통화 시작 시간은 몇 시인가요?',
        spoken: `The client call has moved ${said}`,
      },
      {
        scene: '교육 담당자가 오리엔테이션 시간 변경을 공지합니다.',
        ask: '바뀐 오리엔테이션 시작 시간은 몇 시인가요?',
        spoken: `The orientation session has been pushed back ${said}`,
      },
    ]);
    return timeItem({
      ...frame,
      minutes: to,
      focus: 'from … to …에서 바뀐 시간 고르기',
      worked: `from 뒤의 ${spokenClock(from, false)}(${plainClock(from)})는 원래 시간이고, to 뒤의 ${spokenClock(to)}가 바뀐 시간이에요 → ${clockLabel(to)}.`,
      traps: [
        {
          minutes: from,
          hint: '원래 시간을 적었어요. “from A to B”에서 바뀐 시간은 to 뒤에 나와요.',
        },
      ],
    });
  },
  rand => {
    const named = between(rand, 8, 17);
    const type = pick(rand, ['quarter to', 'quarter past', 'half past']);
    const minutes = named * 60 + (type === 'quarter to' ? -15 : type === 'quarter past' ? 15 : 30);
    const hour12 = named % 12 || 12;
    const phrase = `${type === 'half past' ? '' : 'a '}${type} ${SMALL[hour12]}`;
    const said = `${phrase} ${dayPart(minutes)}`;
    const meaning =
      type === 'quarter to'
        ? `${hour12}시 15분 전 = ${plainClock(minutes)}`
        : `${hour12}시 ${type === 'half past' ? 30 : 15}분`;
    const frame = pick(rand, [
      {
        scene: '외부 미팅에 함께 갈 동료가 만날 시간을 정합니다.',
        ask: '로비에서 몇 시에 만나나요?',
        spoken: `Let’s meet in the lobby at ${said}.`,
      },
      {
        scene: '채용 담당자가 다음 지원자의 면접 시작 시간을 알려 줍니다.',
        ask: '다음 면접은 몇 시에 시작하나요?',
        spoken: `The next candidate’s interview starts at ${said}.`,
      },
    ]);
    return timeItem({
      ...frame,
      minutes,
      focus: 'quarter / half와 to / past',
      worked: `${phrase} = ${meaning}, ${dayPart(minutes)} = ${halfDay(minutes)} → ${clockLabel(minutes)}.`,
      traps:
        type === 'quarter to'
          ? [
              {
                minutes: named * 60 + 45,
                hint: 'to는 ‘~ 전’이에요. 그 시각이 되기 15분 전으로 계산하세요.',
              },
              {
                minutes: named * 60 + 15,
                hint: 'to는 ‘~ 전’이에요. past(지나서)와 반대 방향이에요.',
              },
            ]
          : [
              {
                minutes: named * 60 - (type === 'half past' ? 30 : 15),
                hint: 'past는 ‘~ 지나서’예요. 그 시각에서 시간이 더 지난 때예요.',
              },
            ],
    });
  },
  rand => {
    const named = between(rand, 8, 17);
    const gap = pick(rand, [5, 10, 20, 25]);
    const before = rand() < 0.5;
    const minutes = named * 60 + (before ? -gap : gap);
    const hour12 = named % 12 || 12;
    const phrase = `${under100(gap)} ${before ? 'to' : 'past'} ${SMALL[hour12]}`;
    const said = `${phrase} ${dayPart(minutes)}`;
    const frame = pick(rand, [
      {
        scene: '공장 견학 셔틀의 출발 시간을 안내받습니다.',
        ask: '셔틀은 몇 시에 출발하나요?',
        spoken: `The shuttle to the factory leaves at ${said}.`,
      },
      {
        scene: '화상 회의에 접속할 시간을 진행자가 알려 줍니다.',
        ask: '몇 시에 접속해야 하나요?',
        spoken: `Please dial in to the video call at ${said}.`,
      },
    ]);
    return timeItem({
      ...frame,
      minutes,
      focus: '분 + to / past 시간 표현',
      worked: `${phrase} = ${hour12}시 ${gap}분${before ? ` 전 = ${plainClock(minutes)}` : ''}, ${dayPart(minutes)} = ${halfDay(minutes)} → ${clockLabel(minutes)}.`,
      traps: before
        ? [
            { minutes: named * 60 + gap, hint: 'to는 ‘~ 전’이에요. 그 시각에서 분을 빼야 해요.' },
            {
              minutes: named * 60 + 60 - gap,
              hint: '분은 맞게 뺐지만 시가 달라요. “to” 뒤의 시각이 되기 전이라 한 시간 앞이에요.',
            },
          ]
        : [
            {
              minutes: named * 60 - gap,
              hint: 'past는 ‘~ 지나서’예요. 그 시각에 분을 더해야 해요.',
            },
          ],
    });
  },
  rand => {
    const evening = rand() < 0.5;
    const hour = evening ? between(rand, 18, 22) : between(rand, 6, 9);
    const minute = pick(rand, [5, 7, 8, 9]);
    const minutes = hour * 60 + minute;
    const said = spokenClock(minutes);
    const frame = evening
      ? {
          scene: 'IT팀이 오늘 밤 서버 점검 시작 시간을 공지합니다.',
          ask: '서버 점검은 몇 시에 시작하나요?',
          spoken: `Server maintenance will start at ${said} tonight.`,
        }
      : {
          scene: '출장 일정을 확인하며 첫 기차의 출발 시간을 듣습니다.',
          ask: '첫 기차는 몇 시에 출발하나요?',
          spoken: `The first train to the client site leaves at ${said}`,
        };
    return timeItem({
      ...frame,
      minutes,
      focus: '“oh five”처럼 0이 들어간 분',
      worked: `${said}에서 “oh ${SMALL[minute]}”는 0${minute}분이에요 → ${clockLabel(minutes)}.`,
      traps:
        minute * 10 < 60
          ? [
              {
                minutes: hour * 60 + minute * 10,
                hint: `“oh ${SMALL[minute]}”(:0${minute})를 “${under100(minute * 10)}”(:${minute * 10})로 들었어요. oh는 숫자 0이에요.`,
              },
            ]
          : [],
    });
  },
];

const DATE = [
  rand => {
    const day = pick(rand, [13, 30]);
    const month = pick(rand, [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const said = `${MONTHS[month - 1]} the ${ordinal(day)}`;
    const frame = pick(rand, [
      {
        scene: '팀장이 분기 보고서 제출 기한을 알려 줍니다.',
        ask: '분기 보고서 제출 기한은 몇 월 며칠인가요?',
        spoken: `The quarterly report is due on ${said}.`,
      },
      {
        scene: '인사팀이 건강검진 예약 마감일을 공지합니다.',
        ask: '건강검진 예약 마감일은 몇 월 며칠인가요?',
        spoken: `Please book your health check-up by ${said}.`,
      },
    ]);
    return dateItem({
      ...frame,
      month,
      day,
      focus: 'thirteenth / thirtieth 구분',
      worked: `${MONTHS[month - 1]} = ${month}월, the ${ordinal(day)} = ${day}일. thirTEENTH(13일)는 뒤 음절을 세게, THIRtieth(30일)는 앞 음절을 세게 말하고 “-ti-eth”로 음절이 하나 더 있어요.`,
      traps: [
        {
          month,
          day: day === 13 ? 30 : 13,
          hint: 'thirteenth(13일)와 thirtieth(30일)를 바꿔 들었어요.',
        },
      ],
    });
  },
  rand => {
    const day = pick(rand, [2, 3, 4, 8, 21, 22, 23, 24, 26, 27, 28]);
    const month = between(rand, 1, 12);
    const said = `the ${ordinal(day)} of ${MONTHS[month - 1]}`;
    const frame = pick(rand, [
      {
        scene: '해외 지사의 휴무일 안내를 듣습니다.',
        ask: '지사가 문을 닫는 날은 몇 월 며칠인가요?',
        spoken: `Our Singapore office will be closed on ${said}.`,
      },
      {
        scene: '시설팀이 사무실 이전 날짜를 공지합니다.',
        ask: '사무실 이전 날짜는 몇 월 며칠인가요?',
        spoken: `We’re moving to the new office on ${said}.`,
      },
    ]);
    return dateItem({
      ...frame,
      month,
      day,
      focus: '“the 일 of 월” 순서와 월 이름',
      worked: `the ${ordinal(day)} = ${day}일, of ${MONTHS[month - 1]} = ${month}월 → ${month}월 ${day}일. 영어에서는 “the 일 of 월” 순서로도 말해요.`,
    });
  },
  rand => {
    const month = pick(rand, [4, 6, 9, 11]);
    const startDay = between(rand, 26, 29);
    const endDay = between(rand, 2, 5);
    const askEnd = rand() < 0.5;
    const said = `from the ${ordinal(startDay)} of ${MONTHS[month - 1]} to the ${ordinal(endDay)} of ${MONTHS[month]}`;
    const side = askEnd ? '끝나는' : '시작하는';
    const frame = pick(rand, [
      {
        scene: '교육 담당자가 신입 사원 교육 기간을 안내합니다.',
        ask: `교육이 ${side} 날은 몇 월 며칠인가요?`,
        spoken: `The new-hire training runs ${said}.`,
      },
      {
        scene: '거래처가 공장 정기 점검 기간을 알려 줍니다.',
        ask: `점검이 ${side} 날은 몇 월 며칠인가요?`,
        spoken: `The plant will be closed for maintenance ${said}.`,
      },
    ]);
    const start = { month, day: startDay };
    const end = { month: month + 1, day: endDay };
    return dateItem({
      ...frame,
      ...(askEnd ? end : start),
      focus: 'from … to … 기간에서 시작일과 종료일 구분',
      worked: `from 뒤가 시작일(${month}월 ${startDay}일), to 뒤가 종료일(${month + 1}월 ${endDay}일)이에요. 질문은 ${askEnd ? '종료일' : '시작일'}을 묻고 있어요.`,
      traps: [
        {
          ...(askEnd ? start : end),
          hint: `${askEnd ? '시작일' : '종료일'}을 적었어요. from 뒤가 시작, to 뒤가 끝이에요.`,
        },
      ],
    });
  },
  rand => {
    const year = between(rand, 2027, 2031);
    const month = pick(rand, [1, 3, 5, 7, 8, 10, 12]);
    const day = pick(rand, [1, 15, 21, 23, 31]);
    const yearWords = `twenty ${under100(year - 2000)}`;
    const said = `the ${ordinal(day)} of ${MONTHS[month - 1]}, ${yearWords}`;
    const frame = pick(rand, [
      {
        scene: '총무팀이 창고 임대 계약의 만료일을 확인해 줍니다.',
        ask: '임대 계약 만료일은 언제인가요? (연도 포함)',
        spoken: `The lease on the Daejeon warehouse expires on ${said}.`,
      },
      {
        scene: '법무팀이 공급 계약의 갱신 기한을 알려 줍니다.',
        ask: '공급 계약 갱신 기한은 언제인가요? (연도 포함)',
        spoken: `The supply contract must be renewed by ${said}.`,
      },
    ]);
    return dateItem({
      ...frame,
      month,
      day,
      year,
      focus: '연도 읽기 (twenty twenty-…)',
      worked: `the ${ordinal(day)} of ${MONTHS[month - 1]} = ${month}월 ${day}일, ${yearWords} = ${year}년 → ${year}-${pad(month)}-${pad(day)}.`,
    });
  },
  rand => {
    const day = pick(rand, [12, 20]);
    const month = between(rand, 1, 12);
    const said = `${MONTHS[month - 1]} the ${ordinal(day)}`;
    const frame = pick(rand, [
      {
        scene: '인사팀이 비자 서류 제출 기한을 알려 줍니다.',
        ask: '비자 서류 제출 기한은 몇 월 며칠인가요?',
        spoken: `The visa paperwork has to reach HR by ${said}.`,
      },
      {
        scene: '고객사가 시제품을 받고 싶은 날짜를 말합니다.',
        ask: '시제품 납품 희망일은 몇 월 며칠인가요?',
        spoken: `We’d like the prototype delivered on ${said}.`,
      },
    ]);
    return dateItem({
      ...frame,
      month,
      day,
      focus: 'twelfth / twentieth 구분',
      worked: `${MONTHS[month - 1]} = ${month}월, the ${ordinal(day)} = ${day}일. twelfth(12일)는 한 음절이고 끝이 f-th, twentieth(20일)는 “twen-ti-eth” 세 음절이에요.`,
      traps: [
        {
          month,
          day: day === 12 ? 20 : 12,
          hint: 'twelfth(12일)와 twentieth(20일)를 바꿔 들었어요.',
        },
      ],
    });
  },
];

// Templates rotate with the number of saved records, figures come from the seed:
// every round is new material, and a draft rebuilds the same round from two integers.
function buildRound(seed, round) {
  const rand = prng(seed);
  const items = [];
  for (let slot = 0; slot < ROUND_SLOTS; slot++) {
    for (const templates of [MONEY, TIME, DATE]) {
      items.push(templates[(round * ROUND_SLOTS + slot) % templates.length](rand));
    }
  }
  return items;
}

/* ----- reading the learner's notation ----- */

function plainNumber(text) {
  if (/^\d+(\.\d+)?$/.test(text)) return Number(text);
  if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) return Number(text.replace(/,/g, ''));
  if (/^\d{1,3}( \d{3})+(\.\d+)?$/.test(text)) return Number(text.replace(/ /g, ''));
  return null;
}

function koreanSmall(text) {
  if (!text) return null;
  if (/^\d+(\.\d+)?$/.test(text)) return Number(text);
  let rest = text;
  let total = 0;
  for (const [unit, scale] of [
    ['천', 1000],
    ['백', 100],
  ]) {
    const at = rest.indexOf(unit);
    if (at < 0) continue;
    const digits = rest.slice(0, at);
    if (!/^\d+$/.test(digits)) return null;
    total += Number(digits) * scale;
    rest = rest.slice(at + 1);
  }
  if (rest) {
    if (!/^\d+$/.test(rest)) return null;
    total += Number(rest);
  }
  return total;
}

// 350만, 1억 2,000만, 4만 2500, 2천5백
function koreanAmount(text) {
  let rest = text;
  let total = 0;
  for (const [unit, scale] of [
    ['억', 1e8],
    ['만', 1e4],
  ]) {
    const at = rest.indexOf(unit);
    if (at < 0) continue;
    const part = koreanSmall(rest.slice(0, at));
    if (part === null) return null;
    total += part * scale;
    rest = rest.slice(at + 1);
  }
  if (rest) {
    const part = koreanSmall(rest);
    if (part === null) return null;
    total += part;
  }
  return total;
}

function unitOf(token) {
  if (/\$|usd|dollar|달러|불/.test(token)) return 'dollar';
  if (/€|eur|유로/.test(token)) return 'euro';
  if (/£|gbp|pound|파운드/.test(token)) return 'pound';
  return 'won';
}

function parseMoney(raw) {
  const input = fold(raw).trim();
  const unreadable =
    '금액 숫자를 읽지 못했어요. 숫자와 통화만 써 주세요. 예 형식: $0,000.00 · 0,000 EUR · 000만 원';
  if (!/\d/.test(input))
    return {
      error: '금액을 아라비아 숫자로 써 주세요. 영어 단어나 한글 숫자만으로는 읽을 수 없어요.',
    };
  const units = new Set((input.match(UNIT_PATTERN) || []).map(unitOf));
  if (units.size > 1) return { error: '통화는 한 가지만 써 주세요.' };
  let body = input
    .replace(UNIT_PATTERN, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\s?[.,;]$/, '');
  let scale = 1;
  const suffix = body.match(/^(.*\d)\s?(billion|bn|million|mil|mn|m|thousand|k)$/);
  if (suffix) {
    body = suffix[1].trim();
    scale = SCALES[suffix[2]];
  }
  let value;
  if (/[억만천백]/.test(body))
    value = scale === 1 ? koreanAmount(body.replace(/[\s,]/g, '')) : null;
  else value = plainNumber(body);
  if (value === null) {
    return {
      error: /,/.test(body)
        ? '쉼표는 천 단위(세 자리마다) 구분에만 쓰고, 소수점은 마침표(.)로 써 주세요.'
        : unreadable,
    };
  }
  const amount = value * scale;
  if (!Number.isFinite(amount) || amount > 1e13)
    return { error: '금액이 너무 커서 읽을 수 없어요. 자릿수를 다시 확인해 주세요.' };
  if (!units.size)
    return {
      error:
        '통화 단위를 함께 써 주세요: $ · € · £ · ₩ 기호, USD · EUR · GBP · KRW, 또는 달러 · 유로 · 파운드 · 원.',
    };
  const unit = [...units][0];
  const { ko, decimals } = UNITS[unit];
  if (!fitsDenomination(body, scale, decimals)) {
    const step = decimals ? `${10 ** -decimals}${ko}(소수점 아래 ${decimals}자리)` : `1${ko}`;
    return {
      error: `${ko} 금액은 ${step} 단위까지만 쓸 수 있어요. 그보다 작은 자릿수는 지우고 다시 써 주세요. k · million · 만 같은 단위를 붙였다면 곱한 뒤의 금액이 기준이에요.`,
    };
  }
  return { amount, unit };
}

// Floats would let 14000.001 round to 14000.00, so precision is checked on the written digits:
// after its multiplier (k · million · 만 · 억) the amount must be a whole number of the currency's
// smallest unit. 14.000k USD and 14000.000 USD pass; 14000.001 USD does not.
function fitsDenomination(body, scale, decimals) {
  const shift = Math.round(Math.log10(scale));
  const terms = [...body.replace(/[\s,]/g, '').matchAll(/(\d+)\.(\d+)(억|만)?/g)].map(
    ([, whole, fraction, unit]) => ({
      digits: BigInt(whole + fraction),
      places: fraction.length - shift - (unit === '억' ? 8 : unit === '만' ? 4 : 0),
    }),
  );
  const places = Math.max(decimals, ...terms.map(term => term.places));
  const total = terms.reduce(
    (sum, term) => sum + term.digits * 10n ** BigInt(places - term.places),
    0n,
  );
  return total % 10n ** BigInt(places - decimals) === 0n;
}

function parseTime(raw) {
  let text = fold(raw).replace(/\s+/g, ' ').trim();
  const unreadable =
    '시각을 읽지 못했어요. 24시간제 HH:MM 또는 12시간제 h:mm AM/PM(오전/오후) 형식으로 써 주세요.';
  let meridiem = '';
  const korean = text.match(/^(오전|오후)\s?/);
  if (korean) {
    meridiem = korean[1] === '오전' ? 'am' : 'pm';
    text = text.slice(korean[0].length);
  }
  const english = text.match(/\s?([ap])\.?\s?m\.?$/);
  if (english) {
    if (meridiem) return { error: unreadable };
    meridiem = english[1] === 'a' ? 'am' : 'pm';
    text = text.slice(0, english.index).trim();
  }
  text = text.replace(/\s?[.,;]$/, '');
  let hour;
  let minute;
  let twoDigit = false;
  let match;
  if ((match = text.match(/^(\d{1,2})\s?:\s?(\d{2})$/))) {
    hour = Number(match[1]);
    minute = Number(match[2]);
    twoDigit = match[1].length === 2;
  } else if ((match = text.match(/^(\d{1,2})\s?시(?:\s?(\d{1,2})\s?분|\s?(반))?$/))) {
    hour = Number(match[1]);
    minute = match[3] ? 30 : Number(match[2] || 0);
    twoDigit = match[1].length === 2;
  } else if (meridiem && (match = text.match(/^(\d{1,2})(?:\.(\d{2}))?$/))) {
    hour = Number(match[1]);
    minute = Number(match[2] || 0);
  } else if (/^\d{3,4}$/.test(text)) {
    return { error: '시와 분 사이에 콜론(:)을 넣어 주세요. 형식: HH:MM' };
  } else {
    return { error: unreadable };
  }
  if (hour > 23 || minute > 59) return { error: '시는 0–23, 분은 0–59 범위로 써 주세요.' };
  if (meridiem) {
    if (hour >= 1 && hour <= 12)
      return { minutes: ((hour % 12) + (meridiem === 'pm' ? 12 : 0)) * 60 + minute };
    if (meridiem === 'pm' && hour > 12) return { minutes: hour * 60 + minute };
    return { error: 'AM/PM이나 오전/오후를 붙일 때는 시를 1–12로 써 주세요.' };
  }
  if (hour === 0 || hour > 12 || twoDigit) return { minutes: hour * 60 + minute };
  // A bare "9:30" could be either half of the day; ask instead of guessing.
  const mm = pad(minute);
  return {
    error: `오전인지 오후인지 알 수 없어요. 오전이면 0${hour}:${mm} 또는 ${hour}:${mm} AM, 오후면 ${hour + 12}:${mm} 또는 ${hour}:${mm} PM처럼 써 주세요.`,
  };
}

function monthNumber(word) {
  if (word === 'sept') return 9;
  if (word.length < 3) return 0;
  return MONTHS.findIndex(name => name.toLowerCase().startsWith(word)) + 1;
}

function parseDate(raw) {
  const text = fold(raw).replace(/\s+/g, ' ').trim();
  const unreadable =
    '날짜를 읽지 못했어요. M월 D일 · Month D(영어 월 이름) · YYYY-MM-DD 중 하나로 써 주세요.';
  let month;
  let day;
  let year = null;
  let match;
  if ((match = text.match(/^(\d{4})\s?[-/.]\s?(\d{1,2})\s?[-/.]\s?(\d{1,2})\.?$/))) {
    [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  } else if ((match = text.match(/^(?:(\d{4})\s?년\s?)?(\d{1,2})\s?월\s?(\d{1,2})\s?일?\.?$/))) {
    [year, month, day] = [match[1] ? Number(match[1]) : null, Number(match[2]), Number(match[3])];
  } else if (
    (match = text.match(
      /^([a-z]{3,9})\.?,?\s?(?:the )?(\d{1,2})(?:st|nd|rd|th)?(?:,?\s?(\d{4}))?\.?$/,
    ))
  ) {
    [month, day, year] = [
      monthNumber(match[1]),
      Number(match[2]),
      match[3] ? Number(match[3]) : null,
    ];
    if (!month) return { error: unreadable };
  } else if (
    (match = text.match(
      /^(?:the )?(\d{1,2})(?:st|nd|rd|th)?\s?(?:of )?([a-z]{3,9})\.?(?:,?\s?(\d{4}))?\.?$/,
    ))
  ) {
    [day, month, year] = [
      Number(match[1]),
      monthNumber(match[2]),
      match[3] ? Number(match[3]) : null,
    ];
    if (!month) return { error: unreadable };
  } else if ((match = text.match(/^(\d{1,2})\s?[-/.]\s?(\d{1,2})(?:\s?[-/.]\s?(\d{4}))?\.?$/))) {
    const first = Number(match[1]);
    const second = Number(match[2]);
    year = match[3] ? Number(match[3]) : null;
    const firstIsMonth = first >= 1 && first <= 12;
    const secondIsMonth = second >= 1 && second <= 12;
    if (firstIsMonth && secondIsMonth && first !== second) {
      // 3/4 is March 4 in one locale and 3 April in another; never guess.
      return {
        error: `‘${first}/${second}’처럼 숫자만 쓰면 ${first}월 ${second}일인지 ${second}월 ${first}일인지 알 수 없어요. ‘${first}월 ${second}일’처럼 월과 일을 밝히거나, 영어 월 이름 또는 YYYY-MM-DD 형식으로 써 주세요.`,
      };
    }
    if (firstIsMonth) [month, day] = [first, second];
    else if (secondIsMonth) [month, day] = [second, first];
    else return { error: unreadable };
  } else {
    return { error: unreadable };
  }
  if (!(month >= 1 && month <= 12) || !(day >= 1 && day <= MONTH_DAYS[month - 1])) {
    return { error: '달력에 없는 날짜예요. 월은 1–12, 일은 그 달의 날짜 범위로 써 주세요.' };
  }
  // February 29 without a year stays valid; with a year it must be a Gregorian leap year.
  if (
    year !== null &&
    month === 2 &&
    day === 29 &&
    !((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0)
  ) {
    return {
      error: `${year}년은 윤년이 아니라서 2월 29일이 없어요. ${year}년 2월은 28일까지이니 날짜나 연도를 다시 확인해 주세요.`,
    };
  }
  return { month, day, year };
}

/* ----- comparing the normalized value ----- */

function gradeMoney(item, raw) {
  const parsed = parseMoney(raw);
  if (parsed.error) return { status: 'format', message: parsed.error };
  const read = moneyLabel(parsed.amount, parsed.unit);
  const got = cents(parsed.amount);
  const sameAmount = got === item.key;
  if (sameAmount && parsed.unit === item.unit) return { status: 'ok', match: true, read, hint: '' };
  const trap = item.traps.find(entry => entry.key === got);
  const ratio = got / item.key;
  const hint = sameAmount
    ? `숫자는 같고 통화가 달라요. 문장에서 들린 단위는 ${UNITS[item.unit].name}(${UNITS[item.unit].ko})예요.`
    : trap
      ? trap.hint
      : [10, 100, 1000, 0.1, 0.01, 0.001].some(step => Math.abs(ratio - step) < step * 1e-9)
        ? '숫자 조합은 같고 자릿수(0의 개수)가 달라요. thousand는 0이 세 개, million은 0이 여섯 개예요.'
        : '숫자가 달라요. 풀이에서 thousand · hundred · 소수점 덩어리 중 어디가 달랐는지 확인하세요.';
  return { status: 'ok', match: false, read, hint };
}

function gradeTime(item, raw) {
  const parsed = parseTime(raw);
  if (parsed.error) return { status: 'format', message: parsed.error };
  const read = clockLabel(parsed.minutes);
  if (parsed.minutes === item.key) return { status: 'ok', match: true, read, hint: '' };
  const trap = item.traps.find(entry => entry.key === parsed.minutes);
  const hint = trap
    ? trap.hint
    : Math.abs(parsed.minutes - item.key) === 720
      ? '시와 분은 같고 오전/오후가 반대예요. a.m. · in the morning은 오전, p.m. · in the afternoon · in the evening · tonight은 오후예요.'
      : parsed.minutes % 60 === item.key % 60
        ? '분은 같고 시가 달라요. 풀이에서 시를 가리키는 단어를 확인하세요.'
        : Math.floor(parsed.minutes / 60) === Math.floor(item.key / 60)
          ? '시는 같고 분이 달라요. 풀이에서 분을 가리키는 단어를 확인하세요.'
          : '시와 분이 모두 달라요. 풀이에서 표현이 가리키는 시각을 단계별로 확인하세요.';
  return { status: 'ok', match: false, read, hint };
}

function gradeDate(item, raw) {
  const parsed = parseDate(raw);
  if (parsed.error) return { status: 'format', message: parsed.error };
  if (item.year && parsed.year === null) {
    return {
      status: 'format',
      message:
        '이 문제는 연도까지 답해야 해요. 연도를 포함해 다시 써 주세요. 형식: YYYY-MM-DD · Month D, YYYY · YYYY년 M월 D일',
    };
  }
  const extraYear = parsed.year !== null && !item.year;
  const read = `${parsed.year !== null ? `${parsed.year}년 ` : ''}${parsed.month}월 ${parsed.day}일${extraYear ? ' (문장에 연도가 없어 연도는 비교하지 않았어요)' : ''}`;
  const sameDay = parsed.month === item.month && parsed.day === item.day;
  if (sameDay && (!item.year || parsed.year === item.year))
    return { status: 'ok', match: true, read, hint: '' };
  const trap = item.traps.find(entry => entry.key === parsed.month * 100 + parsed.day);
  const hint = sameDay
    ? '월과 일은 같고 연도가 달라요. 풀이에서 연도 읽는 법을 확인하세요.'
    : trap
      ? trap.hint
      : parsed.month === item.day && parsed.day === item.month
        ? '월과 일이 서로 바뀌었어요. 풀이에서 월 이름과 서수(날짜)를 구분해 보세요.'
        : parsed.month === item.month
          ? '월은 같고 일이 달라요. 풀이에서 서수(-th) 발음을 확인하세요.'
          : parsed.day === item.day
            ? `일은 같고 월이 달라요. ${MONTHS[item.month - 1]}은(는) ${item.month}월이에요.`
            : '월과 일이 모두 달라요. 풀이에서 월 이름과 서수를 하나씩 확인하세요.';
  return { status: 'ok', match: false, read, hint };
}

const GRADERS = { money: gradeMoney, time: gradeTime, date: gradeDate };
const playCount = value => (Number.isInteger(value) && value > 0 ? Math.min(value, 99) : 0);

function mountPrecision(env) {
  const { root } = env;
  const state = {
    seed: 0,
    round: 0,
    items: [],
    index: 0,
    answers: [],
    value: '',
    plays: 0,
    assisted: false,
    phase: 'ask',
  };

  function resetCurrent() {
    state.value = '';
    state.plays = 0;
    // Without a device voice the transcript is the only way in, and the item is recorded as text-assisted.
    state.assisted = !env.canSpeak;
  }

  function begin(seed, round) {
    Object.assign(state, {
      seed,
      round,
      items: buildRound(seed, round),
      index: 0,
      answers: [],
      phase: 'ask',
    });
    resetCurrent();
  }

  function restore() {
    const draft = env.draft;
    if (!validSeed(draft.seed)) {
      begin(newSeed(), env.records.length);
      return;
    }
    begin(draft.seed, Number.isInteger(draft.round) && draft.round >= 0 ? draft.round % 3000 : 0);
    for (const entry of list(draft.answers).slice(0, state.items.length)) {
      if (!isObject(entry) || typeof entry.v !== 'string') break;
      const value = clean(entry.v, MAX_ANSWER);
      const result = GRADERS[state.items[state.answers.length].kind](
        state.items[state.answers.length],
        value,
      );
      if (result.status !== 'ok') break;
      state.answers.push({ value, plays: playCount(entry.p), assisted: entry.t === 1, ...result });
    }
    state.index = state.answers.length;
    if (state.index >= state.items.length) {
      state.phase = 'summary';
      return;
    }
    const current = isObject(draft.cur) ? draft.cur : {};
    state.value = clean(current.v, MAX_ANSWER);
    state.plays = playCount(current.p);
    state.assisted = current.t === 1 || !env.canSpeak;
  }

  function persist() {
    env.saveDraft({
      seed: state.seed,
      round: state.round,
      answers: state.answers.map(answer => ({
        v: answer.value,
        p: answer.plays,
        t: answer.assisted ? 1 : 0,
      })),
      cur:
        state.phase === 'ask'
          ? { v: clean(state.value, MAX_ANSWER), p: state.plays, t: state.assisted ? 1 : 0 }
          : null,
    });
  }

  const modeLabel = answer => (answer.assisted ? '텍스트 보조' : `듣기만 (${answer.plays}회)`);

  function coaching() {
    const missed = [
      ...new Set(
        state.items
          .filter((_, index) => state.answers[index] && !state.answers[index].match)
          .map(item => item.focus),
      ),
    ];
    const assisted = state.answers.filter(answer => answer.assisted).length;
    const replayed = state.answers.some(answer => !answer.assisted && answer.plays > 1);
    const notes = [];
    if (missed.length)
      notes.push(
        `값이 달랐던 유형: ${missed.join(' · ')}. 풀이를 다시 읽고, 같은 문장을 들으며 숫자 부분을 소리 내어 따라 말해 보세요. 다음 연습에서는 같은 유형이 새 숫자로 나와요.`,
      );
    if (assisted)
      notes.push(`텍스트 보조로 푼 ${assisted}문제는 다음에 듣기만으로 다시 도전해 보세요.`);
    if (!notes.length) {
      notes.push(
        replayed
          ? '모든 값이 듣기만으로 일치했어요. 다음에는 한 번만 듣고 답해 보세요.'
          : '모든 값이 한 번 듣고 일치했어요. 실제 통화에서는 “So that’s …, correct?”처럼 숫자를 되물어 확인하는 문장도 함께 연습해 보세요.',
      );
    }
    return notes.join(' ');
  }

  function record() {
    const total = state.answers.length;
    const matched = state.answers.filter(answer => answer.match).length;
    const assisted = state.answers.filter(answer => answer.assisted).length;
    const count = kind => state.items.filter(item => item.kind === kind).length;
    return {
      title: '숫자·날짜·시각 정확히 듣기',
      rows: [
        row(
          '연습 방식',
          `기기 음성으로 영어 문장을 듣고 숫자 표기로 답하기 · ${total}문제 (금액 ${count('money')} · 시각 ${count('time')} · 날짜 ${count('date')})`,
        ),
        row(
          '값 비교 결과',
          `기준 값과 일치 ${matched} / ${total} · 듣기만 ${total - assisted}문제 · 텍스트 보조 ${assisted}문제. 입력을 숫자로 정규화해 비교한 결과이며 영어 실력 점수가 아니에요.`,
        ),
        ...state.answers.map((answer, index) => {
          const item = state.items[index];
          return row(
            `${index + 1}. ${KINDS[item.kind]} · ${modeLabel(answer)} · ${answer.match ? '일치' : '불일치'}`,
            `질문: ${item.ask} / 들은 문장: ${item.spoken} / 내 답: ${answer.value} (읽은 값 ${answer.read}) / 기준 값: ${item.display} / 풀이: ${item.worked}`,
          );
        }),
        row('다음에 집중할 점', coaching()),
      ],
    };
  }

  function askView() {
    const item = state.items[state.index];
    const format = FORMATS[item.kind];
    const ready = state.plays > 0 || state.assisted;
    const note = state.assisted
      ? `${env.canSpeak ? '텍스트 보조 모드예요.' : '이 화면에서는 음성을 재생할 수 없어 대본으로 진행해요.'} 대본의 숫자는 영어 단어로 적혀 있으니 숫자 표기로 바꿔 답하세요. 이 문제는 ‘텍스트 보조’로 기록돼요.`
      : state.plays
        ? `듣기 ${state.plays}회 · 듣기만으로 푸는 중이에요. 필요하면 다시 들을 수 있어요.`
        : '숫자는 화면에 나오지 않아요. 기기 음성으로 문장을 듣고 숫자로 적어 보세요. 소리가 나지 않으면 ‘대본 보고 풀기’를 누르세요.';
    return `<section class="wl-panel wl-stack" data-wl-item="${state.index + 1}" data-wl-kind="${item.kind}" data-wl-mode="${state.assisted ? 'text' : 'audio'}">
        <h3 tabindex="-1">문제 ${state.index + 1} / ${state.items.length} · ${KINDS[item.kind]}</h3>
        <p>${esc(item.scene)}</p>
        <p><strong>${esc(item.ask)}</strong></p>
        <div class="wl-row">
          ${env.canSpeak ? `<button type="button" class="${state.plays ? 'wl-secondary' : 'wl-primary'}" data-wl-action="play">${state.plays ? '다시 듣기' : '영어 문장 듣기'}</button>` : ''}
          ${state.assisted ? '' : '<button type="button" class="wl-secondary" data-wl-action="transcript">대본 보고 풀기 (텍스트 보조로 기록)</button>'}
        </div>
        ${state.assisted ? `<p class="wl-prompt" lang="en" data-wl-transcript>${esc(item.spoken)}</p>` : ''}
        <p class="wl-note" data-wl-mode-note>${esc(note)}</p>
        <form class="wl-stack" data-wl-form="answer" novalidate>
          <label class="wl-field"><span>${esc(format.label(item))}</span>
            <input type="text" name="answer" value="${esc(state.value)}" maxlength="${MAX_ANSWER}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="wl-recall-format wl-recall-error"></label>
          <p class="wl-note" id="wl-recall-format">${esc(format.hint(item))}</p>
          <p class="wl-error" role="alert" id="wl-recall-error" data-wl-error hidden></p>
          <div class="wl-row"><button type="submit" class="${ready ? 'wl-primary' : 'wl-secondary'}" data-wl-action="submit">답 확인하기</button></div>
        </form>
      </section>`;
  }

  function feedbackView() {
    const item = state.items[state.index];
    const answer = state.answers[state.index];
    const last = state.index === state.items.length - 1;
    return `<section class="wl-panel wl-stack" data-wl-item="${state.index + 1}" data-wl-kind="${item.kind}" data-wl-result="${answer.match ? 'match' : 'mismatch'}" data-wl-mode="${answer.assisted ? 'text' : 'audio'}">
        <p class="wl-note">문제 ${state.index + 1} / ${state.items.length} · ${KINDS[item.kind]} · ${esc(modeLabel(answer))}</p>
        <h3 tabindex="-1">${answer.match ? '기준 값과 일치해요' : '기준 값과 달라요'}</h3>
        <p data-wl-answer><strong>내 답</strong> ${esc(answer.value)} → 읽은 값 ${esc(answer.read)}</p>
        <p><strong>기준 값</strong> <span data-wl-reference>${esc(item.display)}</span></p>
        ${!answer.match && answer.hint ? `<p data-wl-hint><strong>확인할 점</strong> ${esc(answer.hint)}</p>` : ''}
        <p class="wl-prompt" lang="en">${esc(item.spoken)}</p>
        <p class="wl-example" data-wl-worked><strong>풀이</strong> ${esc(item.worked)}</p>
        <p class="wl-note">입력을 숫자로 정규화해 기준 값과 비교한 결과예요. 영어 실력 점수가 아니에요.</p>
        <div class="wl-row">
          ${env.canSpeak ? '<button type="button" class="wl-secondary" data-wl-action="replay">문장 다시 듣기</button>' : ''}
          <button type="button" class="wl-primary" data-wl-action="next">${last ? '결과 정리 보기' : '다음 문제'}</button>
        </div>
      </section>`;
  }

  function summaryView() {
    const total = state.answers.length;
    const matched = state.answers.filter(answer => answer.match).length;
    const assisted = state.answers.filter(answer => answer.assisted).length;
    return `<section class="wl-panel wl-stack" data-wl-matched="${matched}" data-wl-total="${total}">
        <h3 tabindex="-1">이번 연습 정리</h3>
        <p>기준 값과 일치한 문제 <strong>${matched} / ${total}</strong> · 듣기만 ${total - assisted}문제 · 텍스트 보조 ${assisted}문제</p>
        <p class="wl-note">입력을 숫자로 정규화해 기준 값과 비교한 결과예요. 영어 실력 점수가 아니에요.</p>
        <ol>${state.answers
          .map((answer, index) => {
            const item = state.items[index];
            return `<li data-wl-result="${answer.match ? 'match' : 'mismatch'}">
            <p><strong>${KINDS[item.kind]} · ${answer.match ? '일치' : '불일치'} · ${esc(modeLabel(answer))}</strong></p>
            <p class="wl-example" lang="en">${esc(item.spoken)}</p>
            <p class="wl-note">내 답 ${esc(answer.value)} (읽은 값 ${esc(answer.read)}) · 기준 값 ${esc(item.display)}</p>
          </li>`;
          })
          .join('')}</ol>
        <p data-wl-coaching><strong>다음에 집중할 점</strong> ${esc(coaching())}</p>
        <div class="wl-row">
          <button type="button" class="wl-primary" data-wl-action="finish">기록 저장하고 리뷰 보기</button>
          <button type="button" class="wl-secondary" data-wl-action="restart">기록하지 않고 새 문제로 다시 하기</button>
        </div>
      </section>`;
  }

  function render(target = 'h3[tabindex]') {
    if (!env.alive()) return;
    if (state.phase !== 'summary' && !state.items[state.index]) state.phase = 'summary';
    if (state.phase === 'feedback' && !state.answers[state.index]) state.phase = 'ask';
    const view = { ask: askView, feedback: feedbackView, summary: summaryView }[state.phase]();
    root.innerHTML = `<div class="wl-stack" data-wl-recall="precision" data-wl-step="${state.phase}">${view}</div>`;
    if (target) focusOn(root, target);
  }

  function readValue() {
    const field = root.querySelector('input[name="answer"]');
    if (field) state.value = field.value;
  }

  const actions = {
    play() {
      if (state.phase !== 'ask') return;
      readValue();
      state.plays = Math.min(state.plays + 1, 99);
      persist();
      env.speak(state.items[state.index].spoken);
      render('input[name="answer"]');
    },
    transcript() {
      if (state.phase !== 'ask') return;
      readValue();
      state.assisted = true;
      persist();
      render('input[name="answer"]');
    },
    answer() {
      if (state.phase !== 'ask') return;
      readValue();
      const item = state.items[state.index];
      const value = clean(state.value, MAX_ANSWER);
      if (!value) {
        showError(
          root,
          '답을 입력해 주세요. 공백만으로는 확인할 수 없어요.',
          'input[name="answer"]',
        );
        return;
      }
      if (!state.plays && !state.assisted) {
        showError(
          root,
          '먼저 ‘영어 문장 듣기’를 눌러 문장을 들어 주세요. 소리가 나지 않으면 ‘대본 보고 풀기’를 쓸 수 있어요.',
          '[data-wl-action="play"]',
        );
        return;
      }
      const result = GRADERS[item.kind](item, value);
      // Unreadable or ambiguous notation is asked again, never counted as a wrong value.
      if (result.status !== 'ok') {
        showError(root, result.message, 'input[name="answer"]');
        return;
      }
      env.quiet();
      state.answers[state.index] = {
        value,
        plays: state.plays,
        assisted: state.assisted,
        ...result,
      };
      state.phase = 'feedback';
      persist();
      render();
    },
    replay() {
      if (state.phase === 'feedback') env.speak(state.items[state.index].spoken);
    },
    next() {
      if (state.phase !== 'feedback') return;
      env.quiet();
      state.index += 1;
      resetCurrent();
      state.phase = state.index < state.items.length ? 'ask' : 'summary';
      persist();
      render();
    },
    restart() {
      env.quiet();
      begin(newSeed(), state.round + 1);
      persist();
      render();
    },
    finish() {
      if (state.phase === 'summary' && state.answers.length) env.finish(record());
    },
  };

  env.on('submit', event => {
    event.preventDefault();
    actions[event.target?.dataset?.wlForm]?.();
  });
  env.on('click', event => {
    const button = actionButton(event, root);
    if (button) actions[button.dataset.wlAction]?.(button);
  });
  env.on('input', event => {
    if (event.target?.name !== 'answer') return;
    state.value = event.target.value;
    clearError(root);
  });
  env.on('change', event => {
    if (event.target?.name === 'answer' && state.phase === 'ask') persist();
  });

  restore();
  render('');
}

/* ==========================================================================
   transfer — reuse one expression for a new recipient and purpose
   ========================================================================== */

const USED_LABEL = '사용한 표현';
const MAX_SENTENCE = 400;
const MAX_VARIANT = 80;
const MAX_CHOICES = 60;

const RECIPIENTS = [
  {
    id: 'lead',
    label: '직속 팀장',
    formal: true,
    tone: '보고하는 사이 · 결론부터 짧게, 공손하지만 돌려 말하지 않기',
    check: '요청이나 보고 내용이 문장 앞쪽에 있는지, maybe · I think로 흐리지 않았는지',
  },
  {
    id: 'peer',
    label: '다른 부서 동료',
    formal: false,
    tone: '협조를 구하는 사이 · 배경을 한마디 붙이고 부담을 줄이는 말투',
    check: '왜 필요한지 한마디가 있는지, 명령형 대신 Could you… · Would you mind… 형태인지',
  },
  {
    id: 'client',
    label: '외부 고객사 담당자',
    formal: true,
    tone: '격식을 갖추는 사이 · 완곡한 요청형과 구체적인 정보',
    check:
      'gonna · wanna · asap 같은 구어나 줄임 표현이 없는지, 날짜나 수량 같은 구체 정보가 있는지',
  },
  {
    id: 'newhire',
    label: '이번 주에 입사한 팀원',
    formal: false,
    tone: '안내하는 사이 · 쉬운 단어로 분명하게, 다음 행동 알려 주기',
    check: '사내 약어 없이 이해되는지, 상대가 다음에 할 일이 드러나는지',
  },
  {
    id: 'vendor',
    label: '납품 업체 영업 담당자',
    formal: true,
    tone: '거래 관계 · 정중하되 조건과 기한을 분명하게',
    check: '기한 · 수량 · 조건이 숫자로 들어 있는지, 요청이 한 가지로 분명한지',
  },
];

const PURPOSES = [
  {
    id: 'reschedule',
    label: '일정 조정 요청',
    request: true,
    check: '새 날짜나 시간 제안이 문장에 들어 있는지',
    details: [
      '다음 주 화요일로 잡힌 데모를 목요일로 옮기고 싶어요.',
      '내일 오전 점검 회의를 30분 늦추고 싶어요.',
      '이번 주 금요일 마감을 다음 주 월요일로 미루고 싶어요.',
    ],
    frames: ['Would it be possible to move … to …?', 'Could we push … back to …?'],
  },
  {
    id: 'update',
    label: '진행 상황 공유',
    request: false,
    check: '지금 상태(끝난 것과 남은 것)와 다음 단계가 드러나는지',
    details: [
      '시안 검토가 예정보다 하루 늦어지고 있어요.',
      '테스트를 대부분 마쳤고 큰 문제는 없어요.',
      '견적서 초안을 방금 보냈어요.',
    ],
    frames: ['Here’s where we are: …', 'So far we have …, and next we will …'],
  },
  {
    id: 'help',
    label: '도움이나 자료 요청',
    request: true,
    check: '무엇이 언제까지 필요한지 분명한지',
    details: [
      '지난 분기 판매 자료가 내일까지 필요해요.',
      '발표 자료를 10분만 검토해 달라고 부탁하려 해요.',
      '새 시스템 접속 권한을 신청하는 방법을 묻고 싶어요.',
    ],
    frames: ['Could you send me … by …?', 'Would you mind taking a quick look at …?'],
  },
  {
    id: 'decline',
    label: '정중한 거절과 대안 제시',
    request: false,
    check: '거절 이유 한마디와 대신 할 수 있는 것이 함께 있는지',
    details: [
      '이번 주에는 추가 업무를 맡기 어렵고, 다음 주 수요일부터는 가능해요.',
      '요청받은 할인율은 어렵지만 무료 배송은 제안할 수 있어요.',
      '회의 참석은 어렵지만 의견을 글로 보낼 수 있어요.',
    ],
    frames: [
      'I’m afraid I can’t …, but I could …',
      'Unfortunately … won’t work for us. What about …?',
    ],
  },
  {
    id: 'confirm',
    label: '결정이나 합의 내용 확인',
    request: false,
    check: '확인하려는 내용(날짜 · 담당 · 수량)이 문장에 명시됐는지',
    details: [
      '회의에서 정한 출시일과 담당자를 다시 확인하려 해요.',
      '전화로 합의한 수량과 납기를 글로 남기려 해요.',
      '다음 단계가 누구 몫인지 확실히 해 두려 해요.',
    ],
    frames: ['Just to confirm, we agreed that …', 'To make sure we’re aligned, …'],
  },
];

const REFLECT = [
  {
    name: 'meaning',
    legend: '뜻',
    options: [
      ['same', '원래 뜻 그대로 썼어요'],
      ['shifted', '조금 다른 뜻으로 쓴 것 같아요'],
      ['unsure', '잘 모르겠어요'],
    ],
  },
  {
    name: 'tone',
    legend: '받는 사람',
    options: [
      ['fits', '이 사람에게 그대로 보내도 돼요'],
      ['fix', '말투를 고치고 싶어요'],
      ['unsure', '잘 모르겠어요'],
    ],
  },
  {
    name: 'purpose',
    legend: '목적',
    options: [
      ['clear', '한 번 읽으면 목적이 드러나요'],
      ['fix', '목적이 더 분명해야 해요'],
      ['unsure', '잘 모르겠어요'],
    ],
  },
];
const REQUEST_WORDS = new Set([
  'could',
  'would',
  'can',
  'may',
  'please',
  'mind',
  'possible',
  'wondering',
  'appreciate',
]);
const CASUAL_WORDS = new Set([
  'gonna',
  'wanna',
  'gotta',
  'asap',
  'thx',
  'pls',
  'plz',
  'hey',
  'yeah',
  'yep',
  'nope',
  'u',
  'ur',
  'btw',
]);

function situations(seed) {
  const rand = prng(seed);
  return {
    recipients: shuffled(rand, RECIPIENTS).slice(0, 3),
    purposes: shuffled(rand, PURPOSES)
      .slice(0, 3)
      .map(purpose => ({ ...purpose, detail: pick(rand, purpose.details) })),
  };
}

function recentExpressions(records) {
  const used = new Set();
  for (const record of records.slice(0, 12)) {
    for (const entry of list(record.rows)) {
      if (isObject(entry) && entry.label === USED_LABEL && typeof entry.text === 'string')
        used.add(normalize(entry.text));
    }
  }
  return used;
}

function sentenceProblem(sentence, expression) {
  const text = clean(sentence, MAX_SENTENCE);
  if (!text) return '문장을 입력해 주세요. 공백만으로는 확인할 수 없어요.';
  const words = tokens(text).filter(word => /[a-z]/.test(word));
  if (!words.length) return '영어 문장으로 써 주세요.';
  if (words.length < 4)
    return '네 단어 이상의 문장으로 써 주세요. 받는 사람과 목적이 드러나야 해요.';
  if (containsPhrase(text, expression.text) && words.length < tokens(expression.text).length + 2) {
    return '표현만 거의 그대로 적혀 있어요. 새 상황의 내용을 두 단어 이상 붙여 문장으로 완성해 주세요.';
  }
  if (expression.example && normalize(text) === normalize(expression.example)) {
    return '처음 익힌 예문과 같아요. 새 상황에 맞게 내용을 바꿔 직접 써 주세요.';
  }
  return '';
}

// Surface checks only. They point at things to look at; they never grade the English.
function observe(sentence, recipient, purpose) {
  const text = sentence.trim();
  const words = tokens(text);
  const notes = [];
  if (!/[.?!]["'’”)]*$/.test(text)) notes.push('문장 끝에 마침표나 물음표가 없어요.');
  if (/^[a-z]/.test(text))
    notes.push('첫 글자가 소문자예요. 업무 메시지는 대문자로 시작하면 정돈돼 보여요.');
  if (/[ㄱ-ㆎ가-힣]/.test(text)) notes.push('한글이 섞여 있어요. 그 부분도 영어로 바꿔 보세요.');
  if (words.length > 35)
    notes.push(`단어가 ${words.length}개예요. 두 문장으로 나누면 받는 사람이 읽기 쉬워요.`);
  if (purpose.request && !text.includes('?') && !words.some(word => REQUEST_WORDS.has(word))) {
    notes.push(
      '요청하는 목적인데 Could you…, Would it be possible…, please 같은 요청 표지가 보이지 않아요. 일부러 뺀 것이 아니라면 넣어 보세요.',
    );
  }
  const casual = [...new Set(words.filter(word => CASUAL_WORDS.has(word)))];
  if (recipient.formal && casual.length)
    notes.push(
      `${recipient.label}에게는 ${casual.join(', ')} 같은 구어나 줄임 표현이 가볍게 보일 수 있어요.`,
    );
  return notes;
}

function mountTransfer(env) {
  const { root } = env;
  const recent = recentExpressions(env.records);
  const own = savedCards(env.saved).cards;
  const used = card => recent.has(normalize(card.text));
  // Expressions not practised here recently come first.
  const saved = [...own.filter(card => !used(card)), ...own.filter(used)].slice(0, MAX_CHOICES);
  const ownTexts = new Set(own.map(card => normalize(card.text)));
  const openStarters = STARTERS.filter(item => !ownTexts.has(normalize(item.text)));
  const starterPool = openStarters.length ? openStarters : STARTERS;
  const starterOffset = (env.records.length * 3) % starterPool.length;
  const starterChoice = item => ({
    value: `x-${item.id}`,
    source: 'starter',
    key: item.id,
    text: item.text,
    meaning: item.meaning,
    example: item.example,
  });
  const options = new Map();
  saved.forEach((card, index) =>
    options.set(`s${index}`, { ...card, value: `s${index}`, source: 'saved' }),
  );
  starterPool.slice(0, 5).forEach((_, index) => {
    const choice = starterChoice(starterPool[(starterOffset + index) % starterPool.length]);
    options.set(choice.value, choice);
  });

  const state = {
    seed: newSeed(),
    step: 'setup',
    choice: '',
    recipient: '',
    purpose: '',
    sentence: '',
    first: '',
    variant: '',
    checks: { meaning: '', tone: '', purpose: '' },
  };
  let scene = situations(state.seed);

  const expression = () => options.get(state.choice);
  const recipient = () => scene.recipients.find(item => item.id === state.recipient);
  const purpose = () => scene.purposes.find(item => item.id === state.purpose);
  const ready = () => Boolean(expression() && recipient() && purpose());
  const resetReflection = () =>
    Object.assign(state, {
      first: '',
      variant: '',
      checks: { meaning: '', tone: '', purpose: '' },
    });

  function restore() {
    const draft = env.draft;
    if (!validSeed(draft.seed)) return;
    state.seed = draft.seed;
    scene = situations(state.seed);
    if (draft.src === 'saved') {
      state.choice =
        [...options.values()].find(item => item.source === 'saved' && item.key === draft.key)
          ?.value || '';
    } else if (draft.src === 'starter') {
      const starter = STARTERS.find(item => item.id === draft.key);
      if (starter) {
        const choice = starterChoice(starter);
        if (!options.has(choice.value)) options.set(choice.value, choice);
        state.choice = choice.value;
      }
    }
    state.recipient = scene.recipients.some(item => item.id === draft.rec) ? draft.rec : '';
    state.purpose = scene.purposes.some(item => item.id === draft.pur) ? draft.pur : '';
    state.sentence = typeof draft.s === 'string' ? draft.s.slice(0, MAX_SENTENCE) : '';
    state.first = typeof draft.first === 'string' ? draft.first.slice(0, MAX_SENTENCE) : '';
    state.variant = clean(draft.variant, MAX_VARIANT);
    for (const group of REFLECT) {
      const value = isObject(draft.chk) ? draft.chk[group.name] : '';
      if (group.options.some(([option]) => option === value)) state.checks[group.name] = value;
    }
    if (!ready() || !['write', 'check'].includes(draft.step)) state.step = 'setup';
    else
      state.step =
        draft.step === 'check' && !sentenceProblem(state.sentence, expression())
          ? 'check'
          : 'write';
  }

  function persist() {
    const chosen = expression();
    env.saveDraft({
      seed: state.seed,
      step: state.step,
      src: chosen ? chosen.source : '',
      key: chosen ? chosen.key : '',
      rec: state.recipient,
      pur: state.purpose,
      s: state.sentence.slice(0, MAX_SENTENCE),
      first: state.first,
      variant: state.variant,
      chk: { ...state.checks },
    });
  }

  function usage() {
    const chosen = expression();
    const kind = containsPhrase(state.sentence, chosen.text)
      ? 'verbatim'
      : state.variant && containsPhrase(state.sentence, state.variant)
        ? 'variant'
        : 'unconfirmed';
    const text =
      kind === 'verbatim'
        ? `문장에 “${chosen.text}” 표현이 글자 그대로 들어 있어요.`
        : kind === 'variant'
          ? `적어 주신 형태 “${state.variant}”이(가) 문장에 있어요. 학습자가 직접 표시한 변형으로 기록해요.`
          : state.variant
            ? `적어 주신 형태 “${state.variant}”은(는) 문장에 보이지 않아요. 문장에 쓴 그대로 옮겨 적어 주세요.`
            : `“${chosen.text}” 표현이 글자 그대로는 보이지 않아요. 시제나 인칭에 맞게 형태를 바꿔 썼다면, 문장에 쓴 형태를 아래 칸에 적어 주세요.`;
    return { kind, text };
  }

  const reflectLabel = name => {
    const group = REFLECT.find(item => item.name === name);
    return (group.options.find(([value]) => value === state.checks[name]) || ['', '선택 안 함'])[1];
  };

  function advice(usageKind) {
    const chosen = expression();
    const notes = [];
    if (usageKind === 'unconfirmed')
      notes.push(
        `문장에서 “${chosen.text}” 표현이 확인되지 않았어요. 다음에는 이 표현을 넣어 같은 상황으로 다시 써 보세요.`,
      );
    if (state.checks.meaning !== 'same') {
      notes.push(
        chosen.meaning
          ? `표현의 뜻(${chosen.meaning})을 다시 확인하고, 그 뜻이 그대로 통하는 문장으로 한 번 더 써 보세요.`
          : '이 표현의 뜻을 먼저 확인한 뒤, 그 뜻이 통하는 문장으로 다시 써 보세요.',
      );
    }
    if (state.checks.tone !== 'fits')
      notes.push(`${recipient().label} 기준으로 다시 볼 점: ${recipient().check}.`);
    if (state.checks.purpose !== 'clear')
      notes.push(`‘${purpose().label}’ 기준으로 다시 볼 점: ${purpose().check}.`);
    if (!notes.length)
      notes.push(
        '세 항목 모두 괜찮다고 점검했어요. 같은 표현을 다른 받는 사람과 목적 조합으로 한 번 더 옮겨 써 보면 쓰임 범위가 넓어져요.',
      );
    return notes.join(' ');
  }

  function record() {
    const chosen = expression();
    const sentence = clean(state.sentence, MAX_SENTENCE);
    const first = clean(state.first, MAX_SENTENCE);
    const revised = Boolean(first) && normalize(first) !== normalize(sentence);
    const { kind } = usage();
    const usageText = {
      verbatim: '문장에 표현이 글자 그대로 들어 있음',
      variant: `학습자가 직접 표시한 변형 형태: ${state.variant}`,
      unconfirmed: '문장에서 표현이 확인되지 않음 (변형 형태도 표시하지 않음)',
    }[kind];
    return {
      title: `표현 옮겨 쓰기 · ${clean(chosen.text, 48)}`,
      rows: [
        row(USED_LABEL, chosen.text),
        row(
          '표현 출처와 뜻',
          `${chosen.source === 'saved' ? '내 표현 노트' : '연습용 예시 표현 (노트에 저장되지 않음)'} · ${chosen.meaning ? `뜻: ${chosen.meaning}` : '저장된 뜻 없음'}`,
        ),
        chosen.example && row('처음 익힌 예문', chosen.example),
        row(
          '새 상황',
          `받는 사람: ${recipient().label} (${recipient().tone}) / 목적: ${purpose().label} — ${purpose().detail}`,
        ),
        revised && row('처음 쓴 문장', first),
        row(revised ? '고쳐 쓴 문장' : '내 문장', sentence),
        row(
          '표현 사용 확인',
          `${usageText}. 글자 일치만 확인한 것이며 표현을 알맞게 썼는지는 판단하지 않았어요.`,
        ),
        row(
          '자기 점검',
          REFLECT.map(group => `${group.legend}: ${reflectLabel(group.name)}`).join(' · '),
        ),
        row('다음에 해 볼 것', advice(kind)),
      ].filter(Boolean),
    };
  }

  function detailHtml() {
    const chosen = expression();
    if (!chosen) return '<p class="wl-note">표현을 고르면 뜻과 처음 익힌 예문이 여기에 나와요.</p>';
    const hasExample = chosen.example && normalize(chosen.example) !== normalize(chosen.text);
    return `<p class="wl-note">${chosen.source === 'saved' ? '내 표현 노트에서 고른 표현' : '연습용 예시 표현 · 내 노트에 저장되지 않아요'}</p>
      <p class="wl-prompt" lang="en" data-wl-expression>${esc(chosen.text)}</p>
      <p>${chosen.meaning ? `<strong>뜻</strong> ${esc(chosen.meaning)}` : '저장된 뜻이 없어요. 내가 알고 있는 뜻을 기준으로 써 보세요.'}</p>
      ${
        hasExample
          ? `<p class="wl-note">처음 익힌 예문 · 그대로 옮기지 말고 새 상황에 맞게 써 보세요.</p>
        <p class="wl-example" lang="en">${esc(chosen.example)}</p>`
          : ''
      }`;
  }

  const optionHtml = item =>
    `<option value="${item.value}"${item.value === state.choice ? ' selected' : ''}>${esc(clean(item.text, 70))}${item.meaning ? ` — ${esc(clean(item.meaning, 40))}` : ''}</option>`;
  const radioGroup = (
    name,
    legend,
    items,
    current,
    note,
  ) => `<fieldset class="wl-options"><legend>${legend}</legend>
      ${items
        .map(
          item => `<label><input type="radio" name="${name}" value="${item.id}"${item.id === current ? ' checked' : ''}>
        <span><strong>${esc(item.label)}</strong> · ${esc(note(item))}</span></label>`,
        )
        .join('')}
    </fieldset>`;

  function setupView() {
    const choices = [...options.values()];
    const mine = choices.filter(item => item.source === 'saved');
    const practice = choices.filter(item => item.source === 'starter');
    return `<form class="wl-stack" data-wl-form="setup" novalidate>
        <section class="wl-panel wl-stack">
          <h3 tabindex="-1">1. 옮겨 쓸 표현 고르기</h3>
          <label class="wl-field"><span>표현</span>
            <select name="expression">
              <option value="">표현을 골라 주세요</option>
              ${mine.length ? `<optgroup label="내 표현 노트">${mine.map(optionHtml).join('')}</optgroup>` : ''}
              <optgroup label="연습용 예시 표현 (내 노트에 없는 표현)">${practice.map(optionHtml).join('')}</optgroup>
            </select></label>
          ${mine.length ? '' : '<p class="wl-note">아직 저장한 표현이 없어 연습용 예시 표현만 보여요. 표현 노트에 저장한 표현이 생기면 이 목록의 맨 위에 나와요.</p>'}
          <div class="wl-stack" data-wl-detail>${detailHtml()}</div>
        </section>
        <section class="wl-panel wl-stack">
          <h3>2. 새 상황 정하기</h3>
          <p class="wl-note">표현을 처음 익힌 상황과 다른 조합을 골라 보세요. 받는 사람에 따라 말투가, 목적에 따라 문장 내용이 달라져요.</p>
          ${radioGroup('recipient', '받는 사람', scene.recipients, state.recipient, item => item.tone)}
          ${radioGroup('purpose', '목적', scene.purposes, state.purpose, item => item.detail)}
          <div class="wl-row"><button type="button" class="wl-secondary" data-wl-action="reroll">다른 상황 보기</button></div>
        </section>
        <p class="wl-error" role="alert" data-wl-error hidden></p>
        <div class="wl-row"><button type="submit" class="wl-primary" data-wl-action="begin">이 상황으로 문장 쓰기</button></div>
      </form>`;
  }

  function writeView() {
    return `<section class="wl-panel wl-stack">
        <h3 tabindex="-1">새 상황에 맞춰 직접 쓰기</h3>
        ${detailHtml()}
      </section>
      <section class="wl-panel wl-stack" data-wl-situation>
        <h3>새 상황</h3>
        <p><strong>받는 사람</strong> ${esc(recipient().label)} · ${esc(recipient().tone)}</p>
        <p><strong>목적</strong> ${esc(purpose().label)} · ${esc(purpose().detail)}</p>
      </section>
      <form class="wl-panel wl-stack" data-wl-form="write" novalidate>
        <label class="wl-field"><span>이 상황에서 보낼 영어 문장 (표현을 넣어 직접 쓰기)</span>
          <textarea name="sentence" rows="4" maxlength="${MAX_SENTENCE}" lang="en" autocapitalize="sentences" spellcheck="false">${esc(state.sentence)}</textarea></label>
        <p class="wl-note">먼저 혼자 써 보세요. 점검 항목과 참고 틀은 문장을 확인한 뒤에 보여 드려요.</p>
        <p class="wl-error" role="alert" data-wl-error hidden></p>
        <div class="wl-row">
          <button type="submit" class="wl-primary" data-wl-action="check">문장 확인하기</button>
          <button type="button" class="wl-secondary" data-wl-action="back-setup">표현과 상황 다시 고르기</button>
        </div>
      </form>`;
  }

  function checkView() {
    const chosen = expression();
    const note = usage();
    const notes = observe(state.sentence, recipient(), purpose());
    const questions = {
      meaning: chosen.meaning
        ? `‘${chosen.meaning}’라는 뜻 그대로 썼나요?`
        : '내가 알고 있는 이 표현의 뜻 그대로 썼나요?',
      tone: `${recipient().label}에게 맞는 말투인가요? 확인할 점: ${recipient().check}`,
      purpose: `‘${purpose().label}’ 목적이 드러나나요? 확인할 점: ${purpose().check}`,
    };
    return `<form class="wl-stack" data-wl-form="reflect" novalidate>
        <section class="wl-panel wl-stack">
          <h3 tabindex="-1">내 문장 점검</h3>
          <p class="wl-prompt" lang="en" data-wl-sentence>${esc(state.sentence.trim())}</p>
          <p class="wl-note">표현 <span lang="en">${esc(chosen.text)}</span> · 받는 사람 ${esc(recipient().label)} · 목적 ${esc(purpose().label)} (${esc(purpose().detail)})</p>
        </section>
        <section class="wl-panel wl-stack" data-wl-usage="${note.kind}">
          <h3>표현 사용 확인 · 글자 일치만 확인해요</h3>
          <p data-wl-usage-note>${esc(note.text)}</p>
          ${
            note.kind === 'verbatim'
              ? ''
              : `<label class="wl-field"><span>문장에 쓴 변형 형태 (선택)</span>
            <input type="text" name="variant" value="${esc(state.variant)}" maxlength="${MAX_VARIANT}" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false"></label>`
          }
          <p class="wl-note">글자가 일치하는지만 본 것이에요. 표현을 알맞게 썼는지나 영어 실력은 판단하지 않으니, 아래 자기 점검에서 직접 확인해 주세요.</p>
        </section>
        <section class="wl-panel wl-stack" data-wl-format-notes>
          <h3>형식 확인 · 문법 평가가 아니에요</h3>
          ${
            notes.length
              ? `<ul>${notes.map(text => `<li>${esc(text)}</li>`).join('')}</ul>`
              : '<p>끝 문장부호, 대문자, 요청 표지처럼 기계로 확인할 수 있는 형식 문제는 보이지 않아요. 문법과 자연스러움은 확인하지 못해요.</p>'
          }
        </section>
        <section class="wl-panel wl-stack">
          <h3>자기 점검</h3>
          <p class="wl-note">문장을 소리 내어 한 번 읽고 세 가지를 직접 판단해 주세요. 고른 내용이 기록에 남아요.</p>
          ${REFLECT.map(
            group => `<fieldset class="wl-options"><legend>${esc(questions[group.name])}</legend>
            ${group.options.map(([value, label]) => `<label><input type="radio" name="check-${group.name}" value="${value}"${state.checks[group.name] === value ? ' checked' : ''}> <span>${label}</span></label>`).join('')}
          </fieldset>`,
          ).join('')}
        </section>
        <section class="wl-panel wl-stack" data-wl-frames>
          <h3>참고 틀 · 모범 답안이 아니에요</h3>
          <p class="wl-note">‘${esc(purpose().label)}’ 목적에서 자주 쓰는 문장 뼈대예요. 문장을 고칠 때만 참고하고, 표현과 내용은 직접 채워 보세요.</p>
          ${purpose()
            .frames.map(frame => `<p class="wl-example" lang="en">${esc(frame)}</p>`)
            .join('')}
        </section>
        <p class="wl-error" role="alert" data-wl-error hidden></p>
        <div class="wl-row">
          <button type="submit" class="wl-primary" data-wl-action="finish">기록 저장하고 리뷰 보기</button>
          <button type="button" class="wl-secondary" data-wl-action="revise">문장 고치기</button>
        </div>
      </form>`;
  }

  function render(target = 'h3[tabindex]') {
    if (!env.alive()) return;
    if (state.step !== 'setup' && !ready()) state.step = 'setup';
    const view = { setup: setupView, write: writeView, check: checkView }[state.step]();
    root.innerHTML = `<div class="wl-stack" data-wl-recall="transfer" data-wl-step="${state.step}">${view}</div>`;
    if (target) focusOn(root, target);
  }

  // Changing the expression or the situation makes earlier reflection stale.
  function choose(key, value) {
    if (state[key] === value) return;
    state[key] = value;
    resetReflection();
  }

  function readSetup() {
    const select = root.querySelector('select[name="expression"]');
    if (select) choose('choice', options.has(select.value) ? select.value : '');
    for (const name of ['recipient', 'purpose']) {
      const checked = root.querySelector(`input[name="${name}"]:checked`);
      if (checked) choose(name, checked.value);
    }
  }

  function readReflection() {
    const variant = root.querySelector('input[name="variant"]');
    state.variant = variant ? clean(variant.value, MAX_VARIANT) : '';
    for (const group of REFLECT) {
      const checked = root.querySelector(`input[name="check-${group.name}"]:checked`);
      state.checks[group.name] =
        checked && group.options.some(([value]) => value === checked.value) ? checked.value : '';
    }
  }

  function showUsage() {
    const note = usage();
    const section = root.querySelector('[data-wl-usage]');
    const text = root.querySelector('[data-wl-usage-note]');
    if (section) section.dataset.wlUsage = note.kind;
    if (text) text.textContent = note.text;
  }

  const actions = {
    setup() {
      readSetup();
      const missing = [
        !expression() && '표현',
        !recipient() && '받는 사람',
        !purpose() && '목적',
      ].filter(Boolean);
      if (missing.length) {
        const selector = {
          표현: 'select[name="expression"]',
          '받는 사람': 'input[name="recipient"]',
          목적: 'input[name="purpose"]',
        }[missing[0]];
        showError(root, `아직 고르지 않은 항목이 있어요: ${missing.join(', ')}`, selector);
        return;
      }
      state.step = 'write';
      persist();
      render('textarea[name="sentence"]');
    },
    reroll() {
      readSetup();
      state.seed = newSeed();
      scene = situations(state.seed);
      state.recipient = '';
      state.purpose = '';
      resetReflection();
      persist();
      render('input[name="recipient"]');
    },
    write() {
      const field = root.querySelector('textarea[name="sentence"]');
      if (field) state.sentence = field.value.slice(0, MAX_SENTENCE);
      const problem = sentenceProblem(state.sentence, expression());
      if (problem) {
        showError(root, problem, 'textarea[name="sentence"]');
        return;
      }
      state.step = 'check';
      persist();
      render();
    },
    'back-setup'() {
      const field = root.querySelector('textarea[name="sentence"]');
      if (field) state.sentence = field.value.slice(0, MAX_SENTENCE);
      state.step = 'setup';
      persist();
      render();
    },
    revise() {
      if (!state.first) state.first = state.sentence;
      state.checks = { meaning: '', tone: '', purpose: '' };
      state.step = 'write';
      persist();
      render('textarea[name="sentence"]');
    },
    reflect() {
      readReflection();
      if (state.variant && !containsPhrase(state.sentence, state.variant)) {
        showUsage();
        showError(
          root,
          '적어 주신 변형 형태가 문장에 보이지 않아요. 문장에 쓴 그대로 옮겨 적거나 칸을 비워 주세요.',
          'input[name="variant"]',
        );
        return;
      }
      const open = REFLECT.filter(group => !state.checks[group.name]);
      if (open.length) {
        showError(
          root,
          `자기 점검에서 아직 고르지 않은 항목이 있어요: ${open.map(group => group.legend).join(', ')}`,
          `input[name="check-${open[0].name}"]`,
        );
        return;
      }
      env.finish(record());
    },
  };

  env.on('submit', event => {
    event.preventDefault();
    if (
      state.step ===
      { setup: 'setup', write: 'write', reflect: 'check' }[event.target?.dataset?.wlForm]
    ) {
      actions[event.target.dataset.wlForm]();
    }
  });
  env.on('click', event => {
    const button = actionButton(event, root);
    if (button) actions[button.dataset.wlAction]?.(button);
  });
  env.on('input', event => {
    const field = event.target;
    if (field?.name === 'sentence') state.sentence = field.value.slice(0, MAX_SENTENCE);
    else if (field?.name === 'variant') {
      state.variant = clean(field.value, MAX_VARIANT);
      showUsage();
    } else return;
    clearError(root);
  });
  env.on('change', event => {
    const field = event.target;
    const name = typeof field?.name === 'string' ? field.name : '';
    if (name === 'expression') {
      choose('choice', options.has(field.value) ? field.value : '');
      const detail = root.querySelector('[data-wl-detail]');
      if (detail) detail.innerHTML = detailHtml();
    } else if ((name === 'recipient' || name === 'purpose') && field.checked) {
      if (scene[`${name}s`].some(item => item.id === field.value)) choose(name, field.value);
    } else if (name.startsWith('check-') && field.checked) {
      const group = REFLECT.find(item => item.name === name.slice(6));
      if (group && group.options.some(([value]) => value === field.value))
        state.checks[group.name] = field.value;
    } else if (name === 'sentence') {
      state.sentence = field.value.slice(0, MAX_SENTENCE);
    } else if (name === 'variant') {
      state.variant = clean(field.value, MAX_VARIANT);
    } else {
      return;
    }
    clearError(root);
    persist();
  });

  restore();
  render('');
}

const MOUNTS = { spaced: mountSpaced, precision: mountPrecision, transfer: mountTransfer };
