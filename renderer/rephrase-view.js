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

/* ---- 상황 목록 ----------------------------------------------------------- */

const STEP_NAMES = ['첫 번째', '두 번째', '세 번째', '네 번째'];

function hasNotes(round) {
  if (String(round?.workNote ?? '').trim()) return true;
  return Array.isArray(round?.answers) && round.answers.some(a => String(a ?? '').trim());
}

// 목록에는 상황의 첫 문장(무슨 일이 있었는지)만 보인다. 뒤따르는 지시문은 연습 화면에서 읽는다.
function firstSentence(text) {
  const value = String(text ?? '').trim();
  const hit = value.match(/^[\s\S]*?[.!?](?=\s|$)/);
  return hit ? hit[0] : value;
}

// 말하던 중(recall)이 가장 먼저다. 예전에 마친 상황이라도 지금 이어 갈 자리를 보여 준다.
// 내용 없는 compare 기록은 예전 버전이 자동으로 만든 것이라 진행 중으로 치지 않는다.
function rowState(round, isCompleted) {
  if (round?.stage === 'recall') {
    return (
      '<span class="rp-result-state rp-result-state--recall">' +
      (STEP_NAMES[round.index] ?? STEP_NAMES[0]) +
      ' 표현 이어서</span>'
    );
  }
  if (isCompleted || round?.stage === 'done') {
    return (
      '<span class="rp-result-state rp-result-state--done">' +
      icon('check', 14) +
      '연습 완료</span>'
    );
  }
  if (round?.stage === 'compare' && hasNotes(round)) {
    return '<span class="rp-result-state">적어 둔 메모 있음</span>';
  }
  return '';
}

function emptyMatches(query, category, elsewhere) {
  let status;
  let detail = '';
  let action = '';
  if (category && elsewhere > 0) {
    status = '‘' + esc(category) + '’ 분야에는 맞는 상황이 없어요.';
    detail = query
      ? '‘' + esc(query) + '’에 맞는 상황이 다른 분야에 ' + elsewhere + '개 있어요.'
      : '다른 분야에는 상황이 ' + elsewhere + '개 있어요.';
    action =
      '<button type="button" class="rp-btn rp-btn--secondary" data-rp="widen">모든 분야에서 찾기</button>';
  } else if (query || category) {
    status = query ? '‘' + esc(query) + '’에 맞는 상황이 없어요.' : '이 분야에는 상황이 없어요.';
    detail = query ? '더 짧은 낱말이나 다른 업무 낱말로 찾아보세요. 예: 보고, 일정, 회의' : '';
    action =
      '<button type="button" class="rp-btn rp-btn--secondary" data-rp="clear">검색 조건 지우기</button>';
  } else {
    status = '연습할 상황을 아직 불러오지 못했습니다.';
    detail = '잠시 뒤 이 화면을 다시 열어 주세요.';
  }
  return (
    '<div class="rp-none">' +
    '<p class="rp-none-title">' +
    status +
    '</p>' +
    (detail ? '<p class="rp-none-detail">' + detail + '</p>' : '') +
    action +
    '</div>'
  );
}

/**
 * [data-rp-matches]의 innerHTML. 검색어·분야·더 보기가 바뀔 때 컨트롤러가 이 부분만 다시 그린다.
 * matches는 걸러진 전체 배열이고, 화면에는 limit개까지만 그린다.
 */
export function rephraseMatches({
  query,
  category,
  matches,
  allCount,
  limit,
  rounds,
  completed,
} = {}) {
  const list = Array.isArray(matches) ? matches : [];
  const q = String(query ?? '').trim();
  const cat = String(category ?? '');
  const total = list.length;
  if (!total) return emptyMatches(q, cat, count(allCount));

  const cap = count(limit);
  const shown = cap ? Math.min(cap, total) : total;
  const done = new Set((Array.isArray(completed) ? completed : []).map(id => String(id)));

  const rows = list
    .slice(0, shown)
    .map(set => {
      const id = String(set?.id ?? '');
      const state = rowState(rounds?.[id], done.has(id));
      // 분야를 이미 골랐으면 줄마다 같은 분야 이름을 되풀이하지 않는다.
      const categoryTag =
        !cat && set?.category
          ? '<span class="rp-result-category">' + esc(set.category) + '</span>'
          : '';
      const preview = firstSentence(set?.situation);
      return (
        '<li><button type="button" class="rp-result" data-rp="pick" data-id="' +
        esc(id) +
        '">' +
        '<span class="rp-result-title">' +
        esc(set?.title) +
        '</span> ' +
        (preview ? '<span class="rp-result-preview">' + esc(preview) + '</span> ' : '') +
        (categoryTag || state
          ? '<span class="rp-result-meta">' + categoryTag + ' ' + state + '</span>'
          : '') +
        '<span class="rp-result-go">' +
        icon('chevron-right', 18) +
        '</span>' +
        '</button></li>'
      );
    })
    .join('');

  const more =
    shown < total
      ? '<div class="rp-more">' +
        '<button type="button" class="rp-btn rp-btn--secondary" data-rp="more">상황 더 보기</button>' +
        '<p class="rp-more-note">' +
        (total - shown) +
        '개 남음</p>' +
        '</div>'
      : '';

  return '<ul class="rp-results">' + rows + '</ul>' + more;
}

