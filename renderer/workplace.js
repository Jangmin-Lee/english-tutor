// Cadence — 업무 영어 연습 hub.
// Owns the activity list, the per-activity drafts, completed records, the recall
// schedule and the generic review. The three activity modules never see storage:
// they get a context object and a fresh root, and hand back an optional cleanup.
import { icon } from './icons.js';
import { isPracticeDay, practiceDay } from './streak.js';
// Namespace imports keep the fixed file and export names of the contract while a
// misnamed export degrades to an in-hub message instead of a blank shell.
import * as meetingsModule from './workplace-meetings.js';
import * as studioModule from './workplace-studio.js';
import * as recallModule from './workplace-recall.js';
import { chooseJourney, reviewJourney } from './journey.js';

const STORAGE_KEY = 'cadence:workplace:v1';

// Everything kept on the device is bounded, so one long answer cannot crowd out the rest.
const LIMIT = Object.freeze({
  records: 40,
  recent: 4,
  rows: 12,
  title: 120,
  label: 60,
  rowText: 4000,
  recordText: 12000,
  preview: 160,
  draftText: 4000,
  draftChars: 16000,
  draftDepth: 6,
  draftKeys: 60,
  draftItems: 200,
  schedule: 400,
  phrase: 300,
  saved: 300,
  speech: 600,
  notice: 200,
});

const GROUPS = [
  {
    id: 'meetings',
    title: '회의 실전',
    english: 'Meetings',
    lede: '넘기고, 되묻고, 조율하고, 정리하는 회의의 네 순간을 연습합니다.',
    mount: meetingsModule.mountMeetings,
    activities: [
      {
        id: 'handover',
        icon: 'users',
        title: '인수인계 브리핑',
        english: 'Handover brief',
        skill: '맡던 일의 현황, 남은 일, 주의할 점을 빠짐없이 넘기기',
      },
      {
        id: 'clarify',
        icon: 'message-circle',
        title: '되물어 확인하기',
        english: 'Clarifying questions',
        skill: '모호한 요청의 범위·기한·담당을 질문으로 좁히기',
      },
      {
        id: 'pushback',
        icon: 'sliders-horizontal',
        title: '정중하게 이견 내기',
        english: 'Polite pushback',
        skill: '무리한 요청에 근거와 대안을 붙여 조율하기',
      },
      {
        id: 'minutes',
        icon: 'layout-dashboard',
        title: '회의 결과 정리하기',
        english: 'Meeting minutes',
        skill: '결정 사항과 담당자·기한을 짧은 기록으로 남기기',
      },
    ],
  },
  {
    id: 'studio',
    title: '초안과 다듬기',
    english: 'Studio',
    lede: '처음 쓰고, 다시 말하고, 직접 고치며 한 번 낸 답을 더 낫게 만듭니다.',
    mount: studioModule.mountStudio,
    activities: [
      {
        id: 'email',
        icon: 'send',
        title: '업무 이메일 초안 쓰기',
        english: 'First-draft email',
        skill: '상황을 읽고 목적이 분명한 첫 초안을 끝까지 쓰기',
      },
      {
        id: 'retake',
        icon: 'mic',
        title: '같은 답변 다시 말하기',
        english: 'Second take',
        skill: '한 번 한 답변을 더 짧고 분명하게 다시 말하기',
      },
      {
        id: 'revision',
        icon: 'keyboard',
        title: '내 글 고쳐 쓰기',
        english: 'Self-revision',
        skill: '써 둔 글을 점검 기준에 따라 직접 고치고 원본과 견주기',
      },
    ],
  },
  {
    id: 'recall',
    title: '기억과 정확성',
    english: 'Recall',
    lede: '익힌 표현을 꺼내 쓰고, 틀리면 곤란한 숫자를 정확히 전합니다.',
    mount: recallModule.mountRecall,
    activities: [
      {
        id: 'spaced',
        icon: 'clock',
        title: '표현 간격 복습',
        english: 'Spaced recall',
        skill: '익힌 표현을 간격을 두고 문맥이나 우리말 단서로 다시 떠올리기',
      },
      {
        id: 'precision',
        icon: 'chart-no-axes-column-increasing',
        title: '숫자·날짜·시간 정확히 전달하기',
        english: 'Numbers, dates & times',
        skill: '금액, 수치, 날짜, 시각을 틀림없이 영어로 옮기기',
      },
      {
        id: 'transfer',
        icon: 'arrow-up-right',
        title: '새 상황에 옮겨 쓰기',
        english: 'Transfer',
        skill: '익힌 표현을 처음 보는 업무 장면에 맞게 바꿔 쓰기',
      },
    ],
  },
];

// Lookups go through a Map so an untrusted ID can never reach a prototype member.
const ACTIVITIES = new Map();
for (const group of GROUPS) {
  for (const activity of group.activities) ACTIVITIES.set(activity.id, { ...activity, group });
}

const HUB_CONTROLS = [
  'open',
  'guide',
  'retry',
  'next',
  'back',
  'review',
  'history',
  'jump',
  'delete-record',
  'delete-draft',
  'delete-all',
  'confirm',
  'cancel',
  'save',
]
  .map(name => `[data-wl-${name}]`)
  .join(',');

const MAX_TIME = 8.64e15;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
// Object URLs and inline media never belong in a draft or a record.
const MEDIA_REFERENCE = /^\s*(?:blob:|data:[a-z]+\/[a-z0-9.+-]+[;,])/i;

const dayFormat = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric' });
const dateTimeFormat = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

/* ---------- safe values ---------- */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ESCAPES[char]);

const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const readOwn = (object, key) => (hasOwn(object, key) ? object[key] : undefined);

