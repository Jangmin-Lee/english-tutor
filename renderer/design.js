import { icon } from './icons.js';
import { homeJourney } from './journey.js';
import { streakCard } from './streak-view.js';

/* ---------- helpers ---------- */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ESC[ch]);

const num = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const list = value => (Array.isArray(value) ? value : []);

const NAV = [
  { key: 'home', label: '홈', icon: 'house' },
  {
    key: 'explore',
    label: '대화 연습',
    icon: 'messages-square',
    pages: [
      { key: 'explore', label: '시나리오' },
      { key: 'free', label: '자유대화' },
    ],
  },
  {
    key: 'workplace',
    label: '업무 영어',
    icon: 'briefcase',
    pages: [
      { key: 'workplace', label: '업무 과제' },
      { key: 'meeting', label: '회의 연습' },
      { key: 'rephrase', label: '바꿔 말하기' },
    ],
  },
  {
    key: 'interview',
    label: '면접 준비',
    icon: 'users',
    pages: [
      { key: 'interview', label: '모의면접' },
      { key: 'experience', label: '내 경험 쓰기' },
    ],
  },
  {
    key: 'learning',
    label: '내 학습',
    icon: 'book-open',
    pages: [
      { key: 'learning', label: '맞춤 학습' },
      { key: 'notebook', label: '표현 노트' },
      { key: 'phrase-library', label: '업무 표현 사전' },
      { key: 'history', label: '연습 기록' },
    ],
  },
];

const FILTERS = [
  { key: '전체', label: '전체' },
  { key: '회의', label: '회의' },
  { key: '면접', label: '면접' },
  { key: '일상', label: '일상' },
  { key: '비즈니스', label: '비즈니스' },
  { key: '저장됨', label: '저장한 시나리오', icon: 'bookmark' },
];

const brandMark = size => `
  <svg class="cd-mark" width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <rect width="32" height="32" rx="8" fill="var(--cd-ink)"/>
    <g stroke="var(--cd-on-panel)" stroke-width="2.6" stroke-linecap="round">
      <path d="M8 13.5v5"/><path d="M12 9.5v13"/><path d="M16 12.5v7"/><path d="M20 6.5v19"/><path d="M24 14.5v3"/>
    </g>
  </svg>`;

const brand = (size = 30) => `
  <span class="cd-brand">
    ${brandMark(size)}
    <span class="cd-wordmark">Cadence</span>
  </span>`;

const weekGoalText = (count, goal) =>
  count >= goal ? '이번 주 목표를 채웠어요' : `목표까지 ${goal - count}일 남았어요`;

const weekDots = weekDays => `
  <ol class="cd-days">
    ${list(weekDays)
      .slice(0, 7)
      .map(day => {
        const active = Boolean(day && day.active);
        const today = Boolean(day && day.today);
        const state = `${today ? '오늘, ' : ''}${active ? '연습함' : '연습 전'}`;
        return `
        <li class="cd-day${active ? ' is-active' : ''}${today ? ' is-today' : ''}">
          <span class="cd-day-label" aria-hidden="true">${esc(day && day.label)}</span>
          <span class="cd-day-dot" aria-hidden="true">${active ? icon('check', 12) : ''}</span>
          <span class="sr-only">${esc(day && day.label)}요일 ${state}</span>
        </li>`;
      })
      .join('')}
  </ol>`;

/* ---------- shell ---------- */

/* The sidebar week on its own, so the shell can redraw it without touching the page. */
export function railWeekView({ goal, weekDays, weekCount } = {}) {
  const goalDays = Math.min(7, Math.max(1, Math.round(num(goal, 1))));
  const count = Math.max(0, Math.round(num(weekCount)));

  return `<section class="cd-rail-week" aria-label="이번 주 연습">
        <div class="cd-rail-week-head">
          <span class="cd-rail-week-title">이번 주 연습</span>
          <span class="cd-rail-week-count"><strong>${count}</strong> / ${goalDays}일</span>
        </div>
        ${weekDots(weekDays)}
        <p class="cd-rail-week-note">${weekGoalText(count, goalDays)}</p>
      </section>`;
}