export function rephraseCountLabel(query, total) {
  return (query.trim() ? '검색 결과 ' : '상황 ') + total + '개';
}

/** 첫 화면: 검색과 분야로 업무 상황을 찾는 전체 페이지 목록. */
export function rephraseLibrary({
  query = '',
  category,
  categories,
  matches = [],
  allCount,
  limit,
  rounds,
  completed,
} = {}) {
  const cat = String(category ?? '');
  const cats = Array.isArray(categories) ? categories : [];
  const filters = cats
    .map(c => {
      const name = String(c?.name ?? '');
      return (
        '<button type="button" class="rp-filter" data-rp="category" data-rp-category="' +
        esc(name) +
        '" aria-pressed="' +
        (name === cat ? 'true' : 'false') +
        '"><span class="rp-filter-name">' +
        (name ? esc(name) : '전체') +
        '</span> <span class="rp-filter-count">' +
        count(c?.count) +
        '<span class="rp-sr">개</span></span></button>'
      );
    })
    .join('');

  return (
    '<div class="rp-page rp-page--library">' +
    '<header class="rp-head">' +
    '<h1 class="rp-h1" id="rp-library-title">어떤 일을 영어로 설명하고 싶으세요?</h1>' +
    '<p class="rp-tally">내가 한 일과 가까운 상황을 골라 네 가지 영어 표현으로 말해 보세요.</p>' +
    '<div class="rp-search">' +
    '<label class="rp-sr" for="rp-query">업무 상황 검색</label>' +
    icon('search', 20) +
    '<input class="rp-input" id="rp-query" type="search" data-rp="query" value="' +
    esc(query) +
    '" placeholder="보고서 취합, escalate 등으로 검색" autocomplete="off" spellcheck="false">' +
    '</div>' +
    '</header>' +
    '<div class="rp-library">' +
    (filters
      ? '<div class="rp-filters" role="group" aria-label="분야">' + filters + '</div>'
      : '') +
    '<div class="rp-matches"><p class="rp-count" data-rp-status role="status" aria-atomic="true">' +
    rephraseCountLabel(query, matches.length) +
    '</p><div data-rp-matches>' +
    rephraseMatches({ query, category, matches, allCount, limit, rounds, completed }) +
    '</div></div>' +
    '</div>' +
    '</div>'
  );
}

/* ---- 연습 화면 ----------------------------------------------------------- */

function sceneHtml(current, workNote) {
  return (
    '<aside class="rp-scene" aria-label="지금 연습하는 상황">' +
    '<div class="rp-slab">' +
    '<p class="rp-category">' +
    esc(current.category) +
    '</p>' +
    '<h1 class="rp-title">' +
    esc(current.title) +
    '</h1>' +
    '<p class="rp-situation">' +
    esc(current.situation) +
    '</p>' +
    '</div>' +
    `<details class="rp-personal" ${workNote ? 'open' : ''}><summary>내가 한 일로 바꿔 연습하기</summary>
      <label class="rp-label" for="rp-work-note">네 표현으로 설명할 내 업무</label>
      <textarea id="rp-work-note" class="rp-input" data-rp="work-note" maxlength="400" rows="2"
        placeholder="예: 세 지점의 매출표를 한 파일로 모았다.">${esc(workNote)}</textarea></details>` +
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

function doneHtml(variants, progress, nextTitle) {
  const answers = Array.isArray(progress.answers) ? progress.answers : [];
  const next = String(nextTitle ?? '').trim();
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
    '<button type="button" class="rp-btn rp-btn--primary rp-btn--next" data-rp="next">' +
    (next ? '다음 상황: ' + esc(next) : '다음 업무 상황') +
    '</button>' +
    '<button type="button" class="rp-btn rp-btn--secondary" data-rp="restart">같은 상황 다시 연습</button>' +
    '</div>' +
    (hasNotes ? '<p class="rp-hint">다시 연습해도 적어 둔 문장은 그대로 남습니다.</p>' : '') +
    '<ul class="rp-variants">' +
    rows +
    '</ul>' +
    '</section>'
  );
}

export function rephraseView({ sets, current, progress, completed, totalPhrases, nextTitle } = {}) {
  const allSets = Array.isArray(sets) ? sets : [];
  const set = current || allSets[0];
  const state = progress || {};
  const stage = state.stage === 'recall' || state.stage === 'done' ? state.stage : 'compare';
  const doneCount = Array.isArray(completed) ? completed.length : count(completed);

  // 비교·말하기·마침 화면이 같은 자리에서 같은 이름으로 목록에 돌아간다.
  const head =
    '<header class="rp-head rp-head--practice">' +
    '<button type="button" class="rp-browse" data-rp="browse">' +
    icon('chevron-left', 18) +
    '<span>상황 목록</span></button>' +
    (allSets.length
      ? '<p class="rp-tally">상황 ' +
        allSets.length +
        '개, 표현 ' +
        count(totalPhrases) +
        '개 가운데 <strong>상황 ' +
        doneCount +
        '개</strong>를 마쳤습니다.</p>'
      : '') +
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
        ? doneHtml(variants, state, nextTitle)
        : compareHtml(variants);

  return (
    '<div class="rp-page rp-page--' +
    stage +
    '">' +
    head +
    '<div class="rp-body">' +
    sceneHtml(set, state.workNote) +
    body +
    '</div>' +
    '</div>'
  );
}
