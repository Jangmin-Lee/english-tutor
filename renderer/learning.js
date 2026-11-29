import { icon } from './icons.js';
import { heading } from './design.js';

/* ---------- helpers ---------- */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ESC[ch]);

const num = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const list = value => (Array.isArray(value) ? value : []);
const text = value => (value == null ? '' : String(value).trim());
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});
const usd = value => money.format(Math.max(0, num(value)));

const dateText = value => {
  if (value == null || value === '') return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
};

const skillStatus = { active: '연습 중', improved: '향상 중', resolved: '익힘' };
const FAILED = /error|fail|실패|오류/i;

/* ---------- lessons ---------- */

function lessonFacts(lesson) {
  const reason = text(lesson.reason);
  const focus = text(lesson.focus);
  if (!reason && !focus) return '';

  return `
<dl class="cd-facts">
  ${reason ? `<div><dt>${icon('search', 14)}만든 근거</dt><dd>${esc(reason)}</dd></div>` : ''}
  ${focus ? `<div><dt>${icon('target', 14)}연습 초점</dt><dd>${esc(focus)}</dd></div>` : ''}
</dl>`;
}

function focusLesson(lesson) {
  const minutes = num(lesson.minutes);
  const image = text(lesson.image);

  return `
<section class="cd-focus${image ? ' cd-focus--media' : ''}" aria-labelledby="cd-focus-title">
  <div class="cd-focus-copy">
    <h2 id="cd-focus-title" class="cd-focus-title">${esc(lesson.title)}</h2>
    ${lesson.english ? `<p class="cd-focus-english" lang="en">${esc(lesson.english)}</p>` : ''}
    ${lesson.description ? `<p class="cd-focus-desc">${esc(lesson.description)}</p>` : ''}
    ${lessonFacts(lesson)}
    <div class="cd-focus-foot">
      <button type="button" class="cd-hero-cta" data-start="${esc(lesson.id)}">${icon('mic', 18)}이 레슨 시작</button>
      ${lesson.category ? `<span class="cd-focus-meta">${esc(lesson.category)}</span>` : ''}
      ${minutes > 0 ? `<span class="cd-focus-meta">${icon('clock', 15)}${minutes}분</span>` : ''}
    </div>
  </div>
  ${
    image
      ? `<div class="cd-focus-media"><img src="${esc(image)}" alt="" loading="lazy" decoding="async"></div>`
      : ''
  }
</section>`;
}

function focusEmpty({ enabled, budget, hasKey }) {
  const ready = hasKey && enabled && budget > 0;
  const [title, body] = !hasKey
    ? [
        'API 키를 연결하면 맞춤 레슨을 만들 수 있어요',
        '제작 설정의 안내에서 OpenAI API 키를 연결한 뒤 자동 제작을 켜 주세요.',
      ]
    : !enabled
      ? [
          '자동 제작이 꺼져 있어요',
          '제작 설정에서 자동 제작을 켜고 월 예산을 정하면, 그 뒤의 연습부터 레슨 근거가 모입니다.',
        ]
      : budget <= 0
        ? [
            '월 예산이 0달러로 설정되어 있어요',
            '제작 설정에서 레슨 제작에 쓸 월 예산을 정해 주세요.',
          ]
        : [
            '아직 만들어진 레슨이 없어요',
            'AI 연습에서 말하고 나면, 어려워한 단어와 표현으로 짧은 레슨을 준비합니다.',
          ];

  const step = (done, index, label) => `
      <li class="cd-step${done ? ' is-done' : ''}">
        <span class="cd-step-mark" aria-hidden="true">${done ? icon('check', 14) : index}</span>
        <span>${label}${done ? '<span class="sr-only"> (완료)</span>' : ''}</span>
      </li>`;

  return `
<section class="cd-focus cd-focus--empty" aria-labelledby="cd-focus-title">
  <div class="cd-focus-copy">
    <h2 id="cd-focus-title" class="cd-focus-title">${title}</h2>
    <p class="cd-focus-desc">${body}</p>
    <ol class="cd-steps">
      ${step(ready, 1, '제작 설정에서 자동 제작을 켜고 월 예산을 정합니다.')}
      ${step(false, 2, 'AI 연습에서 소리 내어 말합니다. 켠 이후의 발화와 피드백이 근거가 됩니다.')}
      ${step(false, 3, '어려워한 단어와 표현으로 만든 레슨이 이곳에 나타납니다.')}
    </ol>
  </div>
</section>`;
}