// Plain assignment of a key such as "__proto__" would change the prototype instead.
function defineOwn(object, key, value) {
  Object.defineProperty(object, key, {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
}

function isPlainObject(value) {
  if (value === null || typeof value !== 'object') return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

// Cuts on a UTF-16 boundary without leaving half of a surrogate pair behind.
function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const last = cut.charCodeAt(cut.length - 1);
  return last >= 0xd800 && last <= 0xdbff ? cut.slice(0, -1) : cut;
}

function cleanText(value, max = Infinity) {
  const source = typeof value === 'number' && Number.isFinite(value) ? String(value) : value;
  if (typeof source !== 'string') return '';
  return clip(source.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS, ''), max);
}

function cleanLine(value, max) {
  return clip(
    cleanText(value, max * 8)
      .replace(/\s+/g, ' ')
      .trim(),
    max,
  ).trim();
}

function toIsoDate(value) {
  const time =
    typeof value === 'number' ? value : typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(time) && Math.abs(time) <= MAX_TIME ? new Date(time).toISOString() : '';
}

function formatWith(format, iso) {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? format.format(new Date(time)) : '';
}

function randomToken() {
  try {
    return Array.from(crypto.getRandomValues(new Uint8Array(6)), byte =>
      byte.toString(16).padStart(2, '0'),
    ).join('');
  } catch {
    return Math.random().toString(36).slice(2, 14).padEnd(12, '0');
  }
}

function newRecordId(taken) {
  let id;
  do {
    id = `wl-${Date.now().toString(36)}-${randomToken()}`;
  } while (taken.has(id));
  return id;
}

/* ---------- records ---------- */

function normalizeRows(value) {
  const rows = [];
  let clipped = false;
  let budget = LIMIT.recordText;
  if (!Array.isArray(value)) return { rows, clipped };
  for (const item of value) {
    if (!isPlainObject(item)) continue;
    const full = cleanText(readOwn(item, 'text')).trim();
    if (!full || MEDIA_REFERENCE.test(full)) continue;
    if (rows.length === LIMIT.rows || budget <= 0) {
      clipped = true;
      break;
    }
    const text = clip(full, Math.min(LIMIT.rowText, budget)).trimEnd();
    if (text.length < full.length) clipped = true;
    rows.push({ label: cleanLine(readOwn(item, 'label'), LIMIT.label) || '내용', text });
    budget -= text.length;
  }
  return { rows, clipped };
}

// Reads one stored record field by field; anything outside the allowlist is ignored.
function normalizeRecord(value, seen) {
  if (!isPlainObject(value)) return null;
  const id = readOwn(value, 'id');
  const activityId = readOwn(value, 'activityId');
  if (typeof id !== 'string' || !ID_PATTERN.test(id) || seen.has(id)) return null;
  if (typeof activityId !== 'string' || !ACTIVITIES.has(activityId)) return null;
  const date = toIsoDate(readOwn(value, 'date'));
  const { rows, clipped } = normalizeRows(readOwn(value, 'rows'));
  if (!date || !rows.length) return null;
  const record = {
    id,
    activityId,
    title: cleanLine(readOwn(value, 'title'), LIMIT.title) || ACTIVITIES.get(activityId).title,
    rows,
    date,
  };
  const day = readOwn(value, 'practiceDay');
  if (isPracticeDay(day)) record.practiceDay = day;
  const sourceId = readOwn(value, 'sourceId');
  if (typeof sourceId === 'string' && ID_PATTERN.test(sourceId) && sourceId !== id)
    record.sourceId = sourceId;
  if (clipped || readOwn(value, 'clipped') === true) record.clipped = true;
  seen.add(id);
  return record;
}

// A finished attempt always becomes a new record; earlier records are never edited.
function buildRecord(activityId, payload, records) {
  if (!isPlainObject(payload)) return null;
  const { rows, clipped } = normalizeRows(readOwn(payload, 'rows'));
  if (!rows.length) return null;
  const taken = new Set(records.map(record => record.id));
  const completed = new Date();
  const record = {
    id: newRecordId(taken),
    activityId,
    title: cleanLine(readOwn(payload, 'title'), LIMIT.title) || ACTIVITIES.get(activityId).title,
    rows,
    date: completed.toISOString(),
    practiceDay: practiceDay(completed),
  };
  const sourceId = readOwn(payload, 'sourceId');
  if (typeof sourceId === 'string' && taken.has(sourceId)) record.sourceId = sourceId;
  if (clipped) record.clipped = true;
  return record;
}

const copyRecord = record => ({ ...record, rows: record.rows.map(row => ({ ...row })) });

function activityStats(records) {
  const stats = new Map();
  for (const record of records) {
    const stat = stats.get(record.activityId);
    if (stat) stat.count += 1;
    else stats.set(record.activityId, { count: 1, latest: record.date });
  }
  return stats;
}

/* ---------- drafts ---------- */

function draftValue(value, depth, state) {
  if (value === null || typeof value === 'boolean') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (typeof value === 'string') {
    const text = cleanText(value);
    if (MEDIA_REFERENCE.test(text)) return undefined;
    const kept = clip(text, LIMIT.draftText);
    if (kept.length < text.length) state.clipped = true;
    return kept;
  }
  if (typeof value !== 'object' || depth >= LIMIT.draftDepth) return undefined;
  if (Array.isArray(value)) {
    if (value.length > LIMIT.draftItems) state.clipped = true;
    return Array.from(
      value.slice(0, LIMIT.draftItems),
      item => draftValue(item, depth + 1, state) ?? null,
    );
  }
  if (!isPlainObject(value)) return undefined;
  const copy = {};
  let count = 0;
  for (const key of Object.keys(value)) {
    if (count === LIMIT.draftKeys) {
      state.clipped = true;
      break;
    }
    if (key.length > 80) continue;
    const item = draftValue(value[key], depth + 1, state);
    if (item === undefined) continue;
    defineOwn(copy, key, item);
    count += 1;
  }
  return copy;
}

// null: not a plain object. Otherwise {draft, clipped, tooLarge}; draft is null when empty.
function sanitizeDraft(value) {
  if (!isPlainObject(value)) return null;
  const state = { clipped: false };
  const draft = draftValue(value, 0, state);
  if (!Object.keys(draft).length) return { draft: null, clipped: false, tooLarge: false };
  // The save time is not the learner's text, so it never counts against the size limit.
  return {
    draft,
    clipped: state.clipped,
    tooLarge: JSON.stringify(draftFields(draft)).length > LIMIT.draftChars,
  };
}

// updatedAt is the hub's own save time, read by the journey to offer the newest draft first.
// Everything else belongs to the module; drafts saved before the stamp existed simply have none.
function draftFields(draft) {
  const fields = { ...draft };
  delete fields.updatedAt;
  return fields;
}

// A new or changed draft gets a fresh save time. Saving the same fields again keeps the stored
// draft as it is, so a flush on the way out never moves an untouched draft ahead of a newer one.
function stampDraft(fields, previous) {
  const same = previous && JSON.stringify(draftFields(previous)) === JSON.stringify(fields);
  return same ? previous : { ...fields, updatedAt: Date.now() };
}

/* ---------- recall schedule ---------- */

const validPhrase = phrase =>
  typeof phrase === 'string' && phrase.length <= LIMIT.phrase && phrase.trim() !== '';

function scheduleEntry(value) {
  if (!isPlainObject(value)) return null;
  const level = readOwn(value, 'level');
  const due = readOwn(value, 'due');
  if (typeof level !== 'number' || !Number.isFinite(level)) return null;
  if (typeof due !== 'number' || !Number.isFinite(due)) return null;
  return { level: Math.min(99, Math.max(0, level)), due: Math.min(MAX_TIME, Math.max(0, due)) };
}

function copySchedule(schedule) {
  const copy = {};
  for (const phrase of Object.keys(schedule)) defineOwn(copy, phrase, { ...schedule[phrase] });
  return copy;
}

// Over the cap, phrases no longer in the notebook go first, then the ones due latest.
function boundSchedule(schedule, keep, savedTexts) {
  let excess = Object.keys(schedule).length - LIMIT.schedule;
  if (excess <= 0) return;
  const candidates = Object.keys(schedule)
    .filter(phrase => phrase !== keep)
    .sort(
      (a, b) =>
        Number(savedTexts.has(a)) - Number(savedTexts.has(b)) || schedule[b].due - schedule[a].due,
    );
  for (const phrase of candidates) {
    if (excess <= 0) break;
    delete schedule[phrase];
    excess -= 1;
  }
}

/* ---------- storage ---------- */

const emptyStore = () => ({ drafts: {}, records: [], schedule: {} });

function normalizeStore(data) {
  const store = emptyStore();
  let dropped = 0;

  const records = readOwn(data, 'records');
  if (Array.isArray(records)) {
    const seen = new Set();
    for (const item of records) {
      const record = normalizeRecord(item, seen);
      if (record) store.records.push(record);
      else dropped += 1;
    }
    store.records.sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
    store.records.length = Math.min(store.records.length, LIMIT.records);
  } else if (records !== undefined) dropped += 1;

  const drafts = readOwn(data, 'drafts');
  if (isPlainObject(drafts)) {
    for (const id of ACTIVITIES.keys()) {
      const stored = readOwn(drafts, id);
      if (stored === undefined) continue;
      const result = sanitizeDraft(stored);
      if (result?.draft && !result.tooLarge) store.drafts[id] = result.draft;
      else dropped += 1;
    }
  } else if (drafts !== undefined) dropped += 1;

  const schedule = readOwn(data, 'schedule');
  if (isPlainObject(schedule)) {
    let count = 0;
    for (const phrase of Object.keys(schedule)) {
      const entry = validPhrase(phrase) ? scheduleEntry(schedule[phrase]) : null;
      if (!entry || count === LIMIT.schedule) {
        dropped += 1;
        continue;
      }
      defineOwn(store.schedule, phrase, entry);
      count += 1;
    }
  } else if (schedule !== undefined) dropped += 1;

  return { store, dropped };
}

// status: ok | repaired (some entries skipped) | unreadable (reset) | unavailable (no storage)
function readStore() {
  let raw;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { store: emptyStore(), status: 'unavailable' };
  }
  if (raw === null) return { store: emptyStore(), status: 'ok' };
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { store: emptyStore(), status: 'unreadable' };
  }
  if (!isPlainObject(data)) return { store: emptyStore(), status: 'unreadable' };
  const { store, dropped } = normalizeStore(data);
  return { store, status: dropped ? 'repaired' : 'ok' };
}

