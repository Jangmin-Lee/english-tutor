// Cadence — meeting speaking view (CAD-004/03)
// Two pure functions that return HTML strings. No imports, no DOM access, no state.
// Styles live in meeting.css and are scoped to .mt-brief / .mt-feedback.

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value).replace(/[&<>"']/g, ch => ESCAPES[ch]);
}

// Accepts non-empty strings and finite numbers; everything else becomes ''.
function text(value) {
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return '';
}

function obj(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
}

function list(value) {
  return Array.isArray(value) ? value : [];
}

// Points may be authored in either language; tag whichever one the text actually is.
function langOf(value) {
  return /[ᄀ-ᇿ㄰-㆏가-힯]/.test(value) ? 'ko' : 'en';
}

const STATUS = {
  covered: '전달됨',
  partial: '일부 전달',
  missing: '빠짐',
};

function statusOf(value) {
  const key = typeof value === 'string' ? value.trim().toLowerCase() : '';
  return Object.prototype.hasOwnProperty.call(STATUS, key)
    ? { key, label: STATUS[key] }
    : { key: 'unknown', label: '판정 없음' };
}

// Keeps each point's original index so it still lines up with result.coverage
// when an individual point is invalid and has to be skipped.
function pointsOf(brief) {
  return list(obj(brief).points)
    .slice(0, 3)
    .map((value, index) => ({ index, value: text(value) }))
    .filter(point => point.value);
}

function sampleDetails(brief, summary) {
  const sample = text(obj(brief).sample);
  if (!sample) return '';
  return (
    '<details class="mt-sample">' +
    `<summary class="mt-sample-summary">${summary}</summary>` +
    '<div class="mt-sample-body">' +
    `<p class="mt-sample-text" lang="en">${esc(sample)}</p>` +
    '</div>' +
    '</details>'
  );
}

/**
 * Pre-answer brief. Never renders brief.points or brief.sample.
 * English hints (terms[].en) are only in the DOM when hintsOpen is true.
 */
export function meetingPrompt(brief, hintsOpen = false, mode = 'speaking') {
  const data = obj(brief);
  const open = hintsOpen === true;
  const paragraph = text(data.paragraph);

  const terms = list(data.terms)
    .map(term => ({ ko: text(obj(term).ko), en: text(obj(term).en) }))
    .filter(term => term.ko);
  const hasHints = terms.some(term => term.en);

  let html =
    '<section class="mt-brief" lang="ko" aria-labelledby="mt-brief-title">' +
    '<h2 class="mt-title" id="mt-brief-title">회의 상황</h2>';

  if (!paragraph) {
    html += '<p class="mt-sub">회의 상황을 불러오지 못했습니다.</p></section>';
    return html;
  }

  html += `<p class="mt-paragraph">${esc(paragraph)}</p>`;

  if (terms.length) {
    const items = terms
      .map(term => {
        const hint =
          open && term.en ? ` <span class="mt-term-en" lang="en">${esc(term.en)}</span>` : '';
        return `<li class="mt-term"><span class="mt-term-ko">${esc(term.ko)}</span>${hint}</li>`;
      })
      .join('');

    html +=
      '<div class="mt-terms">' +
      `<ul class="mt-term-list" id="mt-brief-terms" aria-label="핵심 용어">${items}</ul>`;

    if (hasHints) {
      html +=
        '<button type="button" class="mt-hint-btn" data-act="brief-hints" ' +
        `aria-expanded="${open ? 'true' : 'false'}" aria-controls="mt-brief-terms">` +
        `${open ? '영어 힌트 숨기기' : '영어 힌트 보기'}</button>`;
    }

    html += '</div>';
  }

  const task =
    mode === 'writing'
      ? '이 상황을 회의 상대에게 보낼 영어 업무 메시지로 작성하세요.'
      : '회의에서 발언하듯 이 상황을 자신의 영어로 설명하세요.';
  html += `<p class="mt-call">${task}</p></section>`;
  return html;
}

/**
 * Post-answer section.
 * result is an object -> AI feedback (coverage per point, feedback, revision).
 * result is anything else -> guide mode: self-check only, no scoring of any kind.
 */
export function meetingFeedback(brief, result, mode = 'speaking') {
  const points = pointsOf(brief);
  const isAi = result !== null && typeof result === 'object' && !Array.isArray(result);

  if (!isAi) {
    let html =
      '<section class="mt-feedback" data-mode="guide" lang="ko" aria-labelledby="mt-feedback-title">' +
      '<h2 class="mt-title" id="mt-feedback-title">스스로 점검</h2>' +
      '<p class="mt-sub">내 답변을 돌아보며 전달한 내용에 표시해 보세요.</p>';

    if (points.length) {
      const items = points
        .map(
          point =>
            '<li class="mt-check">' +
            '<label class="mt-check-label">' +
            '<input type="checkbox" class="mt-check-box">' +
            `<span class="mt-point-text" lang="${langOf(point.value)}">${esc(point.value)}</span>` +
            '</label>' +
            '</li>',
        )
        .join('');
      html +=
        '<div class="mt-group">' +
        '<h3 class="mt-label" id="mt-feedback-points">전달할 내용</h3>' +
        `<ul class="mt-checks" aria-labelledby="mt-feedback-points">${items}</ul>` +
        '</div>';
    }

    html += sampleDetails(brief, '예시 답변 보기') + '</section>';
    return html;
  }

  const coverage = list(result.coverage);
  const feedback = text(result.feedback);
  const revision = text(result.revision);

  let html =
    '<section class="mt-feedback" data-mode="ai" lang="ko" aria-labelledby="mt-feedback-title">' +
    '<h2 class="mt-title" id="mt-feedback-title">AI 피드백</h2>';

  if (points.length) {
    const items = points
      .map(point => {
        const status = statusOf(coverage[point.index]);
        return (
          `<li class="mt-point" data-status="${status.key}">` +
          `<span class="mt-status">${status.label}</span>` +
          `<span class="mt-point-text" lang="${langOf(point.value)}">${esc(point.value)}</span>` +
          '</li>'
        );
      })
      .join('');
    html +=
      '<div class="mt-group">' +
      '<h3 class="mt-label" id="mt-feedback-points">핵심 내용 전달</h3>' +
      `<ul class="mt-points" aria-labelledby="mt-feedback-points">${items}</ul>` +
      '</div>';
  }

  if (feedback) {
    html +=
      '<div class="mt-group">' +
      `<h3 class="mt-label">${mode === 'writing' ? '다음에 쓸 때' : '다음에 말할 때'}</h3>` +
      `<p class="mt-note">${esc(feedback)}</p>` +
      '</div>';
  }

  if (revision) {
    html +=
      '<div class="mt-group mt-revision">' +
      '<h3 class="mt-label">내 답변 다듬기</h3>' +
      `<p class="mt-revision-text" lang="en">${esc(revision)}</p>` +
      '</div>';
  }

  html += sampleDetails(brief, '전체 상황 예시 보기') + '</section>';
  return html;
}
