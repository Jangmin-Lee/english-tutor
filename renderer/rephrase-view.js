import { icon } from './icons.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ESC[ch]);
}

function count(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function variantsOf(set) {
  return Array.isArray(set?.variants) ? set.variants : [];
}

// 예문 안에서 구문이 그대로 쓰인 자리를 찾아 표시한다. 활용형이라 못 찾으면 예문만 그대로 둔다.
function sentenceHtml(variant) {
  const sentence = String(variant?.sentence ?? '');
  const phrase = String(variant?.phrase ?? '').trim();
  const at = phrase ? sentence.toLowerCase().indexOf(phrase.toLowerCase()) : -1;
  if (at < 0) return esc(sentence);
  return (
    esc(sentence.slice(0, at)) +
    '<mark>' +
    esc(sentence.slice(at, at + phrase.length)) +
    '</mark>' +
    esc(sentence.slice(at + phrase.length))
  );
}

function listenButton(variant, index) {
  return (
    '<button type="button" class="rp-btn rp-btn--quiet rp-listen" data-rp="listen" data-index="' +
    index +
    '" aria-label="' +
    esc(variant?.phrase) +
    ' 예문 듣기">' +
    icon('volume-2', 18) +
    '<span>듣기</span></button>'
  );
}

/** [data-rp-matches]의 innerHTML. 컨트롤러가 검색어가 바뀔 때 목록만 다시 그린다. */
export function rephraseMatches(matches, currentId) {
  const list = Array.isArray(matches) ? matches : [];
  if (!list.length) {
    return '<p class="rp-empty">맞는 상황이 없습니다. 다른 한국어 낱말이나 영어 표현의 일부로 찾아보세요.</p>';
  }
  const items = list
    .map(set => {
      const isCurrent = String(set?.id) === String(currentId);
      const phrases = variantsOf(set)
        .map(v => String(v?.phrase ?? '').trim())
        .filter(Boolean)
        .join(', ');
      return (
        '<li><button type="button" class="rp-result" data-rp="pick" data-id="' +
        esc(set?.id) +
        '"' +
        (isCurrent ? ' aria-current="true"' : '') +
        '>' +
        '<span class="rp-result-category">' +
        esc(set?.category) +
        '</span>' +
        '<span class="rp-result-title">' +
        esc(set?.title) +
        (isCurrent ? ' <span class="rp-result-now">연습 중</span>' : '') +
        '</span>' +
        (phrases ? '<span class="rp-result-phrases" lang="en">' + esc(phrases) + '</span>' : '') +
        '</button></li>'
      );
    })
    .join('');
  return (
    '<p class="rp-count">상황 ' + list.length + '개</p><ul class="rp-results">' + items + '</ul>'
  );
}

function sceneHtml(current, query, matches, workNote) {
  return (
    '<aside class="rp-scene" aria-label="지금 연습하는 상황">' +
    '<div class="rp-slab">' +
    '<p class="rp-category">' +
    esc(current.category) +
    '</p>' +
    '<h2 class="rp-title">' +
    esc(current.title) +
    '</h2>' +
    '<p class="rp-situation">' +
    esc(current.situation) +
    '</p>' +
    '</div>' +
    `<details class="rp-personal" ${workNote ? 'open' : ''}><summary>내가 한 일로 바꿔 연습하기</summary>
      <label class="rp-label" for="rp-work-note">네 표현으로 설명할 내 업무</label>
      <textarea id="rp-work-note" class="rp-input" data-rp="work-note" maxlength="400" rows="2"
        placeholder="예: 세 지점의 매출표를 한 파일로 모았다.">${esc(workNote)}</textarea></details>` +
    '<details class="rp-picker" data-rp-picker>' +
    '<summary>' +
    icon('search', 18) +
    '<span>다른 상황 고르기</span>' +
    '<span class="rp-picker-chevron">' +
    icon('chevron-down', 18) +
    '</span></summary>' +
    '<div class="rp-picker-body">' +
    '<label class="rp-label" for="rp-query">상황 찾기</label>' +
    '<input class="rp-input" id="rp-query" type="search" data-rp="query" value="' +
    esc(query) +
    '" placeholder="예: 일정 지연, follow up" autocomplete="off" spellcheck="false" aria-describedby="rp-query-hint">' +
    '<p class="rp-hint" id="rp-query-hint">한국어 상황 이름이나 영어 표현으로 찾을 수 있습니다.</p>' +
    '<div class="rp-matches" data-rp-matches>' +
    rephraseMatches(matches, current.id) +
    '</div>' +
    '</div>' +
    '</details>' +
    '</aside>'
  );
}

function compareHtml(variants) {
  const rows = variants
    .map(
      (v, i) =>
        '<li class="rp-variant">' +
        '<h3 class="rp-phrase" lang="en">' +
        esc(v?.phrase) +
        '</h3>' +
        '<p class="rp-cue">' +
        esc(v?.cue) +
        '</p>' +
        '<p class="rp-sentence" lang="en">' +
        sentenceHtml(v) +
        '</p>' +
        listenButton(v, i) +
        '</li>',
    )
    .join('');
  return (
    '<section class="rp-stage rp-stage--compare" aria-labelledby="rp-stage-title">' +
    '<h2 class="rp-stage-title" id="rp-stage-title">같은 사실, ' +
    variants.length +
    '가지 표현</h2>' +
    '<p class="rp-stage-lead">표현마다 무엇이 강조되는지 견주어 읽어 보세요.</p>' +
    '<ul class="rp-variants">' +
    rows +
    '</ul>' +
    '<div class="rp-bar">' +
    '<button type="button" class="rp-btn rp-btn--primary" data-rp="start">가리고 말하기</button>' +
    '<p class="rp-bar-note">예문을 가리고, 강조점만 보며 하나씩 말해 봅니다.</p>' +
    '</div>' +
    '</section>'
  );
}

function recallHtml(variants, progress) {
  const total = variants.length;
  const index = Math.min(Math.max(count(progress.index), 0), Math.max(total - 1, 0));
  const variant = variants[index] || {};
  const revealed = Boolean(progress.revealed);
  const isLast = index >= total - 1;
  const answer = Array.isArray(progress.answers) ? progress.answers[index] : '';
  const coverPreviousAnswer = Boolean(answer) && !revealed;

  const steps = variants
    .map(
      (_, i) =>
        '<span class="rp-step' +
        (i < index ? ' is-past' : i === index ? ' is-now' : '') +
        '"></span>',
    )
    .join('');

  const plate = revealed
    ? '<div class="rp-plate rp-plate--open">' +
      '<p class="rp-phrase" lang="en">' +
      esc(variant.phrase) +
      '</p>' +
      '<p class="rp-sentence" lang="en">' +
      sentenceHtml(variant) +
      '</p>' +
      listenButton(variant, index) +
      '</div>'
    : '<div class="rp-plate rp-plate--covered">' +
      '<p>이 상황이나 내가 한 일을 영어 한 문장으로 말해 보세요.</p>' +
      '</div>';

  const actions = revealed
    ? '<button type="button" class="rp-btn rp-btn--primary" data-rp="advance">' +
      (isLast ? '이 상황 마치기' : '다음 표현으로') +
      '</button>' +
      '<button type="button" class="rp-btn rp-btn--secondary" data-rp="again">다시 가리고 말하기</button>'
    : '<button type="button" class="rp-btn rp-btn--primary" data-rp="reveal">예문 확인하기</button>';

  return (
    '<section class="rp-stage rp-stage--recall" aria-labelledby="rp-stage-title">' +
    '<div class="rp-progress">' +
    '<p class="rp-progress-text"><span class="rp-sr">진행 </span><strong>' +
    (index + 1) +
    '</strong> / ' +
    total +
    '</p>' +
    '<div class="rp-steps" aria-hidden="true">' +
    steps +
    '</div>' +
    '<button type="button" class="rp-btn rp-btn--quiet" data-rp="compare">' +
    icon('arrow-left', 18) +
    '<span>표현 비교로 돌아가기</span></button>' +
    '</div>' +
    '<h2 class="rp-stage-title" id="rp-stage-title">이 강조점을 살려 영어로 말해 보세요</h2>' +
    '<p class="rp-cue rp-cue--lead">' +
    esc(variant.cue) +
    '</p>' +
    plate +
    '<div class="rp-recorder" data-rp-recorder></div>' +
    (coverPreviousAnswer
      ? '<details class="rp-prior"><summary>적어 둔 내 문장 보기</summary>'
      : '') +
    '<div class="rp-field">' +
    '<label class="rp-label" for="rp-answer">내 업무로 말한 문장 (선택)</label>' +
    '<textarea class="rp-input rp-textarea" id="rp-answer" data-rp="answer" maxlength="800" rows="3" aria-describedby="rp-answer-hint">' +
    esc(answer) +
    '</textarea>' +
    '<p class="rp-hint" id="rp-answer-hint">적은 문장은 이 기기에 저장돼요.</p>' +
    '</div>' +
    (coverPreviousAnswer ? '</details>' : '') +
    '<div class="rp-actions">' +
    actions +
    '</div>' +
    '</section>'
  );
}

function doneHtml(variants, progress) {
  const answers = Array.isArray(progress.answers) ? progress.answers : [];
  let hasNotes = false;
  const rows = variants
    .map((v, i) => {
      const mine = String(answers[i] ?? '').trim();
      if (mine) hasNotes = true;
      return (
        '<li class="rp-variant">' +
        '<h3 class="rp-phrase" lang="en">' +
        esc(v?.phrase) +
        '</h3>' +
        '<p class="rp-cue">' +
        esc(v?.cue) +
        '</p>' +
        '<p class="rp-sentence" lang="en">' +
        sentenceHtml(v) +
        '</p>' +
        (mine
          ? '<div class="rp-mine"><p class="rp-mine-label">내가 적은 문장</p><p class="rp-mine-text">' +
            esc(mine) +
            '</p></div>'
          : '') +
        '</li>'
      );
    })
    .join('');
  return (
    '<section class="rp-stage rp-stage--done" aria-labelledby="rp-stage-title">' +
    '<h2 class="rp-stage-title" id="rp-stage-title">' +
    variants.length +
    '가지 표현을 연습했어요</h2>' +
    '<p class="rp-stage-lead">같은 상황에서 표현마다 달라진 강조점을 다시 훑어보세요.</p>' +
    '<div class="rp-actions">' +
    '<button type="button" class="rp-btn rp-btn--primary" data-rp="next">다음 업무 상황</button>' +
    '<button type="button" class="rp-btn rp-btn--secondary" data-rp="restart">같은 상황 다시 연습</button>' +
    '</div>' +
    (hasNotes ? '<p class="rp-hint">다시 연습해도 적어 둔 문장은 그대로 남습니다.</p>' : '') +
    '<ul class="rp-variants">' +
    rows +
    '</ul>' +
    '</section>'
  );
}

export function rephraseView({
  sets,
  current,
  progress,
  completed,
  totalPhrases,
  query,
  matches,
} = {}) {
  const allSets = Array.isArray(sets) ? sets : [];
  const set = current || allSets[0];
  const state = progress || {};
  const stage = state.stage === 'recall' || state.stage === 'done' ? state.stage : 'compare';

  const head =
    '<header class="rp-head">' +
    '<h1 class="rp-h1">업무 바꿔 말하기</h1>' +
    '<p class="rp-purpose">내가 한 일을 떠올리고, 강조하고 싶은 점을 바꿔 영어로 설명해 보세요.</p>' +
    '<p class="rp-tally">상황 ' +
    allSets.length +
    '개, 표현 ' +
    count(totalPhrases) +
    '개 가운데 <strong>상황 ' +
    count(completed) +
    '개</strong>를 마쳤습니다.</p>' +
    '</header>';

  if (!set) {
    return (
      '<div class="rp-page">' +
      head +
      '<p class="rp-empty">연습할 상황을 아직 불러오지 못했습니다. 잠시 뒤 이 화면을 다시 열어 주세요.</p>' +
      '</div>'
    );
  }

  const variants = variantsOf(set);
  const body =
    stage === 'recall'
      ? recallHtml(variants, state)
      : stage === 'done'
        ? doneHtml(variants, state)
        : compareHtml(variants);

  return (
    '<div class="rp-page rp-page--' +
    stage +
    '">' +
    head +
    '<div class="rp-body">' +
    sceneHtml(set, query, matches, state.workNote) +
    body +
    '</div>' +
    '</div>'
  );
}