/* ---------- shell-provided data ---------- */

function readSaved(value) {
  const saved = [];
  const seen = new Set();
  if (!Array.isArray(value)) return saved;
  for (const item of value) {
    if (saved.length === LIMIT.saved) break;
    if (item === null || typeof item !== 'object') continue;
    const text = cleanText(item.text, LIMIT.phrase).trim();
    if (!text || seen.has(text)) continue;
    seen.add(text);
    saved.push({
      text,
      meaning: cleanText(item.meaning, 400).trim(),
      example: cleanText(item.example, 800).trim(),
    });
  }
  return saved;
}

// Modules get their own copy, so nothing they do can reach the shell's saved history.
function readSessions(value) {
  if (!Array.isArray(value)) return [];
  try {
    return structuredClone(value);
  } catch {
    /* fall through */
  }
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return [];
  }
}

function clearHandlers(element) {
  for (const key in element) {
    if (key.startsWith('on') && typeof element[key] === 'function') element[key] = null;
  }
}

/* ---------- journey ---------- */

// What the shell needs to suggest a next step and mark practised days: the same sanitized
// read the hub opens with, handed over as copies that share nothing with a later read.
export function getWorkplaceJourneyState() {
  try {
    const { store } = readStore();
    const drafts = {};
    for (const id of ACTIVITIES.keys()) {
      if (hasOwn(store.drafts, id)) drafts[id] = JSON.parse(JSON.stringify(store.drafts[id]));
    }
    return { drafts, records: store.records.map(copyRecord) };
  } catch (error) {
    console.error('[workplace] journey state could not be read:', error);
    return { drafts: {}, records: [] };
  }
}

// The one task suggested above the full list. The journey picks it from the stored drafts and
// records; the hub only accepts an activity ID it knows, so a bad pick leaves the list as it was.
function guideId(store) {
  try {
    const choice = chooseJourney({ drafts: store.drafts, records: store.records });
    const candidates =
      typeof choice === 'string'
        ? [choice]
        : choice !== null && typeof choice === 'object'
          ? [readOwn(choice, 'id'), readOwn(choice, 'activityId')]
          : [];
    return candidates.find(id => typeof id === 'string' && ACTIVITIES.has(id)) ?? '';
  } catch (error) {
    console.error('[workplace] journey suggestion failed:', error);
    return '';
  }
}