export function shellView({ page, scenarioId, dateLabel, goal, weekDays, weekCount } = {}) {
  let section = page;
  if (page === 'saved-review') section = 'history';
  if (page === 'practice') section = scenarioId?.startsWith('adaptive-') ? 'learning' : 'explore';
  const group = NAV.find(item => item.key === section || item.pages?.some(p => p.key === section));
  const navButton = (item, variant) => `
    <button type="button" class="cd-${variant}-item" data-nav="${item.key}"${
      group === item ? ' aria-current="page"' : ''
    }>
      ${icon(item.icon, variant === 'tab' ? 21 : 18)}
      <span>${item.label}</span>
    </button>`;

  return `
<div class="cd-shell">
  <aside class="cd-rail">
    <div class="cd-rail-brand">${brand(32)}<span class="cd-rail-tag">영어 스피킹 스튜디오</span></div>

    <nav class="cd-rail-nav" aria-label="주요 메뉴">
      ${NAV.map(item => navButton(item, 'rail')).join('')}
    </nav>

    <div class="cd-rail-foot">
      ${railWeekView({ goal, weekDays, weekCount })}

      <button type="button" class="cd-rail-item cd-rail-settings" data-action="settings">
        ${icon('settings', 18)}
        <span>설정</span>
      </button>
    </div>
  </aside>

  <div class="cd-stage">
    <header class="cd-bar">
      ${brand(28)}
      <button type="button" class="cd-bar-button" data-action="settings" aria-label="설정 열기">
        ${icon('settings', 20)}
      </button>
    </header>

    <div class="cd-stage-inner">
      ${
        dateLabel
          ? `<div class="cd-date cd-review-bar"><span class="cd-date-label">${icon('calendar-days', 15)}<span data-calendar-date>${esc(dateLabel)}</span></span>
          <button type="button" class="cd-review-link" data-action="daily-review">${icon('bell', 17)}오늘 확인<span data-unread></span></button></div>`
          : ''
      }
      ${
        group?.pages
          ? `<nav class="cd-section-nav" aria-label="${group.label} 하위 메뉴">
            ${group.pages.map(item => `<button type="button" data-nav="${item.key}"${item.key === section ? ' aria-current="page"' : ''}>${item.label}</button>`).join('')}
          </nav>`
          : ''
      }
      <main id="page-content"></main>
    </div>
  </div>

  <nav class="cd-tabs" aria-label="주요 메뉴">
    ${NAV.map(item => navButton(item, 'tab')).join('')}
  </nav>
</div>`;
}

/* ---------- heading ---------- */

export function heading(title, subtitle) {
  return `
<header class="cd-heading">
  <h1>${esc(title)}</h1>
  ${subtitle ? `<p>${esc(subtitle)}</p>` : ''}
</header>`;
}

/* ---------- scenario card ---------- */

function scenarioCard(scenario, bookmarks) {
  const s = scenario || {};
  const id = esc(s.id);
  const marked = list(bookmarks).includes(s.id);
  const minutes = num(s.minutes);

  return `
<article class="cd-card">
  <button type="button" class="cd-card-main" data-start="${id}" aria-label="${esc(s.title)} 연습 시작">
    <span class="cd-card-media">
      ${
        s.image
          ? `<img src="${esc(s.image)}" alt="" loading="lazy" decoding="async">`
          : `<span class="cd-card-noimage">${icon('audio-lines', 28)}</span>`
      }
    </span>
    <span class="cd-card-body">
      ${s.category ? `<span class="cd-card-category">${esc(s.category)}</span>` : ''}
      <span class="cd-card-title">${esc(s.title)}</span>
      ${s.english ? `<span class="cd-card-english" lang="en">${esc(s.english)}</span>` : ''}
      ${s.description ? `<span class="cd-card-desc">${esc(s.description)}</span>` : ''}
      <span class="cd-card-foot">
        ${minutes > 0 ? `<span class="cd-meta">${icon('clock', 14)}${minutes}분</span>` : ''}
        ${s.level ? `<span class="cd-meta">${icon('signal', 14)}${esc(s.level)}</span>` : ''}
        <span class="cd-card-go">시작${icon('arrow-right', 15)}</span>
      </span>
    </span>
  </button>
  <button type="button" class="cd-card-mark" data-bookmark="${id}" aria-pressed="${marked}"
    aria-label="${esc(s.title)} ${marked ? '저장 해제' : '저장'}">
    ${icon('bookmark', 17)}
  </button>
</article>`;
}

