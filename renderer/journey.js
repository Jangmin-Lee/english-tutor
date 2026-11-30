// Cadence — learning journey.
// Decides the one workplace activity to offer and renders the two places it
// appears: the lead of the home page and the band that closes a workplace review.
// Pure functions: no storage, no DOM. Nothing read from a draft or a record is
// ever echoed — only the ten catalogue ids and the fixed copy below leave here.
import { icon } from './icons.js';

/* ---------- route ---------- */

// One loop through the ten activities of workplace.js (same ids and titles).
// Each stop is followed by the one below it and the last returns to the first,
// so every activity leads somewhere else and every activity can be reached.
// `onward` is the reason for moving from a stop to the one after it.
const ROUTE = [
  {
    id: 'handover',
    title: '인수인계 브리핑',
    english: 'Handover brief',
    onward: '넘기는 말을 해 봤다면, 이번엔 모호한 요청의 범위·기한·담당을 질문으로 좁혀 봅니다.',
  },
  {
    id: 'clarify',
    title: '되물어 확인하기',
    english: 'Clarifying questions',
    onward: '질문으로 요청을 좁혀 봤다면, 무리한 요청에는 근거와 대안을 붙여 조율해 봅니다.',
  },
  {
    id: 'pushback',
    title: '정중하게 이견 내기',
    english: 'Polite pushback',
    onward: '이견을 조율해 봤다면, 결정 사항과 담당자·기한을 짧은 기록으로 남겨 봅니다.',
  },
  {
    id: 'minutes',
    title: '회의 결과 정리하기',
    english: 'Meeting minutes',
    onward: '회의 결과를 정리했다면, 회의 뒤에 보낼 업무 이메일을 초안부터 끝까지 써 봅니다.',
  },
  {
    id: 'email',
    title: '업무 이메일 초안 쓰기',
    english: 'First-draft email',
    onward: '초안을 끝까지 썼다면, 써 둔 글을 점검 기준에 따라 직접 고치고 원본과 견줘 봅니다.',
  },
  {
    id: 'revision',
    title: '내 글 고쳐 쓰기',
    english: 'Self-revision',
    onward: '글을 직접 고쳐 봤다면, 말로 한 답변도 더 짧고 분명하게 다시 말해 봅니다.',
  },
  {
    id: 'retake',
    title: '같은 답변 다시 말하기',
    english: 'Second take',
    onward: '답변을 다시 말해 봤다면, 익힌 표현을 간격을 두고 다시 떠올려 봅니다.',
  },
  {
    id: 'spaced',
    title: '표현 간격 복습',
    english: 'Spaced recall',
    onward: '표현을 다시 떠올려 봤다면, 처음 보는 업무 장면에 맞게 바꿔 써 봅니다.',
  },
  {
    id: 'transfer',
    title: '새 상황에 옮겨 쓰기',
    english: 'Transfer',
    onward: '표현을 옮겨 써 봤다면, 틀리면 곤란한 금액·날짜·시각을 정확히 전해 봅니다.',
  },
  {
    id: 'precision',
    title: '숫자·날짜·시간 정확히 전달하기',
    english: 'Numbers, dates & times',
    onward: '숫자와 날짜를 정확히 전해 봤다면, 맡은 일의 현황과 남은 일을 브리핑으로 넘겨 봅니다.',
  },
];

// A Map, so an untrusted id can never reach a prototype member.
const STOPS = new Map(ROUTE.map((stop, index) => [stop.id, { ...stop, index }]));
const following = stop => ROUTE[(stop.index + 1) % ROUTE.length];
const START = ROUTE[0].id;

// The same three verbs the hub uses: 시작, 이어서 하기, and 다음 for what follows a result.
const START_ACTION = '연습 시작';
const START_REASON =
  '회의 전에 가장 먼저 해 둘 연습이에요. 맡은 일의 현황과 남은 일, 주의할 점을 영어로 넘겨 봅니다.';
const RESUME_ACTION = '이어서 하기';
const RESUME_REASON = '작성 중인 초안이 이 기기에 저장되어 있어요. 이어서 끝까지 마쳐 보세요.';
const NEXT_ACTION = '다음 연습 시작';

const offer = (id, action, reason) => ({ id, title: STOPS.get(id).title, action, reason });

/* ---------- safe values ---------- */

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ESCAPES[char]);

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const line = value => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '');

// Save times only: keys such as "date" or "time" can be a learner's answer.
const DRAFT_TIMES = [
  'updatedAt',
  'savedAt',
  'modifiedAt',
  'editedAt',
  'timestamp',
  'ts',
  'startedAt',
  'createdAt',
];
const RECORD_TIMES = ['date', 'completedAt', 'finishedAt', 'timestamp'];

