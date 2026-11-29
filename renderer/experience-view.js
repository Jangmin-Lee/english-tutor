const TRACK_IDS = ['mba', 'pm', 'fde'];
const TRACK_NAMES = { mba: 'MBA', pm: 'PM', fde: 'FDE' };
const SOURCES = [
  ['self', '직접 썼어요'],
  ['assisted', 'AI나 다른 사람의 도움을 받았어요'],
  ['unknown', '잘 모르겠어요'],
];
const STAGE_TITLES = {
  draft: '첫 번째 답 쓰기',
  feedback: '첫 번째 답과 피드백',
  transfer: '바뀐 조건으로 다시 쓰기',
  done: '두 번의 답 나란히 보기',
};
const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ESCAPES[ch]);
}

function button(action, label, { kind = 'plain', disabled = false, hint = '' } = {}) {
  const described = hint ? ` aria-describedby="${hint}"` : '';
  return `<button type="button" class="ew-btn ew-btn--${kind}" data-ew-action="${action}"${described}${disabled ? ' disabled' : ''}>${label}</button>`;
}

function textarea(field, value, attrs) {
  return `<textarea class="ew-input ew-input--${field}" id="ew-${field}" data-ew-field="${field}" aria-describedby="ew-${field}-hint" ${attrs}>\n${esc(value)}</textarea>`;
}

function trackSwitch(vm) {
  const locked = vm.busy || vm.confirmReset;
  const known = Array.isArray(vm.tracks) ? vm.tracks : [];
  const buttons = TRACK_IDS.map(id => {
    const track = known.find(item => item && item.id === id) || {};
    const status = track.status ? `<span class="ew-track__status">${esc(track.status)}</span>` : '';
    return `<button type="button" class="ew-track" data-ew-track="${id}" aria-pressed="${vm.track === id}"${locked ? ' disabled' : ''}>
      <span class="ew-track__label">${esc(track.label || TRACK_NAMES[id])}</span>${status}
    </button>`;
  }).join('');
  return `<div class="ew-tracks" role="group" aria-label="역할 트랙">${buttons}</div>`;
}

function notice(vm) {
  const busy = vm.busy ? '<p class="ew-status" role="status">피드백을 준비하고 있어요.</p>' : '';
  if (!vm.error) return busy;
  return `${busy}<div class="ew-alert" role="alert"><p class="ew-text">${esc(vm.error)}</p></div>`;
}

function setupStage(vm) {
  const source = SOURCES.some(([id]) => id === vm.source) ? vm.source : 'unknown';
  const options = SOURCES.map(
    ([id, label]) => `<option value="${id}"${id === source ? ' selected' : ''}>${label}</option>`,
  ).join('');
  return `<div class="ew-body">
    <div class="ew-field">
      <label class="ew-label" for="ew-experience">일하면서 겪은 경험 하나</label>
      <p class="ew-hint" id="ew-experience-hint">회사명, 사람 이름, 고객사, 정확한 수치는 바꾸거나 빼고 적어 주세요. 몇 문장이면 충분합니다.</p>
      ${textarea('experience', vm.experience, 'maxlength="4000" rows="6"' + (vm.busy ? ' readonly' : ''))}
    </div>
    <div class="ew-field">
      <label class="ew-label" for="ew-source">이 경험 글을 쓴 방법</label>
      <select class="ew-input ew-select" id="ew-source" data-ew-field="source"${vm.busy ? ' disabled' : ''}>${options}</select>
    </div>
    <p class="ew-note">경험과 답변은 이 기기에 보관합니다. AI 피드백을 직접 요청할 때만 OpenAI로 전송합니다.</p>
    ${notice(vm)}
    ${button('start', '이 경험으로 시작', { kind: 'primary', disabled: vm.busy })}
  </div>`;
}

function feedbackChoices(vm) {
  const aiNote = vm.hasKey
    ? '선택하면 내 경험과 질문, 영어 답변을 OpenAI에 보내요. API 사용료가 발생해요.'
    : '설정에서 API 키를 연결하면 내 경험과 질문, 영어 답변을 OpenAI에 보내 피드백을 받을 수 있어요. API 사용료가 발생해요.';
  return `<div class="ew-choices">
    <div class="ew-field">
      ${button('local', '기기 내 피드백 받기', { kind: 'primary', disabled: vm.busy, hint: 'ew-local-hint' })}
      <p class="ew-hint" id="ew-local-hint">내 기기에서 표현과 판단 근거를 점검해요. 키 없이 바로 쓸 수 있어요.</p>
    </div>
    <div class="ew-field">
      ${button(vm.canRetry ? 'retry' : 'ai', vm.canRetry ? 'AI 피드백 다시 요청' : 'AI 피드백 받기', { disabled: vm.busy || !vm.hasKey, hint: 'ew-ai-hint' })}
      <p class="ew-hint" id="ew-ai-hint">${aiNote}</p>
    </div>
  </div>`;
}

function conditionNote(condition) {
  return `<p class="ew-condition"><span class="ew-condition__label">바뀐 조건</span>${esc(condition)}</p>`;
}

