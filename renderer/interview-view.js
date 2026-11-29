// renderer/interview-view.js
// Pure view: interviewView(s) returns an HTML string. Every value read from
// state goes through esc(); button labels are static copy defined in this file.
import { icon } from './icons.js';

const MAX_TURNS = 10;
const DOC_MAX = 40000;
const ANSWER_MAX = 6000;
const PHASES = [
  ['setup', '준비'],
  ['interview', '면접'],
  ['review', '리뷰'],
];
const MIC_BLOCKING = ['permission', 'recording', 'transcribing'];
const MIC_STATUS = {
  permission: '마이크 권한을 확인하고 있습니다.',
  recording: '녹음 중입니다. 다 말했으면 녹음 중지를 누르세요.',
  transcribing: '음성을 영어 텍스트로 받아쓰고 있습니다.',
};

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ESCAPES[ch]);
const text = value => (typeof value === 'string' ? value : '');
const glyph = name => `<span class="iv-ico" aria-hidden="true">${icon(name, 16)}</span>`;

function normalize(s) {
  const src = s && typeof s === 'object' ? s : {};
  const micState = ['permission', 'recording', 'transcribing', 'failed'].includes(src.micState)
    ? src.micState
    : 'idle';
  const busy = ['start', 'next', 'finish'].includes(src.busy) ? src.busy : '';
  const micBlocking = MIC_BLOCKING.includes(micState);
  return {
    phase: ['interview', 'review'].includes(src.phase) ? src.phase : 'setup',
    mode: src.mode === 'job' ? 'job' : 'mba',
    resume: text(src.resume),
    jd: text(src.jd),
    draft: text(src.draft),
    retake: text(src.retake),
    error: text(src.error),
    notice: text(src.notice),
    question: src.question && typeof src.question === 'object' ? src.question : null,
    review: src.review && typeof src.review === 'object' ? src.review : null,
    turns: Array.isArray(src.turns) ? src.turns.filter(t => t && typeof t === 'object') : [],
    remember: src.remember === true,
    hasKey: src.hasKey === true,
    previousCount: Math.max(0, Math.floor(Number(src.previousCount)) || 0),
    micState,
    busy,
    micBlocking,
    locked: busy !== '' || micBlocking, // submission and reset are blocked
  };
}

function button({
  action,
  label,
  iconName,
  kind = 'secondary',
  disabled = false,
  busy = false,
  describedBy = '',
  pressed = null,
}) {
  const attrs = [
    `class="iv-btn iv-btn-${kind}"`,
    action === 'settings' ? 'data-action="settings"' : `data-iv-action="${action}"`,
    describedBy && `aria-describedby="${describedBy}"`,
    pressed !== null && `aria-pressed="${pressed}"`,
    busy && 'aria-busy="true"',
    disabled && 'disabled',
  ]
    .filter(Boolean)
    .join(' ');
  return `<button type="button" ${attrs}>${iconName ? glyph(iconName) : ''}<span>${label}</span></button>`;
}

function header(v, title) {
  const steps = PHASES.map(
    ([id, label]) => `<li${id === v.phase ? ' aria-current="step"' : ''}>${label}</li>`,
  ).join('');
  return `
  <header class="iv-head">
    <ol class="iv-steps" aria-label="면접 연습 단계">${steps}</ol>
    <h1 class="iv-title" id="iv-title">${title}</h1>
    ${v.error ? `<p class="iv-msg iv-msg-error" role="alert">${esc(v.error)}</p>` : ''}
    ${v.notice ? `<p class="iv-msg iv-msg-notice" role="status">${esc(v.notice)}</p>` : ''}
  </header>`;
}

function keyBanner(v, message) {
  if (v.hasKey) return '';
  return `
  <div class="iv-msg iv-msg-key">
    <p id="iv-key-note">${message}</p>
    ${button({ action: 'settings', label: '설정 열기' })}
  </div>`;
}

function docField(field, label, hint, value, disabled) {
  // The newline after the opening tag keeps a leading blank line in the value.
  return `
  <div class="iv-field">
    <label class="iv-label" for="iv-${field}">${label}</label>
    <p class="iv-hint" id="iv-${field}-hint">${hint}</p>
    <textarea class="iv-input iv-input-doc" id="iv-${field}" data-iv-field="${field}" required${disabled ? ' disabled' : ''} rows="7" aria-describedby="iv-${field}-hint">\n${esc(value)}</textarea>
  </div>`;
}