function toTime(value) {
  if (typeof value === 'number') return value;
  if (typeof value !== 'string' || value.length > 40) return NaN;
  if (/^\d{4}-\d{2}-\d{2}(?:[T ]|$)/.test(value)) return Date.parse(value);
  return /^\d{10,16}$/.test(value) ? Number(value) : NaN;
}

// Newest usable time on the object, or 0. A time later than `clock` is not a real one.
function timeOf(holder, keys, clock) {
  let newest = 0;
  for (const key of keys) {
    const time = own(holder, key) ? toTime(holder[key]) : NaN;
    if (time > newest && time <= clock) newest = time;
  }
  return newest;
}

function toClock(now) {
  if (typeof now === 'number' && Number.isFinite(now)) return now;
  if (now instanceof Date && Number.isFinite(now.getTime())) return now.getTime();
  return Date.now();
}

/* ---------- choosing ---------- */

// Stored drafts are a map of activity id to draft; a list of {activityId, …} is read too.
function draftEntries(drafts) {
  if (Array.isArray(drafts))
    return drafts.filter(isObject).map(item => [item.activityId ?? item.id, item]);
  return isObject(drafts) ? Object.keys(drafts).map(id => [id, drafts[id]]) : [];
}

// The hub's own rule for "이어서 하기": a draft object with anything in it.
// Dated drafts beat undated ones; ties fall back to route order.
function newestDraft(drafts, clock) {
  let pick = null;
  try {
    for (const [id, draft] of draftEntries(drafts)) {
      const stop = STOPS.get(id);
      if (!stop || !isObject(draft) || !Object.keys(draft).length) continue;
      const time = timeOf(draft, DRAFT_TIMES, clock);
      if (!pick || time > pick.time || (time === pick.time && stop.index < pick.index)) {
        pick = { id: stop.id, time, index: stop.index };
      }
    }
  } catch {
    /* Unreadable drafts are skipped; whatever was found so far stands. */
  }
  return pick ? pick.id : '';
}

// Dated records beat undated ones; among undated, the stored order (newest first) stands.
function latestRecord(records, clock) {
  let pick = null;
  try {
    for (const record of Array.isArray(records) ? records : []) {
      const stop = isObject(record) ? STOPS.get(record.activityId) : undefined;
      if (!stop) continue;
      const time = timeOf(record, RECORD_TIMES, clock);
      if (!pick || time > pick.time) pick = { id: stop.id, time };
    }
  } catch {
    /* As above. */
  }
  return pick ? pick.id : '';
}

/**
 * The one workplace activity to offer on the home page.
 * A saved draft comes first, then the step after the latest finished record,
 * then the first meeting-prep activity.
 * @param {{drafts?: object, records?: object[], now?: number}} [input]
 * @returns {{id: string, title: string, action: string, reason: string}}
 */
export function chooseJourney(input) {
  const { drafts = {}, records = [], now = Date.now() } = input ?? {};
  const clock = toClock(now);
  const draftId = newestDraft(drafts, clock);
  if (draftId) return offer(draftId, RESUME_ACTION, RESUME_REASON);
  const doneId = latestRecord(records, clock);
  if (doneId) return nextJourney(doneId);
  return offer(START, START_ACTION, START_REASON);
}

/**
 * The activity that follows a finished one: always a different, valid activity.
 * An unknown id gets the starting activity.
 * @param {string} activityId
 * @returns {{id: string, title: string, action: string, reason: string}}
 */
export function nextJourney(activityId) {
  const done = STOPS.get(activityId);
  if (!done) return offer(START, START_ACTION, START_REASON);
  return offer(following(done).id, NEXT_ACTION, done.onward);
}

/* ---------- home lead ---------- */

function readSuggestion(value) {
  if (!isObject(value) || !STOPS.has(value.id)) return offer(START, START_ACTION, START_REASON);
  return {
    id: value.id,
    title: line(value.title) || STOPS.get(value.id).title,
    action: line(value.action) || START_ACTION,
    reason: line(value.reason),
  };
}

// The handover lead has its own bundled photograph, a presenter briefing colleagues, so it never
// repeats the featured scenario's card beside it. Like every image here, it ships with the app.
const STOP_PHOTOS = new Map([['handover', './assets/pitch.jpg']]);

// For the other stops the featured scenario lends its photograph when it shows a workplace;
// nothing else of it is repeated here, because its card already sits further down the page.
const WORK_SCENES = new Set(['회의', '비즈니스', '면접']);
const LOCAL_PHOTO = /^(?:\.{1,2}\/)*[\w-]+(?:[./][\w-]+)*\.(?:jpe?g|png|webp|avif)$/i;