/* ---------- home ---------- */

function dailyBlock(phrase, saved) {
  if (!phrase || !phrase.text) return '';
  const isSaved = list(saved).some(item => item && item.text === phrase.text);

  return `
<section class="cd-daily" aria-labelledby="cd-daily-title">
  <div class="cd-daily-head">
    <h2 id="cd-daily-title" class="cd-daily-label">${icon('quote', 15)}오늘의 표현</h2>
    <button type="button" class="cd-link" data-nav="phrase-library">업무 표현 사전 ${icon('arrow-right', 15)}</button>
  </div>
  <p class="cd-daily-text" lang="en">${esc(phrase.text)}</p>
  ${phrase.meaning ? `<p class="cd-daily-meaning">${esc(phrase.meaning)}</p>` : ''}
  ${phrase.context ? `<p class="cd-daily-example">${esc(phrase.context)}</p>` : ''}
  ${
    phrase.example
      ? `<div class="cd-daily-example">
          <p lang="en">${esc(phrase.example)}</p>
          ${phrase.translation ? `<p class="cd-daily-translation">${esc(phrase.translation)}</p>` : ''}
        </div>`
      : ''
  }
  <div class="cd-daily-actions">
    <button type="button" class="cd-button cd-button--warm" data-action="hear-daily">${icon('volume-2', 17)}발음 듣기</button>
    <button type="button" class="cd-button cd-button--ghost" data-action="save-daily" aria-pressed="${isSaved}">
      ${icon(isSaved ? 'check' : 'bookmark', 17)}${isSaved ? '노트에 저장됨' : '표현 노트에 저장'}
    </button>
  </div>
</section>`;
}

export function weekBlock({ weekDays, weekCount, goal, saved, sessions, workplaceCount }) {
  const goalDays = Math.min(7, Math.max(1, Math.round(num(goal, 1))));
  const count = Math.max(0, Math.round(num(weekCount)));
  const percent = Math.min(100, Math.round((count / goalDays) * 100));
  const sessionList = list(sessions);
  const recordCount = sessionList.length + workplaceCount;

  return `
<section class="cd-week" aria-labelledby="cd-week-title">
  <h2 id="cd-week-title" class="cd-week-label">${icon('flame', 15)}이번 주 리듬</h2>
  <p class="cd-week-count"><strong>${count}</strong><span>/ ${goalDays}일</span></p>
  <div class="cd-week-bar" aria-hidden="true"><span style="width:${percent}%"></span></div>
  <p class="cd-week-note">${weekGoalText(count, goalDays)}</p>
  <div class="cd-week-days">${weekDots(weekDays)}</div>
  <div class="cd-week-links">
    <button type="button" class="cd-week-link" data-nav="notebook">
      ${icon('book-open', 17)}
      <span class="cd-week-link-label">저장한 표현</span>
      <span class="cd-week-link-value">${list(saved).length}개</span>
      ${icon('chevron-right', 16)}
    </button>
    <button type="button" class="cd-week-link" data-nav="history">
      ${icon('history', 17)}
      <span class="cd-week-link-label">연습 기록</span>
      <span class="cd-week-link-value">${recordCount}회</span>
      ${icon('chevron-right', 16)}
    </button>
  </div>
</section>`;
}