function lessonRow(lesson) {
  const minutes = num(lesson.minutes);

  return `
<li class="cd-lesson">
  <div class="cd-lesson-body">
    ${lesson.category ? `<span class="cd-card-category">${esc(lesson.category)}</span>` : ''}
    <h3 class="cd-lesson-title">${esc(lesson.title)}</h3>
    ${lesson.english ? `<p class="cd-lesson-english" lang="en">${esc(lesson.english)}</p>` : ''}
    ${lesson.description ? `<p class="cd-lesson-desc">${esc(lesson.description)}</p>` : ''}
    ${lessonFacts(lesson)}
  </div>
  <div class="cd-lesson-foot">
    ${minutes > 0 ? `<span class="cd-meta">${icon('clock', 14)}${minutes}분</span>` : ''}
    <button type="button" class="cd-button cd-button--solid" data-start="${esc(lesson.id)}"
      aria-label="${esc(lesson.title)} 레슨 시작">레슨 시작${icon('arrow-right', 16)}</button>
  </div>
</li>`;
}

/* ---------- weaknesses ---------- */

function weaknessBlock(weaknesses) {
  const items = list(weaknesses).filter(w => w && text(w.label));

  return `
<section class="cd-panel cd-weak" aria-labelledby="cd-weak-title">
  <div class="cd-panel-head">
    <h2 id="cd-weak-title" class="cd-panel-title">${icon('activity', 16)}어려워한 단어와 표현</h2>
    ${items.length ? `<span class="cd-chip">${items.length}개</span>` : ''}
  </div>
  ${
    items.length
      ? `<ul class="cd-weak-list">
          ${items
            .map(w => {
              const status = text(w.status);
              return `
          <li class="cd-weak-item">
            <div class="cd-weak-text">
              <p class="cd-weak-label">${esc(w.label)}</p>
              ${text(w.evidence) ? `<p class="cd-weak-detail">${esc(w.evidence)}</p>` : ''}
            </div>
            ${
              status
                ? `<span class="cd-chip${['improved', 'resolved'].includes(status) ? ' cd-chip--good' : ' cd-chip--warm'}">${esc(skillStatus[status] || status)}</span>`
                : ''
            }
          </li>`;
            })
            .join('')}
        </ul>`
      : `<p class="cd-panel-empty">아직 분석된 근거가 없습니다. 연습에서 말한 내용과 피드백이 쌓이면 어려워한 항목과 나아지고 있는 항목이 여기에 표시됩니다.</p>`
  }
</section>`;
}

/* ---------- production (budget + settings) ---------- */