function workPhoto(featured) {
  if (!isObject(featured) || !WORK_SCENES.has(featured.category)) return '';
  const src = typeof featured.image === 'string' ? featured.image.trim() : '';
  return src.length <= 200 && LOCAL_PHOTO.test(src) ? src : '';
}

const MODES = [
  { attrs: 'data-nav="meeting" data-mode="speaking"', icon: 'mic', label: '회의 말하기' },
  { attrs: 'data-nav="meeting" data-mode="writing"', icon: 'keyboard', label: '회의 글쓰기' },
  { attrs: 'data-start="free-chat"', icon: 'messages-square', label: '자유대화' },
  { attrs: 'data-nav="learning"', icon: 'target', label: '맞춤 학습' },
];

/**
 * The lead of the home page: one activity to do now, the way to the full list,
 * and the four other ways to practise.
 * @param {{suggestion?: object, dateLabel?: string, featured?: object, secondary?: boolean}} [input]
 * @returns {string} HTML
 */
export function homeJourney(input) {
  const { suggestion, dateLabel, featured, secondary = false } = input ?? {};
  const offered = readSuggestion(suggestion);
  const stop = STOPS.get(offered.id);
  const date = line(dateLabel);
  const photo = STOP_PHOTOS.get(offered.id) ?? workPhoto(featured);

  return `
<header class="jr-home">
  ${date ? `<p class="cd-date jr-date">${icon('calendar-days', 15)}<span>${esc(date)}</span></p>` : ''}
  ${
    secondary
      ? `<div class="jr-work-option">
    <h2 id="jr-home-title">업무 영어 · ${esc(offered.title)}</h2>
    <div class="jr-work-links">
      <button type="button" class="cd-link" data-nav="workplace" data-journey-id="${esc(offered.id)}" aria-describedby="jr-home-title">${esc(offered.action)} ${icon('arrow-right', 15)}</button>
      <button type="button" class="cd-link" data-nav="workplace">업무 영어 연습 전체 보기</button>
    </div>
  </div>`
      : `<div class="jr-lead">
    <div class="jr-lead-media" aria-hidden="true"><img src="${esc(photo || './assets/studio.jpg')}" alt="" decoding="async"></div>
    <div class="jr-lead-copy">
      <h1 class="jr-lead-title" id="jr-home-title"><span class="sr-only">지금 할 연습: </span>${esc(offered.title)}</h1>
      <p class="jr-english" lang="en">${esc(stop.english)}</p>
    </div>
    <div class="jr-lead-actions">
      <button type="button" class="jr-cta" data-nav="workplace" data-journey-id="${esc(offered.id)}"
        aria-describedby="jr-home-title">${esc(offered.action)}</button>
      <button type="button" class="jr-quiet" data-nav="workplace">업무 영어 연습 전체 보기</button>
    </div>
    ${offered.reason ? `<p class="jr-lead-reason">${esc(offered.reason)}</p>` : ''}
    <p class="jr-lead-after"><span>그다음</span><strong>${esc(following(stop).title)}</strong></p>
  </div>`
  }
  <div class="jr-modes" role="group" aria-labelledby="jr-modes-label">
    <p class="jr-modes-label" id="jr-modes-label">다른 방식으로 연습</p>
    ${MODES.map(mode => `<button type="button" class="jr-mode" ${mode.attrs}>${icon(mode.icon, 17)}${mode.label}</button>`).join('\n    ')}
  </div>
</header>`;
}

/* ---------- review ---------- */

/**
 * The band that closes a workplace review: where this activity leads, and one
 * button to go there. It states no result — only the order of the practice.
 * @param {string} activityId activity of the record being reviewed
 * @returns {string} HTML
 */
export function reviewJourney(activityId) {
  const done = STOPS.get(activityId);
  const next = nextJourney(activityId);
  const stop = STOPS.get(next.id);

  return `
<section class="jr-next" aria-labelledby="jr-next-title">
  <div class="jr-next-panel">
    ${done ? `<p class="jr-next-from">${icon('check', 16)}<span>이 연습</span> ${esc(done.title)}</p>` : ''}
    <div class="jr-next-to">
      <div class="jr-next-text">
        <h2 class="jr-next-title" id="jr-next-title"><span class="sr-only">${done ? '다음 연습' : '추천 연습'}: </span>${esc(next.title)}</h2>
        <p class="jr-english" lang="en">${esc(stop.english)}</p>
        <p class="jr-next-reason">${esc(next.reason)}</p>
      </div>
      <button type="button" class="jr-cta" data-wl-next="${esc(next.id)}"
        aria-describedby="jr-next-title">${esc(next.action)}</button>
    </div>
  </div>
</section>`;
}