function writingStage(vm) {
  return `<div class="ew-desk">
    <div class="ew-brief">
      <h2 class="ew-stage">${STAGE_TITLES[vm.stage]}</h2>
      ${vm.stage === 'transfer' ? conditionNote(vm.condition) : ''}
      <p class="ew-prompt" lang="en">${esc(vm.prompt)}</p>
    </div>
    <aside class="ew-context" aria-label="내 경험" tabindex="0">
      <h3 class="ew-context__title">내 경험</h3>
      <p class="ew-text">${esc(vm.experience)}</p>
    </aside>
    <div class="ew-sheet">
      <label class="ew-label" for="ew-draft">영어 답변</label>
      <p class="ew-hint" id="ew-draft-hint">먼저 5분을 목표로, AI 없이 써 보세요.</p>
      ${textarea('draft', vm.draft, 'maxlength="6000" rows="7" lang="en" spellcheck="false"' + (vm.busy ? ' readonly' : ''))}
      ${notice(vm)}
      ${feedbackChoices(vm)}
    </div>
  </div>`;
}

function modeLabel(mode) {
  if (mode === 'local') return '기기 내 피드백';
  if (mode === 'ai') return 'AI 피드백 (OpenAI)';
  return esc(mode);
}

function feedbackBlock(feedback) {
  if (!feedback) return '<p class="ew-hint">표시할 피드백이 없습니다.</p>';
  return `<dl class="ew-feedback">
    <dt>피드백 방식</dt><dd>${modeLabel(feedback.mode)}</dd>
    <dt>영어 표현</dt><dd>${esc(feedback.language)}</dd>
    <dt>논리 전개</dt><dd>${esc(feedback.reasoning)}</dd>
  </dl>`;
}

function answerBlock(title, answer, feedback, extra = '') {
  return `<article class="ew-result">
    <h3 class="ew-result__title">${title}</h3>
    ${extra}
    <p class="ew-answer" lang="en">${esc(answer)}</p>
    ${feedbackBlock(feedback)}
  </article>`;
}

function feedbackStage(vm) {
  const next = vm.ready
    ? button('transfer', '바뀐 조건으로 다시 쓰기', { kind: 'primary', disabled: vm.busy })
    : `<p class="ew-note">다음 연습은 <strong>${esc(vm.dueLabel)}</strong>부터 열려요. 같은 경험으로 바뀐 조건에 답해 보세요.</p>`;
  return `<div class="ew-body">
    <h2 class="ew-stage">${STAGE_TITLES.feedback}</h2>
    ${next}
    ${notice(vm)}
    <p class="ew-prompt" lang="en">${esc(vm.prompt)}</p>
    ${answerBlock('제출한 첫 번째 답', vm.firstAnswer, vm.firstFeedback)}
  </div>`;
}

function doneStage(vm) {
  return `<div class="ew-body">
    <h2 class="ew-stage">${STAGE_TITLES.done}</h2>
    ${notice(vm)}
    <div class="ew-pair">
      ${answerBlock('첫 번째 답', vm.firstAnswer, vm.firstFeedback, `<p class="ew-prompt" lang="en">${esc(vm.prompt)}</p>`)}
      ${answerBlock('조건을 바꿔 쓴 두 번째 답', vm.secondAnswer, vm.secondFeedback, conditionNote(vm.condition) + `<p class="ew-prompt" lang="en">${esc(vm.transferPrompt)}</p>`)}
    </div>
    <p class="ew-note">이 트랙의 두 답은 여기에 그대로 남아 있습니다. 다른 트랙을 고르면 같은 경험으로 새 질문에 답할 수 있습니다.</p>
  </div>`;
}

function resetZone(vm) {
  if (vm.confirmReset) {
    return `<div class="ew-reset ew-reset--confirm" role="group" aria-labelledby="ew-reset-title">
      <h2 class="ew-label" id="ew-reset-title">새 경험으로 바꿀까요?</h2>
      <p>지금 경험과 세 트랙의 답변, 피드백을 모두 지웁니다. 지운 내용은 되돌릴 수 없습니다.</p>
      <div class="ew-row">
        ${button('confirm-reset', '모두 지우고 새 경험 쓰기', { kind: 'danger', disabled: vm.busy })}
        ${button('cancel-reset', '취소', { disabled: vm.busy })}
      </div>
    </div>`;
  }
  if (vm.stage === 'setup') return '';
  return `<div class="ew-reset">${button('reset', '새 경험으로 바꾸기', { kind: 'link', disabled: vm.busy })}</div>`;
}

function stageBody(vm) {
  switch (vm.stage) {
    case 'draft':
    case 'transfer':
      return writingStage(vm);
    case 'feedback':
      return feedbackStage(vm);
    case 'done':
      return doneStage(vm);
    default:
      return setupStage(vm);
  }
}

export function experienceView(vm) {
  const view = vm || {};
  const lede = STAGE_TITLES[view.stage]
    ? ''
    : '<p class="ew-lede">익명으로 적은 내 경험 하나로 역할에 맞는 영어 답변을 쓰고, 피드백을 받은 뒤 다음 날 바뀐 조건에서 다시 씁니다.</p>';
  return `<section class="ew" aria-labelledby="ew-title" aria-busy="${Boolean(view.busy)}">
    <header class="ew-head">
      <h1 class="ew-title" id="ew-title" tabindex="-1">내 경험 쓰기</h1>
      ${lede}
    </header>
    ${trackSwitch(view)}
    ${view.confirmReset ? notice(view) : stageBody(view)}
    ${resetZone(view)}
  </section>`;
}