function productionBlock({ a, enabled, budget, hasKey, queued, priorCount }) {
  const spent = Math.max(0, num(a.spentUsd));
  const reserved = Math.max(0, num(a.reservedUsd));
  const status = text(a.status);
  const statusText =
    text(a.statusText) ||
    (!hasKey
      ? 'API 키가 연결되지 않았습니다.'
      : !enabled
        ? '자동 제작이 꺼져 있습니다.'
        : '표시할 제작 상태가 없습니다.');
  const canRun =
    enabled &&
    hasKey &&
    (queued > 0 || status === 'error') &&
    !['generating', 'budget'].includes(status);
  const runHint = !hasKey
    ? 'API 키를 연결하면 실행할 수 있습니다.'
    : !enabled
      ? '자동 제작을 켜고 저장하면 실행할 수 있습니다.'
      : status === 'budget'
        ? '월 예산을 조정하면 자동으로 다시 시작합니다.'
        : status === 'error' && !queued
          ? '문제를 확인한 뒤 다음 답변의 자동 제작을 재개하세요.'
          : queued <= 0
            ? '대기 중인 근거가 없습니다.'
            : '대기 중인 근거를 지금 바로 처리합니다.';

  return `
<section class="cd-panel cd-prod" aria-labelledby="cd-prod-title">
  <div class="cd-panel-head">
    <h2 id="cd-prod-title" class="cd-panel-title">${icon('sliders-horizontal', 16)}레슨 자동 제작</h2>
    <span class="cd-chip${enabled ? ' cd-chip--good' : ''}">${enabled ? '켜짐' : '꺼짐'}</span>
  </div>

  <div class="cd-prod-body">
    <div class="cd-prod-state">
      <p class="cd-prod-figure">
        <span class="cd-prod-figure-label">이번 달 제작 예산 차감액</span>
        <strong>${usd(spent)}</strong>
        <span class="cd-prod-figure-of">/ 월 예산 ${usd(budget)}</span>
      </p>
      ${
        budget > 0
          ? `<progress class="cd-prod-meter" max="${budget}" value="${Math.min(budget, spent + reserved)}"
              aria-label="월 예산 대비 사용액과 예약액"></progress>`
          : ''
      }
      <dl class="cd-prod-stats">
        <div><dt>예약 중</dt><dd>${usd(reserved)}</dd></div>
        <div><dt>대기 중인 근거</dt><dd>${queued}건</dd></div>
      </dl>
      <p class="cd-prod-status${FAILED.test(status) ? ' is-error' : ''}"${
        status ? ` data-status="${esc(status)}"` : ''
      }>
        <span class="cd-prod-status-label">제작 상태</span>
        <span>${esc(statusText)}</span>
      </p>

      ${
        hasKey
          ? ''
          : `<div class="cd-prod-key">
              <p>${icon('key-round', 16)}OpenAI API 키가 없어 레슨을 만들 수 없습니다.</p>
              <button type="button" class="cd-button cd-button--line" data-action="settings">${icon('settings', 17)}설정에서 API 키 연결</button>
            </div>`
      }

      <div class="cd-prod-run">
        <button type="button" class="cd-button cd-button--line" data-action="run-production"
          aria-describedby="cd-run-hint"${canRun ? '' : ' disabled'}>
          ${icon(FAILED.test(status) ? 'rotate-ccw' : 'play', 16)}${FAILED.test(status) ? '다시 시도' : '지금 제작 실행'}
        </button>
        <p id="cd-run-hint" class="cd-hint">${runHint}</p>
      </div>
    </div>

    <form id="production-form" class="cd-form" novalidate>
      <label class="cd-check" for="production-enabled">
        <input type="checkbox" id="production-enabled" name="enabled"${enabled ? ' checked' : ''}>
        <span>맞춤 레슨 자동 제작 사용</span>
      </label>

      <div class="cd-field">
        <label for="production-budget">월 예산 (USD)</label>
        <div class="cd-field-row">
          <input type="number" id="production-budget" name="monthlyBudgetUsd" min="0" step=".01" required
            inputmode="decimal" value="${budget}" aria-describedby="cd-prod-note">
          <span class="cd-field-unit" aria-hidden="true">달러 / 월</span>
        </div>
      </div>

      <p id="cd-prod-note" class="cd-hint">
        자동 제작을 켜면, 켠 이후에 진행한 AI 연습의 발화와 피드백이 레슨 제작을 위해 OpenAI로 전송됩니다.
        제작은 앱이 실행 중일 때 진행됩니다. 월 예산은 UTC 기준으로 갱신되며, 사용량을 확인할 수 없는 요청은 예약액만큼 차감합니다.
        월 예산은 레슨 제작에만 적용되며, 자유대화·Whisper 음성 인식·음성 피드백 요금은 별도로 청구됩니다.
      </p>

      <div class="cd-form-foot">
        <button type="submit" class="cd-button cd-button--solid">제작 설정 저장</button>
        <output class="cd-form-status" data-form-status aria-live="polite"></output>
      </div>
    </form>
    ${
      enabled && priorCount
        ? `<div class="cd-prior">
      <h3>지난 연습으로 시작하기</h3>
      <p class="cd-hint">누르면 이전 역할극에서 AI 교정을 받은 최근 답변 ${priorCount}개와 피드백을 제작 대기열에 담아요. 제작할 때 OpenAI로 전송되며 같은 답변은 한 번만 사용해요.</p>
      <button type="button" class="cd-button cd-button--line" data-action="import-corrections">이전 피드백 ${priorCount}개 연결</button>
    </div>`
        : ''
    }
  </div>
</section>`;
}

/* ---------- memory ---------- */