function modeButton(v, mode, iconName, name, detail) {
  const on = v.mode === mode;
  return `
  <button type="button" class="iv-mode" data-iv-mode="${mode}" aria-pressed="${on}"${v.busy ? ' disabled' : ''}>
    ${glyph(iconName)}
    <span class="iv-mode-text"><strong>${name}</strong><span>${detail}</span></span>
    ${on ? `<span class="iv-mode-check">${glyph('check')}</span>` : ''}
  </button>`;
}

function setupPhase(v) {
  const isJob = v.mode === 'job';
  const docs = isJob ? '이력서와 채용 공고' : '이력서';
  const starting = v.busy === 'start';
  const hasRestored = Boolean(v.resume || v.jd || v.turns.length);
  return `
  ${header(v, 'AI 모의면접')}
  ${keyBanner(v, 'OpenAI API 키가 없어 면접을 시작할 수 없습니다. 자료는 지금 준비해 둘 수 있습니다.')}
  <div class="iv-split">
    <div class="iv-col">
      <fieldset class="iv-fieldset">
        <legend class="iv-label">면접 유형</legend>
        <div class="iv-modes">
          ${modeButton(v, 'mba', 'book-open', '상위권 MBA 입학 면접', '학교별 면접 스타일을 참고한 질문')}
          ${modeButton(v, 'job', 'briefcase', '외국계 기업 채용 면접', '이력서와 채용 공고에 맞춘 질문')}
        </div>
        ${isJob ? '' : '<p class="iv-hint">HBS, Stanford GSB, Wharton의 공개 면접 방식을 바탕으로 연습 질문을 만듭니다.</p>'}
      </fieldset>
      ${docField('resume', '이력서 전문', `이력서 전체를 붙여 넣으세요. 최대 ${DOC_MAX.toLocaleString('ko-KR')}자입니다.`, v.resume, v.busy)}
      ${isJob ? docField('jd', '채용공고 JD 전문', `지원하는 공고 전체를 붙여 넣으세요. 최대 ${DOC_MAX.toLocaleString('ko-KR')}자입니다.`, v.jd, v.busy) : ''}
    </div>
    <div class="iv-col">
      <section class="iv-panel" aria-labelledby="iv-consent-title">
        <h2 class="iv-h2" id="iv-consent-title">시작하기 전에</h2>
        <ul class="iv-list">
          <li>면접을 시작하면 ${docs} 전문을 OpenAI에 보냅니다. 질문·리뷰를 받을 때는 이번 면접 문답도 함께 보냅니다. 새 질문을 만들 때는 같은 자료로 연습한 최근 질문을 최대 20개까지 보냅니다.</li>
          <li>녹음하면 받아쓰기를 위해 원음을 OpenAI에 보냅니다. 답변을 직접 입력해도 됩니다.</li>
          <li>API 사용료는 연결한 OpenAI 계정에 청구됩니다.</li>
        </ul>
        <label class="iv-check" for="iv-remember">
          <input type="checkbox" id="iv-remember" data-iv-field="remember" aria-describedby="iv-remember-hint"${v.busy ? ' disabled' : ''}${v.remember ? ' checked' : ''}>
          <span>이 기기에 연습 기록 저장</span>
        </label>
        <p class="iv-hint" id="iv-remember-hint">선택하면 자료·문답·리뷰·재답변을 앱을 다시 열어도 이어갈 수 있습니다. 끄면 기기에 저장한 면접 자료와 질문 기록을 지웁니다.</p>
        ${
          v.previousCount > 0
            ? `
        <div class="iv-history">
          <p class="iv-hint">이전 질문 ${v.previousCount}개를 기억하고 있습니다. 같은 자료로 연습할 때 질문이 겹치지 않도록 참고합니다.</p>
          ${button({ action: 'clear-history', label: '이전 질문 지우기', kind: 'quiet', disabled: v.busy !== '' })}
        </div>`
            : ''
        }
      </section>
      <div class="iv-actions">
        ${button({ action: 'start', label: starting ? '첫 질문 준비 중…' : '면접 시작', iconName: 'send', kind: 'primary', disabled: v.busy !== '' || !v.hasKey, busy: starting, describedBy: v.hasKey ? '' : 'iv-key-note' })}
        ${hasRestored ? button({ action: 'reset', label: '면접 자료 모두 지우기', iconName: 'repeat', kind: 'quiet', disabled: v.busy !== '' }) : ''}
      </div>
    </div>
  </div>`;
}