// Minutes: the learner's own verdict leads the review, ahead of the long notes and key answers.
// Email: the learner's own subject, then body, lead ahead of the scenario details.
// Display order only; the stored record keeps the order it was saved in.
function reviewRows(record) {
  const { rows } = record;
  const lead =
    record.activityId === 'minutes'
      ? rows.filter(row => row.label.includes('자기 점검'))
      : record.activityId === 'email'
        ? ['내 제목', '내 본문'].flatMap(prefix => rows.filter(row => row.label.startsWith(prefix)))
        : [];
  return lead.length ? [...lead, ...rows.filter(row => !lead.includes(row))] : rows;
}

// The suggestion on a saved review. Without usable markup the review keeps its own actions.
function nextStep(activityId) {
  try {
    const markup = reviewJourney(activityId);
    return typeof markup === 'string' && markup.trim() ? markup : '';
  } catch (error) {
    console.error('[workplace] next-step suggestion failed:', error);
    return '';
  }
}

/* ---------- hub ---------- */

// A saved record opens its review; an activity link starts or resumes the task.
// New and retried saves provide their original practice day. Deletions only refresh records.
export function mountWorkplace(root, options) {
  const host = options ?? {};
  const hostNotify = message => {
    if (typeof host.notify === 'function') host.notify(message);
  };
  const hostRecordsChanged = day => {
    if (disposed || typeof host.onRecordsChanged !== 'function') return;
    try {
      host.onRecordsChanged(day);
    } catch (error) {
      console.error('[workplace] onRecordsChanged failed:', error);
    }
  };
  const hostSpeak = text => {
    if (typeof host.speak === 'function') host.speak(text);
  };
  const hostStopSpeech = () => {
    try {
      if (typeof host.stopSpeech === 'function') host.stopSpeech();
      else window.speechSynthesis?.cancel();
    } catch {
      /* Stopping playback is best effort. */
    }
  };

  const loaded = readStore();
  let store = loaded.store;
  let storage = loaded.status;
  let screen = { name: 'hub' };
  let pending = null; // delete awaiting confirmation: {kind: 'record'|'draft'|'all', id?}
  let session = null; // the mounted activity, if any
  let historyFilter = '';
  let disposed = false;

  const view = document.createElement('div');
  view.className = 'wl';
  root.replaceChildren(view);
  const listeners = new AbortController();
  view.addEventListener('click', onClick, { signal: listeners.signal });
  view.addEventListener('change', onChange, { signal: listeners.signal });
  // Leaving the page releases the activity's microphone and speech like any other exit.
  window.addEventListener(
    'pagehide',
    () => {
      if (session) go({ name: 'hub' });
    },
    { signal: listeners.signal },
  );

  // Writes the whole store or nothing: memory only moves when the device accepted it.
  function commit(next) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      return false;
    }
    store = next;
    storage = 'ok';
    return true;
  }

  function findRecord(id) {
    return store.records.find(record => record.id === id);
  }

  /* ----- activity lifecycle ----- */

  function createContext(current) {
    const saved = readSaved(host.saved);
    const savedTexts = new Set(saved.map(item => item.text));
    const schedule = copySchedule(store.schedule);
    const usable = () => current.live && !disposed;
    let warned = '';
    const warnOnce = message => {
      if (warned === message) return;
      warned = message;
      hostNotify(message);
    };

    const records = store.records.map(copyRecord);
    // A task opened from the record it builds on: that record leads the list and is named in
    // preferredSourceId, the exact record the learner was reading and never just the newest.
    // sourceRecordId is the earlier name for the same value. The module's own draft still wins.
    const lead = current.sourceId
      ? records.findIndex(record => record.id === current.sourceId)
      : -1;
    if (lead > 0) records.unshift(...records.splice(lead, 1));

    return {
      saved,
      sessions: readSessions(host.sessions),
      records,
      preferredSourceId: current.sourceId,
      sourceRecordId: current.sourceId,
      // The module gets back exactly the fields it saved, without the hub's save time.
      draft: hasOwn(store.drafts, current.id)
        ? draftFields(JSON.parse(JSON.stringify(store.drafts[current.id])))
        : {},
      schedule,

      saveDraft(value) {
        if (!usable() || current.done) return false;
        // An updatedAt sent by the module is dropped first: only an edit moves the save time.
        const result = sanitizeDraft(isPlainObject(value) ? draftFields(value) : value);
        if (!result) {
          warnOnce('초안 형식을 읽을 수 없어 저장하지 못했어요.');
          return false;
        }
        if (result.tooLarge) {
          warnOnce('초안이 너무 길어 저장하지 못했어요. 내용을 줄이면 다시 저장돼요.');
          return false;
        }
        const drafts = { ...store.drafts };
        if (result.draft)
          drafts[current.id] = stampDraft(result.draft, readOwn(store.drafts, current.id));
        else delete drafts[current.id];
        if (!commit({ ...store, drafts })) {
          warnOnce('기기 저장 공간이 부족해 초안을 저장하지 못했어요.');
          return false;
        }
        if (result.clipped) warnOnce('초안이 길이 제한을 넘어 앞부분만 저장했어요.');
        else warned = '';
        return true;
      },

      finish(payload) {
        if (!usable() || current.closing || current.done) return false;
        const record = buildRecord(current.id, payload, store.records);
        if (!record) {
          hostNotify(
            '보관할 답변이 비어 있어 연습을 마치지 못했어요. 답변을 입력한 뒤 다시 마쳐 주세요.',
          );
          return false;
        }
        // From here the attempt is over: late saveDraft or finish calls are ignored.
        current.done = true;
        const drafts = { ...store.drafts };
        delete drafts[current.id];
        const kept = commit({
          ...store,
          drafts,
          records: [record, ...store.records].slice(0, LIMIT.records),
        });
        if (!kept) hostNotify('기기 저장 공간이 부족해 이번 기록을 보관하지 못했어요.');
        go(kept ? { name: 'review', id: record.id } : { name: 'review', unsaved: record });
        if (kept) hostRecordsChanged(record.practiceDay);
        return true;
      },

      setSchedule(phrase, entry) {
        if (!usable()) return false;
        const next = scheduleEntry(entry);
        if (!validPhrase(phrase) || !next) return false;
        const updated = copySchedule(store.schedule);
        defineOwn(updated, phrase, next);
        boundSchedule(updated, phrase, savedTexts);
        if (!commit({ ...store, schedule: updated })) {
          warnOnce('기기 저장 공간이 부족해 복습 일정을 저장하지 못했어요.');
          return false;
        }
        for (const key of Object.keys(schedule)) {
          if (!hasOwn(updated, key)) delete schedule[key];
        }
        defineOwn(schedule, phrase, { ...next });
        return true;
      },

      speak(text) {
        if (!usable() || current.closing) return;
        const line = cleanLine(text, LIMIT.speech);
        if (line) hostSpeak(line);
      },

      notify(message) {
        if (!usable()) return;
        const line = cleanLine(message, LIMIT.notice);
        if (line) hostNotify(line);
      },

      stopSpeech() {
        hostStopSpeech();
      },
    };
  }

  // sourceId: the saved record the learner came from, when the task builds on it.
  function openActivity(id, sourceId = '') {
    const activity = ACTIVITIES.get(id);
    if (!activity || disposed) return;
    closeActivity();
    const source = sourceId ? findRecord(sourceId) : undefined;
    screen = { name: 'activity', id };
    pending = null;
    view.dataset.wlView = 'activity';
    view.innerHTML = activityFrame(activity, source);
    // Always a new element: handlers a module left on an old root cannot fire again.
    const body = document.createElement('div');
    body.className = 'wl-body';
    body.dataset.wlRoot = '';
    body.dataset.wlActivity = id;
    view.append(body);
    const current = {
      id,
      root: body,
      cleanup: null,
      live: true,
      closing: false,
      done: false,
      sourceId: source ? source.id : '',
    };
    session = current;
    try {
      const mount = activity.group.mount;
      if (typeof mount !== 'function') throw new TypeError(`No mount function for "${id}"`);
      const cleanup = mount(body, id, createContext(current));
      if (typeof cleanup === 'function') {
        if (current.live) current.cleanup = cleanup;
        else cleanup(); // the module finished during its own mount
      }
    } catch (error) {
      console.error('[workplace] activity failed to open:', error);
      if (session === current) {
        session = null;
        current.live = false;
        clearHandlers(body);
        body.innerHTML = `<div class="wl-panel">
          <p class="wl-error" role="alert">이 연습을 여는 중 문제가 생겼어요. 목록으로 돌아가 다시 시도해 주세요.</p>
          <p class="wl-note">저장된 초안과 기록은 그대로 있어요.</p>
        </div>`;
      }
    }
    if (screen.name !== 'activity' || screen.id !== id) return;
    window.scrollTo(0, 0);
    focusOn('h1');
  }

  function closeActivity() {
    const current = session;
    if (!current) return;
    session = null;
    current.closing = true;
    // The module may still save its draft while it cleans up; nothing after that.
    try {
      current.cleanup?.();
    } catch (error) {
      console.error('[workplace] activity cleanup failed:', error);
    }
    current.live = false;
    clearHandlers(current.root);
    current.root.remove();
    hostStopSpeech();
  }

  /* ----- navigation ----- */

  function focusOn(selector, scroll = false) {
    view.querySelector(selector)?.focus({ preventScroll: !scroll });
  }

  function paint() {
    if (disposed) return;
    if (screen.name === 'review' && !screen.unsaved && !findRecord(screen.id))
      screen = { name: 'hub' };
    view.dataset.wlView = screen.name;
    view.innerHTML =
      screen.name === 'review'
        ? reviewView()
        : screen.name === 'history'
          ? historyView()
          : hubView();
  }

  function repaint(selector) {
    paint();
    focusOn(selector);
  }

  function go(next, focusSelector) {
    if (disposed) return;
    closeActivity();
    let target = next;
    if (target.name === 'review' && !target.unsaved && !findRecord(target.id)) {
      hostNotify('이 기록은 더 이상 보관되어 있지 않아요.');
      target = { name: store.records.length ? 'history' : 'hub' };
    }
    screen = target;
    pending = null;
    paint();
    window.scrollTo(0, 0);
    if (focusSelector && view.querySelector(focusSelector)) focusOn(focusSelector, true);
    else focusOn('h1');
  }

  function jumpTo(groupId) {
    if (!GROUPS.some(group => group.id === groupId)) return;
    const heading = view.querySelector(`#wl-group-${groupId}`);
    if (!heading) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    heading.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    heading.focus({ preventScroll: true });
  }

  /* ----- deletion ----- */

  function deleteSelector(request) {
    if (request?.kind === 'draft') return `[data-wl-delete-draft="${request.id}"]`;
    if (request?.kind === 'record') return `[data-wl-delete-record="${request.id}"]`;
    return '[data-wl-delete-all]';
  }

  function requestDelete(request) {
    pending = request;
    repaint('[data-wl-confirm]');
  }

  function cancelDelete() {
    const request = pending;
    pending = null;
    repaint(deleteSelector(request));
  }

  function confirmDelete() {
    const request = pending;
    pending = null;
    if (!request) return;
    let next;
    if (request.kind === 'draft') {
      const drafts = { ...store.drafts };
      delete drafts[request.id];
      next = { ...store, drafts };
    } else {
      next = {
        ...store,
        records:
          request.kind === 'all' ? [] : store.records.filter(record => record.id !== request.id),
      };
    }
    if (!commit(next)) {
      hostNotify('변경 내용을 기기에 저장하지 못해 삭제하지 않았어요.');
      repaint(deleteSelector(request));
      return;
    }
    if (request.kind === 'draft') {
      hostNotify('초안을 삭제했어요.');
      repaint(`[data-wl-open="${request.id}"]`);
      return;
    }
    hostNotify(request.kind === 'all' ? '기록을 모두 삭제했어요.' : '기록을 삭제했어요.');
    if (screen.name === 'review') go({ name: store.records.length ? 'history' : 'hub' });
    else repaint('h1');
    hostRecordsChanged();
  }

  // A record the device refused stays on screen until it is saved or the learner leaves.
  function saveUnsaved() {
    const record = screen.unsaved;
    if (!record) return;
    const drafts = { ...store.drafts };
    delete drafts[record.activityId];
    const records = [record, ...store.records.filter(item => item.id !== record.id)].slice(
      0,
      LIMIT.records,
    );
    if (!commit({ ...store, drafts, records })) {
      hostNotify('아직 저장 공간이 부족해 기록을 보관하지 못했어요.');
      return;
    }
    screen = { name: 'review', id: record.id };
    hostNotify('기록을 보관했어요.');
    repaint('h1');
    hostRecordsChanged(record.practiceDay);
  }

  // The suggested next task on a saved review. A record still waiting to be saved leads
  // nowhere, because leaving that screen would lose it.
  function openNext(targetId) {
    if (screen.name !== 'review' || screen.unsaved) return;
    if (!ACTIVITIES.has(targetId)) {
      go({ name: 'hub' });
      return;
    }
    const record = findRecord(screen.id);
    // Revising straight after reading an email starts from that email.
    const builds = targetId === 'revision' && record?.activityId === 'email';
    openActivity(targetId, builds ? record.id : '');
  }

  /* ----- events ----- */

  function onClick(event) {
    const control = event.target instanceof Element ? event.target.closest(HUB_CONTROLS) : null;
    // Clicks inside the activity body belong to the module; a detached target is a stale view.
    if (!control || !view.contains(control) || control.closest('[data-wl-root]')) return;
    const data = control.dataset;
    if (data.wlOpen !== undefined) openActivity(data.wlOpen);
    else if (data.wlGuide !== undefined)
      openActivity(data.wlGuide); // unknown IDs stop in openActivity
    else if (data.wlRetry !== undefined) openActivity(data.wlRetry);
    else if (data.wlNext !== undefined) openNext(data.wlNext);
    else if (data.wlBack !== undefined)
      go({ name: 'hub' }, screen.name === 'activity' ? `[data-wl-open="${screen.id}"]` : '');
    else if (data.wlReview !== undefined) go({ name: 'review', id: data.wlReview });
    else if (data.wlHistory !== undefined) {
      historyFilter = ACTIVITIES.has(data.wlHistory) ? data.wlHistory : '';
      go({ name: 'history' });
    } else if (data.wlJump !== undefined) jumpTo(data.wlJump);
    else if (data.wlDeleteRecord !== undefined) {
      if (findRecord(data.wlDeleteRecord))
        requestDelete({ kind: 'record', id: data.wlDeleteRecord });
    } else if (data.wlDeleteDraft !== undefined) {
      if (hasOwn(store.drafts, data.wlDeleteDraft))
        requestDelete({ kind: 'draft', id: data.wlDeleteDraft });
    } else if (data.wlDeleteAll !== undefined) {
      if (store.records.length) requestDelete({ kind: 'all' });
    } else if (data.wlConfirm !== undefined) confirmDelete();
    else if (data.wlCancel !== undefined) cancelDelete();
    else if (data.wlSave !== undefined) saveUnsaved();
  }

  function onChange(event) {
    const select = event.target;
    if (!(select instanceof HTMLSelectElement) || !select.matches('[data-wl-filter]')) return;
    if (select.closest('[data-wl-root]')) return;
    historyFilter = ACTIVITIES.has(select.value) ? select.value : '';
    pending = null;
    repaint('[data-wl-filter]');
  }

  /* ----- views ----- */

  function backButton() {
    return `<div class="wl-top"><button type="button" class="wl-back" data-wl-back>${icon('arrow-left', 16)}목록으로</button></div>`;
  }

  function confirmGroup(question, action, label) {
    return `<span class="wl-confirm" role="group" aria-label="${esc(label)}">
      <span>${esc(question)}</span>
      <button type="button" class="wl-mini wl-mini--danger" data-wl-confirm>${esc(action)}</button>
      <button type="button" class="wl-mini" data-wl-cancel>취소</button>
    </span>`;
  }

  function storageNotice() {
    const text =
      storage === 'unavailable'
        ? '이 기기의 저장소를 쓸 수 없어 초안과 기록이 보관되지 않아요. 연습은 그대로 할 수 있어요.'
        : storage === 'unreadable'
          ? '저장되어 있던 업무 영어 데이터를 읽을 수 없어 빈 상태로 열었어요. 새로 저장하면 이전 데이터를 대체합니다.'
          : storage === 'repaired'
            ? '저장된 데이터 중 읽을 수 없는 항목은 제외하고 열었어요.'
            : '';
    return text
      ? `<p class="wl-note wl-notice" role="status" data-wl-storage="${storage}">${text}</p>`
      : '';
  }

  function draftBar(activity) {
    const confirming = pending?.kind === 'draft' && pending.id === activity.id;
    return `<div class="wl-draft">${
      confirming
        ? confirmGroup('저장된 초안을 삭제할까요?', '삭제', `${activity.title} 초안 삭제 확인`)
        : `<span class="wl-draft-label">${icon('keyboard', 14)}작성 중인 초안이 저장되어 있어요</span>
        <button type="button" class="wl-mini" data-wl-delete-draft="${esc(activity.id)}"
          aria-label="${esc(activity.title)} 초안 삭제">초안 삭제</button>`
    }</div>`;
  }

  function entryView(activity, stats) {
    const id = esc(activity.id);
    const hasDraft = hasOwn(store.drafts, activity.id);
    const stat = stats.get(activity.id);
    const state = [
      hasDraft ? '<span class="wl-chip">이어서 하기</span>' : '',
      stat
        ? `<span>완료 ${stat.count}회 · 최근 ${esc(formatWith(dayFormat, stat.latest))}</span>`
        : '',
    ].join('');
    return `<li class="wl-item">
      <button type="button" class="wl-entry" data-wl-open="${id}"${hasDraft ? ' data-wl-draft="true"' : ''}
        aria-label="${esc(activity.title)} ${hasDraft ? '이어서 하기' : '시작'}" aria-describedby="wl-skill-${id}">
        <span class="wl-entry-icon">${icon(activity.icon, 20)}</span>
        <span class="wl-entry-text">
          <span class="wl-entry-name">
            <span class="wl-entry-title">${esc(activity.title)}</span>
            <span class="wl-entry-english" lang="en">${esc(activity.english)}</span>
          </span>
          <span class="wl-entry-skill" id="wl-skill-${id}">${esc(activity.skill)}</span>
          ${state ? `<span class="wl-entry-state">${state}</span>` : ''}
        </span>
        <span class="wl-entry-go">${icon('arrow-right', 17)}</span>
      </button>
      ${hasDraft ? draftBar(activity) : ''}
    </li>`;
  }

  function groupView(group, stats) {
    return `<section class="wl-group" data-wl-group="${esc(group.id)}" aria-labelledby="wl-group-${esc(group.id)}">
      <p class="wl-group-tab" lang="en" aria-hidden="true">${esc(group.english)}</p>
      <div class="wl-group-sheet">
        <header class="wl-group-head">
          <h2 id="wl-group-${esc(group.id)}" tabindex="-1">${esc(group.title)}</h2>
          <p>${esc(group.lede)}</p>
        </header>
        <ul class="wl-list">${group.activities.map(activity => entryView(activity, stats)).join('')}</ul>
      </div>
    </section>`;
  }

  function recordMeta(record) {
    const activity = ACTIVITIES.get(record.activityId);
    const when = `<time datetime="${esc(record.date)}">${esc(formatWith(dateTimeFormat, record.date))}</time>`;
    return record.title === activity.title ? when : `${esc(activity.title)} · ${when}`;
  }

  function recordDeleteTool(record, label) {
    if (pending?.kind === 'record' && pending.id === record.id) {
      return confirmGroup('이 기록을 삭제할까요?', '삭제', `${record.title} 기록 삭제 확인`);
    }
    return `<button type="button" class="wl-mini wl-mini--danger" data-wl-delete-record="${esc(record.id)}"
      aria-label="${esc(record.title)} 기록 삭제">${label}</button>`;
  }

  function recordRow(record, full) {
    const preview = full ? clip(record.rows[0].text.replace(/\s+/g, ' '), LIMIT.preview) : '';
    return `<li class="wl-record">
      <button type="button" class="wl-record-open" data-wl-review="${esc(record.id)}">
        <span class="wl-record-text">
          <span class="wl-record-title">${esc(record.title)}</span>
          <span class="wl-record-meta">${recordMeta(record)}</span>
          ${preview ? `<span class="wl-record-preview">${esc(preview)}</span>` : ''}
        </span>
        ${icon('chevron-right', 18)}
      </button>
      ${full ? `<div class="wl-record-tools">${recordDeleteTool(record, '삭제')}</div>` : ''}
    </li>`;
  }

  // One suggested task above the list, worded from what is actually stored for that activity.
  // It is not a catalogue entry: data-wl-guide, never data-wl-open.
  function guideView(stats) {
    const id = guideId(store);
    if (!id) return '';
    const activity = ACTIVITIES.get(id);
    const stat = stats.get(id);
    const resume = hasOwn(store.drafts, id);
    const label = resume ? '이어서 하기' : '시작하기';
    const reason = resume
      ? '작성 중이던 초안이 저장되어 있어요.'
      : stat
        ? `최근 연습 ${formatWith(dayFormat, stat.latest)} · 완료 ${stat.count}회`
        : store.records.length
          ? '아직 해 보지 않은 연습이에요.'
          : '첫 연습으로 시작해 보세요.';
    return `<section class="wl-panel wl-guide" aria-label="추천 연습">
        <div class="wl-row">
          <p><strong>추천 · ${esc(activity.title)}</strong> <span class="wl-note" id="wl-guide-reason">${esc(reason)}</span></p>
          <button type="button" class="wl-primary" data-wl-guide="${esc(id)}"
            aria-label="${esc(activity.title)} ${label}" aria-describedby="wl-guide-reason">${label}${icon('arrow-right', 16)}</button>
        </div>
      </section>`;
  }

  function hubView() {
    const stats = activityStats(store.records);
    const recent = store.records.slice(0, LIMIT.recent);
    return `
      <header class="cd-heading">
        <h1 tabindex="-1">업무 영어 연습</h1>
        <p>회의, 글쓰기, 기억 연습 열 가지를 눌러서 바로 시작합니다. 자동 채점 없이 내 답변과 점검 내용만 이 기기에 남깁니다.</p>
      </header>
      ${storageNotice()}
      ${guideView(stats)}
      <nav class="wl-jump" aria-label="연습 묶음으로 이동">
        ${GROUPS.map(
          group => `<button type="button" class="wl-jump-link" data-wl-jump="${esc(group.id)}">${esc(group.title)}
          <span aria-hidden="true">${group.activities.length}</span></button>`,
        ).join('')}
      </nav>
      <div class="wl-groups">${GROUPS.map(group => groupView(group, stats)).join('')}</div>
      <section class="wl-recent" aria-labelledby="wl-recent-title">
        <div class="wl-recent-head">
          <h2 id="wl-recent-title">최근 완료한 연습</h2>
          ${
            recent.length
              ? `<button type="button" class="wl-link" data-wl-history>업무 기록 전체 보기
            <span class="wl-link-count">${store.records.length}</span>${icon('arrow-right', 16)}</button>`
              : ''
          }
        </div>
        ${
          recent.length
            ? `<ul class="wl-records wl-records--recent">${recent.map(record => recordRow(record, false)).join('')}</ul>`
            : '<p class="wl-note">아직 완료한 연습이 없어요. 연습을 마치면 답변과 점검 내용이 여기에 쌓입니다.</p>'
        }
      </section>`;
  }

  // The record a task was opened from is handed over as preferredSourceId and selected by the
  // task itself, so there is nothing to ask of the learner. Only a draft already in progress,
  // which opens first and is never replaced, needs a pointer back to the record they came from.
  function sourceGuide(activity, source) {
    if (!source || !hasOwn(store.drafts, activity.id)) return '';
    const name = `「${source.title}」 · ${formatWith(dateTimeFormat, source.date)}`;
    const text = `작성 중이던 초안을 먼저 열었어요. 방금 본 기록으로 바꾸려면 아래에서 고칠 글을 이 기록으로 골라 주세요: ${name}`;
    return `<p class="wl-note wl-notice" data-wl-source="${esc(source.id)}">${esc(text)}</p>`;
  }

  function activityFrame(activity, source) {
    return `${backButton()}
      <header class="wl-activity-head">
        <p class="wl-kicker">${esc(activity.group.title)}</p>
        <div class="wl-activity-title">
          <h1 tabindex="-1">${esc(activity.title)}</h1>
          <p class="wl-activity-english" lang="en">${esc(activity.english)}</p>
        </div>
        <p class="wl-activity-skill">${esc(activity.skill)}</p>
      </header>
      ${sourceGuide(activity, source)}`;
  }

  function linkedRecord(label, records, missing) {
    const links = records
      .map(
        item => `<button type="button" class="wl-inline-link" data-wl-review="${esc(item.id)}">
      ${esc(item.title)} · ${esc(formatWith(dateTimeFormat, item.date))}</button>`,
      )
      .join('');
    return `<p class="wl-origin"><span class="wl-origin-label">${label}</span>${links || `<span>${missing}</span>`}</p>`;
  }

  function reviewView() {
    const unsaved = screen.unsaved;
    const record = unsaved || findRecord(screen.id);
    const activity = ACTIVITIES.get(record.activityId);
    const source = record.sourceId ? findRecord(record.sourceId) : null;
    const revisions = unsaved ? [] : store.records.filter(item => item.sourceId === record.id);
    // The suggestion waits until the record is on the device; until then retrying stays the main action.
    const next = unsaved ? '' : nextStep(activity.id);
    return `${backButton()}
      <article class="wl-review" data-wl-record="${esc(record.id)}" aria-labelledby="wl-review-title">
        <header class="wl-review-head">
          <p class="wl-kicker">${esc(activity.group.title)} · ${esc(activity.title)}</p>
          <h1 id="wl-review-title" tabindex="-1">${esc(record.title)}</h1>
          <p class="wl-review-date"><time datetime="${esc(record.date)}">${esc(formatWith(dateTimeFormat, record.date))}</time> 완료</p>
          ${next ? `<p class="wl-note wl-review-cue">연습한 것 · ${esc(activity.skill)}</p>` : ''}
        </header>
        ${
          unsaved
            ? `<div class="wl-unsaved">
          <p class="wl-error" role="alert">기기 저장 공간이 부족해 이 기록을 보관하지 못했어요. 지금은 이 화면에서만 볼 수 있고, 화면을 벗어나면 사라져요.</p>
          <div class="wl-row"><button type="button" class="wl-secondary" data-wl-save>다시 저장하기</button></div>
        </div>`
            : ''
        }
        ${next}
        ${record.sourceId ? linkedRecord('원본 기록', source ? [source] : [], '삭제되어 더 이상 볼 수 없어요.') : ''}
        ${revisions.length ? linkedRecord('이 기록을 바탕으로 한 기록', revisions, '') : ''}
        <dl class="wl-rows">${reviewRows(record)
          .map(
            row => `<div class="wl-rows-item">
          <dt>${esc(row.label)}</dt><dd>${esc(row.text)}</dd></div>`,
          )
          .join('')}</dl>
        <div class="wl-review-notes">
          ${record.clipped ? '<p class="wl-note">보관 한도를 넘는 긴 내용은 뒷부분을 줄여서 보관했어요.</p>' : ''}
          <p class="wl-note">자동 채점은 하지 않아요. 연습하며 남긴 답변과 점검 내용을 그대로 보여 줍니다.</p>
        </div>
        <div class="wl-review-actions">
          <button type="button" class="${next ? 'wl-secondary' : 'wl-primary'}" data-wl-retry="${esc(activity.id)}">${icon('repeat', 16)}이 연습 다시 하기</button>
          <button type="button" class="wl-secondary" data-wl-history="${esc(activity.id)}">${icon('history', 16)}지난 기록 보기</button>
          <button type="button" class="wl-secondary" data-wl-back>${icon('arrow-left', 16)}목록으로</button>
          ${unsaved ? '' : `<span class="wl-review-delete">${recordDeleteTool(record, '이 기록 삭제')}</span>`}
        </div>
      </article>`;
  }

  function historyView() {
    const stats = activityStats(store.records);
    if (!stats.has(historyFilter)) historyFilter = '';
    const shown = historyFilter
      ? store.records.filter(record => record.activityId === historyFilter)
      : store.records;
    const total = store.records.length;
    const options = [...ACTIVITIES.values()]
      .filter(activity => stats.has(activity.id))
      .map(
        activity => `<option value="${esc(activity.id)}"${activity.id === historyFilter ? ' selected' : ''}>
        ${esc(activity.title)} (${stats.get(activity.id).count})</option>`,
      )
      .join('');
    return `${backButton()}
      <header class="cd-heading">
        <h1 tabindex="-1">업무 영어 연습 기록</h1>
        <p>이 기기에만 보관하며 최근 ${LIMIT.records}개까지 남깁니다. 기록은 고치지 않고, 다시 한 연습은 새 기록으로 쌓입니다.</p>
      </header>
      ${
        total
          ? `<div class="wl-history-tools">
        <label class="wl-field wl-history-filter">연습별로 보기
          <select data-wl-filter><option value="">전체 (${total})</option>${options}</select>
        </label>
        ${
          pending?.kind === 'all'
            ? confirmGroup(
                `기록 ${total}개를 모두 삭제할까요? 되돌릴 수 없어요.`,
                '모두 삭제',
                '기록 모두 삭제 확인',
              )
            : '<button type="button" class="wl-mini wl-mini--danger" data-wl-delete-all>기록 모두 삭제</button>'
        }
      </div>
      <ul class="wl-records wl-records--full">${shown.map(record => recordRow(record, true)).join('')}</ul>`
          : '<p class="wl-note">보관된 기록이 없어요. 목록에서 연습을 마치면 여기에 남습니다.</p>'
      }`;
  }

  const initial = host.initialActivityId;
  if (host.initialRecordId) go({ name: 'review', id: host.initialRecordId });
  else if (typeof initial === 'string' && ACTIVITIES.has(initial)) openActivity(initial);
  else paint();

  return function unmountWorkplace() {
    if (disposed) return;
    closeActivity();
    disposed = true;
    listeners.abort();
    hostStopSpeech();
    view.remove();
  };
}