function memoryBlock(memory) {
  const m = memory || {};
  const recentLimit = clamp(Math.round(num(m.recentLimit, 8)), 0, 20);
  const topicLimit = clamp(Math.round(num(m.topicLimit, 6)), 0, 16);
  const recentCount = list(m.recent).length;
  const topics = list(m.topics).filter(t => t && (text(t.title) || text(t.summary)));

  return `
<details class="cd-panel cd-memory">
  <summary class="cd-memory-summary">
    <span class="cd-panel-title">${icon('history', 16)}대화 기억</span>
    <span class="cd-memory-count">대화 ${recentCount}쌍 · 주제 ${topics.length}개</span>
    ${icon('chevron-down', 18)}
  </summary>

  <div class="cd-memory-body">
    <form id="memory-form" class="cd-form" novalidate>
      <div class="cd-field-pair">
        <div class="cd-field">
          <label for="recent-limit">최근 대화 (0–20쌍)</label>
          <input type="number" id="recent-limit" required name="recentLimit" min="0" max="20" step="1"
            inputmode="numeric" value="${recentLimit}" aria-describedby="cd-memory-note">
        </div>
        <div class="cd-field">
          <label for="topic-limit">주제 요약 (0–16개)</label>
          <input type="number" id="topic-limit" required name="topicLimit" min="0" max="16" step="1"
            inputmode="numeric" value="${topicLimit}" aria-describedby="cd-memory-note">
        </div>
      </div>

      <p id="cd-memory-note" class="cd-hint">
        최근 대화는 내 말과 AI의 답을 한 쌍으로 묶어, 정한 쌍 수만큼 전체 내용을 기억합니다.
        한도를 낮추면 가장 오래된 항목부터 즉시 삭제됩니다.
        오래된 주제는 세부 내용이 먼저 흐려지고, 계속 쓰이지 않으면 만료됩니다.
      </p>

      <div class="cd-form-foot">
        <button type="submit" class="cd-button cd-button--solid">기억 설정 저장</button>
        <output class="cd-form-status" data-form-status aria-live="polite"></output>
      </div>
    </form>

    <div class="cd-topics">
      <h3 class="cd-topics-title">최근 주제 <span>${topics.length}개</span></h3>
      ${
        topics.length
          ? `<ul class="cd-topic-list">
              ${topics
                .map(
                  t => `
              <li class="cd-topic">
                ${text(t.title) ? `<p class="cd-topic-title">${esc(t.title)}</p>` : ''}
                ${text(t.summary) ? `<p class="cd-topic-summary">${esc(t.summary)}</p>` : ''}
                ${t.updatedAt ? `<p class="cd-topic-date">${esc(dateText(t.updatedAt))}</p>` : ''}
              </li>`,
                )
                .join('')}
            </ul>`
          : `<p class="cd-panel-empty">기억하고 있는 주제가 없습니다.</p>`
      }
    </div>
  </div>
</details>`;
}

/* ---------- view ---------- */

export function learningView({ adaptive, memory, hasKey, priorCount = 0 } = {}) {
  const a = adaptive || {};
  const keyed = Boolean(hasKey);
  const enabled = Boolean(a.enabled);
  const budget = Math.max(0, num(a.monthlyBudgetUsd));
  const queued = Array.isArray(a.queued) ? a.queued.length : Math.max(0, Math.round(num(a.queued)));
  const lessons = list(a.lessons).filter(l => l && l.id != null && l.id !== '');
  const pending = lessons.filter(lesson => lesson.quality?.status === 'needs-review');
  const [first, ...rest] = lessons.filter(lesson => lesson.quality?.status !== 'needs-review');

  return `
<div class="cd-view cd-learning">
  <div class="cd-topline">
    ${heading('맞춤 학습', '말하면서 어려워한 단어와 표현으로 짧은 레슨을 만들어 드립니다.')}
    <div class="cd-quick">
      <button type="button" class="cd-button cd-button--solid" data-start="free-chat">${icon('messages-square', 17)}자유대화 시작</button>
    </div>
  </div>

  <div class="cd-learn-grid">
    <div class="cd-learn-main">
      ${pending.length ? `<button type="button" class="cd-button cd-button--line" data-action="daily-review">품질 검토가 필요한 수업 ${pending.length}개 확인</button>` : ''}
      ${first ? focusLesson(first) : pending.length ? '' : focusEmpty({ enabled, budget, hasKey: keyed })}
      ${weaknessBlock(a.weaknesses)}
      ${
        rest.length
          ? `<section class="cd-lessons" aria-labelledby="cd-lessons-title">
              <h2 id="cd-lessons-title" class="cd-lessons-title">다른 맞춤 레슨 <span>${rest.length}개</span></h2>
              <ul class="cd-lesson-list">${rest.map(lessonRow).join('')}</ul>
            </section>`
          : ''
      }
    </div>

    <div class="cd-learn-side">
      ${productionBlock({ a, enabled, budget, hasKey: keyed, queued, priorCount })}
      ${memoryBlock(memory)}
    </div>
  </div>
</div>`;
}