// One answer desk per render: the same draft field and mic serve interview and review.
function composer(v, label) {
  const recording = v.micState === 'recording';
  const micOff = v.busy !== '' || !v.hasKey;
  const permission = v.micState === 'permission';
  const micControl =
    v.micState === 'failed'
      ? button({
          action: 'retry-mic',
          label: '이 녹음 다시 전사',
          iconName: 'repeat',
          disabled: micOff,
          describedBy: 'iv-mic-note',
        })
      : button({
          action: 'record',
          label: recording ? '녹음 중지' : permission ? '권한 요청 취소' : '녹음 시작',
          iconName: recording ? 'stop' : 'mic',
          kind: recording ? 'primary' : 'secondary',
          disabled: !recording && !permission && (micOff || v.micBlocking),
          pressed: recording,
          describedBy: 'iv-mic-note',
        });
  const micNote = v.hasKey
    ? '녹음은 3분 뒤 자동으로 끝나며, 받아쓰기를 위해 OpenAI에 음성을 보냅니다. 전사된 답변을 수정하거나 직접 입력하세요.'
    : 'OpenAI API 키가 없어 녹음은 쓸 수 없습니다. 답변을 직접 입력할 수 있습니다.';
  return `
  <div class="iv-panel iv-desk">
    <label class="iv-label" for="iv-draft">${label}</label>
    <div class="iv-mic">
      ${micControl}
      ${v.micState === 'failed' ? button({ action: 'record', label: '다시 녹음', iconName: 'mic', disabled: micOff, describedBy: 'iv-mic-note' }) : ''}
      <p class="iv-mic-status${recording ? ' iv-mic-live' : ''}" role="status">${MIC_STATUS[v.micState] || ''}</p>
    </div>
    <p class="iv-hint" id="iv-mic-note">${micNote} 답변은 최대 ${ANSWER_MAX.toLocaleString('ko-KR')}자입니다.</p>
    <textarea class="iv-input iv-input-answer" id="iv-draft" data-iv-field="draft" lang="en" ${v.busy ? 'disabled ' : ''}rows="5" spellcheck="true" aria-describedby="iv-mic-note">\n${esc(v.draft)}</textarea>
  </div>`;
}

function provenance(v) {
  const school = v.mode === 'mba' ? text(v.question.school).trim() : '';
  const note = text(v.question.schoolNote).trim();
  if (!school) return v.mode === 'mba' ? '<p class="iv-source">상위권 MBA 공통 질문</p>' : '';
  return `
  <div class="iv-source">
    <p><strong>${esc(school)} 면접 방식에서 착안한 질문</strong></p>
    ${note ? `<p>${esc(note)}</p>` : ''}
  </div>`;
}

function interviewPhase(v) {
  const number = Math.min(v.turns.length, MAX_TURNS - 1) + 1;
  const isLast = number >= MAX_TURNS;
  const blocked = v.locked || !v.hasKey;
  const keyRef = v.hasKey ? '' : 'iv-key-note';
  const questionText = v.question ? text(v.question.question) : '';
  return `
  ${header(v, v.mode === 'job' ? '기업 채용 면접 연습' : 'MBA 입학 면접 연습')}
  ${keyBanner(v, 'OpenAI API 키가 없어 다음 질문, 리뷰, 녹음을 쓸 수 없습니다. 작성 중인 답변은 그대로 유지됩니다.')}
  <div class="iv-split">
    <section class="iv-col iv-ask" aria-label="현재 질문">
      <p class="iv-count">질문 ${number} / ${MAX_TURNS}</p>
      <progress class="iv-progress" max="${MAX_TURNS}" value="${number}" aria-hidden="true"></progress>
      ${
        questionText
          ? `
      <p class="iv-question" lang="en">${esc(questionText)}</p>
      ${provenance(v)}
      <div class="iv-actions">
        ${button({ action: 'speak', label: '질문 듣기', iconName: 'volume-2', disabled: v.locked })}
      </div>`
          : `<p class="iv-empty" role="status">${v.busy ? '질문을 준비하고 있습니다.' : '표시할 질문이 없습니다. 새로 시작해 주세요.'}</p>`
      }
    </section>
    <div class="iv-col">
      ${composer(v, '영어 답변')}
      ${isLast ? '<p class="iv-hint">마지막 질문입니다. 답변을 마치면 리뷰를 받으세요.</p>' : ''}
      <div class="iv-actions">
        ${isLast ? '' : button({ action: 'next', label: v.busy === 'next' ? '다음 질문 준비 중…' : '답변 제출하고 다음 질문', iconName: 'send', kind: 'primary', disabled: blocked, busy: v.busy === 'next', describedBy: keyRef })}
        ${button({ action: 'finish', label: v.busy === 'finish' ? '리뷰 작성 중…' : '면접 끝내고 리뷰 받기', iconName: 'check', kind: isLast ? 'primary' : 'secondary', disabled: blocked, busy: v.busy === 'finish', describedBy: keyRef })}
        ${button({ action: 'reset', label: '면접 자료 모두 지우기', kind: 'quiet', disabled: v.locked })}
      </div>
    </div>
  </div>`;
}