export function homeView({
  suggestion,
  featured,
  scenarios,
  phrase,
  saved,
  bookmarks,
  sessions,
  workplaceCount = 0,
  weekDays,
  weekCount,
  goal,
  streak,
} = {}) {
  const firstThree = list(scenarios).slice(0, 3);
  const daily = dailyBlock(phrase, saved);

  return `
<div class="cd-view cd-home">
  ${homeJourney({ suggestion, featured })}
  ${streakCard(streak)}

  <section class="cd-section" aria-labelledby="cd-experience-title">
    <div class="cd-section-head">
      <div>
        <h2 id="cd-experience-title">내 경험 쓰기</h2>
        <p>하나의 업무 경험으로 MBA·PM·FDE 질문에 답하고, 다음 날 바뀐 조건에서 다시 씁니다.</p>
      </div>
      <button type="button" class="cd-link" data-nav="experience" data-experience-home><span data-experience-status>경험 입력하기</span>${icon('arrow-right', 16)}</button>
    </div>
  </section>


  <div class="cd-home-practice">
  ${daily}
  ${
    firstThree.length
      ? `<section class="cd-home-scenarios" aria-labelledby="cd-scenarios-title">
          <div class="cd-section-head">
            <div>
              <h2 id="cd-scenarios-title">실전 시나리오</h2>
              <p>업무와 일상에서 바로 쓰는 대화를 상황별로 연습합니다.</p>
            </div>
            <button type="button" class="cd-link" data-nav="explore">전체 보기${icon('arrow-right', 16)}</button>
          </div>
          <div class="cd-cards cd-cards--trio">
            ${firstThree.map(s => scenarioCard(s, bookmarks)).join('')}
          </div>
        </section>`
      : ''
  }
  </div>
  ${weekBlock({ weekDays, weekCount, goal, saved, sessions, workplaceCount })}
</div>`;
}

/* ---------- explore ---------- */

export function exploreView({ scenarios, category, bookmarks } = {}) {
  const current = FILTERS.some(f => f.key === category) ? category : '전체';
  const marks = list(bookmarks);
  const all = list(scenarios);
  const shown = all.filter(s => {
    if (!s) return false;
    if (current === '전체') return true;
    if (current === '저장됨') return marks.includes(s.id);
    return s.category === current;
  });

  const emptyTitle =
    current === '저장됨'
      ? '저장한 시나리오가 아직 없어요'
      : current === '전체'
        ? '표시할 시나리오가 없습니다'
        : `‘${esc(current)}’ 분류에는 아직 시나리오가 없어요`;
  const emptyBody =
    current === '저장됨'
      ? '카드의 북마크 아이콘을 누르면 다시 연습할 시나리오가 여기에 모입니다.'
      : current === '전체'
        ? '시나리오가 준비되면 이곳에 나타납니다.'
        : '다른 분류를 고르거나 전체 시나리오를 확인해 보세요.';

  return `
<div class="cd-view cd-explore">
  <div class="cd-topline">
    ${heading('시나리오 둘러보기', '연습할 상황을 고르면 바로 대화가 시작됩니다. 북마크로 다시 볼 시나리오를 모아 두세요.')}
    <div class="cd-quick" role="group" aria-label="회의 연습">
      <button type="button" class="cd-button cd-button--line" data-nav="meeting" data-mode="speaking">${icon('mic', 17)}Speaking 연습</button>
      <button type="button" class="cd-button cd-button--line" data-nav="meeting" data-mode="writing">${icon('keyboard', 17)}Writing 연습</button>
    </div>
  </div>

  <div class="cd-filters" role="group" aria-label="시나리오 분류">
    ${FILTERS.map(
      f => `
    <button type="button" class="cd-filter" data-category="${f.key}" aria-pressed="${f.key === current}">
      ${f.icon ? icon(f.icon, 15) : ''}${f.label}
    </button>`,
    ).join('')}
  </div>

  <p class="cd-count" aria-live="polite">시나리오 ${shown.length}개</p>

  ${
    shown.length
      ? `<div class="cd-cards cd-cards--grid">${shown.map(s => scenarioCard(s, marks)).join('')}</div>`
      : `<div class="cd-empty">
          <span class="cd-empty-icon">${icon(current === '저장됨' ? 'bookmark' : 'layers', 24)}</span>
          <h2>${emptyTitle}</h2>
          <p>${emptyBody}</p>
          ${
            current === '전체'
              ? ''
              : `<button type="button" class="cd-button cd-button--solid" data-category="전체">${icon('layers', 17)}전체 시나리오 보기</button>`
          }
        </div>`
  }
</div>`;
}