function reviewPhase(v) {
  const resetButton = button({
    action: 'reset',
    label: '면접 자료 모두 지우기',
    iconName: 'repeat',
    kind: 'quiet',
    disabled: v.locked,
  });
  if (!v.review) {
    return `
  ${header(v, '면접 리뷰')}
  <p class="iv-empty" role="status">${v.busy ? '리뷰를 작성하고 있습니다.' : '표시할 리뷰가 없습니다. 새 면접을 시작해 주세요.'}</p>
  <div class="iv-actions">${resetButton}</div>`;
  }
  const index =
    Number.isInteger(v.review.index) && v.review.index >= 0 && v.review.index < v.turns.length
      ? v.review.index
      : -1;
  const turn = index >= 0 ? v.turns[index] : null;
  const feedback = text(v.review.feedback);
  const retryTip = text(v.review.retryTip);
  return `
  ${header(v, '면접 리뷰')}
  ${keyBanner(v, 'OpenAI API 키가 없어 녹음은 쓸 수 없습니다. 새 답변은 직접 입력해 저장할 수 있습니다.')}
  <div class="iv-split">
    <div class="iv-col">
      ${
        turn
          ? `
      <section class="iv-ask" aria-labelledby="iv-picked-title">
        <h2 class="iv-count" id="iv-picked-title">가장 보완할 답변 · 질문 ${index + 1}</h2>
        <p class="iv-question iv-question-review" lang="en">${esc(text(turn.question))}</p>
      </section>`
          : ''
      }
      <section aria-labelledby="iv-feedback-title">
        <h2 class="iv-h2" id="iv-feedback-title">피드백</h2>
        <p class="iv-prose">${feedback ? esc(feedback) : '피드백 내용이 없습니다.'}</p>
      </section>
      ${
        retryTip
          ? `
      <section class="iv-tip" aria-labelledby="iv-tip-title">
        <h2 class="iv-h2" id="iv-tip-title">다시 답할 때</h2>
        <p class="iv-prose">${esc(retryTip)}</p>
      </section>`
          : ''
      }
    </div>
    <div class="iv-col">
      <div class="iv-compare">
        <section aria-labelledby="iv-old-title">
          <h2 class="iv-h2" id="iv-old-title">처음 답변</h2>
          <p class="iv-prose iv-answer" lang="en">${turn ? esc(text(turn.answer)) : ''}</p>
        </section>
        <section aria-labelledby="iv-new-title">
          <h2 class="iv-h2" id="iv-new-title">다시 말한 답변</h2>
          ${
            v.retake
              ? `<p class="iv-prose iv-answer iv-answer-new" lang="en">${esc(v.retake)}</p>`
              : '<p class="iv-hint">아직 남긴 답변이 없습니다. 아래에서 다시 말해 보세요.</p>'
          }
        </section>
      </div>
      ${composer(v, '같은 질문에 다시 답하기')}
      <div class="iv-actions">
        ${button({ action: 'save-retake', label: '재답변 남기기', iconName: 'check', kind: 'primary', disabled: v.locked })}
        ${button({ action: 'restart', label: '같은 자료로 새 면접', iconName: 'repeat', disabled: v.locked })}
        ${resetButton}
      </div>
    </div>
  </div>`;
}

export function interviewView(s) {
  const v = normalize(s);
  const body =
    v.phase === 'interview'
      ? interviewPhase(v)
      : v.phase === 'review'
        ? reviewPhase(v)
        : setupPhase(v);
  return `<section class="iv iv-phase-${v.phase}" aria-labelledby="iv-title"${v.busy ? ' aria-busy="true"' : ''}>${body}</section>`;
}
