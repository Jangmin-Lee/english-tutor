// Cadence · CAD-005/03 — Speaking/Writing control and IELTS-criteria results.
// Pure functions returning safe HTML strings. No DOM access, no dependencies.
// Click handling (data-act, data-rubric-source) is owned by the Lead.

const VERSION = 'ielts-practice-v1';
const TEXT_LIMIT = 500;

const MODES = {
  speaking: {
    ko: '말하기',
    en: 'Speaking',
    criteria: [
      {
        id: 'fluency',
        ko: '유창성과 일관성',
        en: 'Fluency and Coherence',
        check: '긴 멈춤이나 되풀이 없이, 순서가 드러나게 이어서 말했나요?',
      },
      {
        id: 'lexical',
        ko: '어휘력',
        en: 'Lexical Resource',
        check: '진행 상황, 일정, 리스크를 정확한 표현으로 말했나요?',
      },
      {
        id: 'grammar',
        ko: '문법의 다양성과 정확성',
        en: 'Grammatical Range and Accuracy',
        check: '시제를 맞추고, 짧은 문장만이 아니라 여러 문장 구조를 썼나요?',
      },
      {
        id: 'pronunciation',
        ko: '발음',
        en: 'Pronunciation',
        check: '핵심 단어의 강세와 끝소리가 또렷하게 들렸나요?',
      },
    ],
  },
  writing: {
    ko: '쓰기',
    en: 'Writing',
    criteria: [
      {
        id: 'task',
        ko: '과제 달성도',
        en: 'Task Achievement',
        check: '요청받은 내용(진행 상황, 다음 단계)을 빠짐없이 담았나요?',
      },
      {
        id: 'cohesion',
        ko: '일관성과 응집성',
        en: 'Coherence and Cohesion',
        check: '문장과 문단이 연결어로 자연스럽게 이어지나요?',
      },
      {
        id: 'lexical',
        ko: '어휘력',
        en: 'Lexical Resource',
        check: '같은 단어를 되풀이하지 않고 정확한 업무 표현을 썼나요?',
      },
      {
        id: 'grammar',
        ko: '문법의 다양성과 정확성',
        en: 'Grammatical Range and Accuracy',
        check: '시제, 관사, 수 일치를 확인하고 여러 문장 구조를 썼나요?',
      },
    ],
  },
};

const ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

/** Escape any value for use in HTML text or a quoted attribute. */
function escapeHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"'`]/g, ch => ESCAPES[ch]);
}

/** 'writing' stays writing; anything else falls back to speaking. */
function normalizeMode(mode) {
  return mode === 'writing' ? 'writing' : 'speaking';
}

/**
 * Normalise a band to the IELTS scale: 1–9 in half steps.
 * Anything missing, non-numeric or outside the scale is null — never 0.
 */
function normalizeBand(value) {
  return typeof value === 'number' && value >= 1 && value <= 9 && Number.isInteger(value * 2)
    ? value
    : null;
}

function cleanText(value) {
  if (typeof value !== 'string') return '';
  const flat = value
    .replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const chars = Array.from(flat);
  return chars.length > TEXT_LIMIT ? `${chars.slice(0, TEXT_LIMIT).join('').trimEnd()}…` : flat;
}

function isUsable(rubric) {
  return (
    Boolean(rubric) &&
    typeof rubric === 'object' &&
    !Array.isArray(rubric) &&
    rubric.version === VERSION
  );
}

function sourceButton(key) {
  return (
    `<button type="button" class="rb-source" data-rubric-source="${key}">` +
    `공식 IELTS ${MODES[key].en} 밴드 기준표 PDF 열기</button>`
  );
}

/**
 * Speaking / Writing switch.
 * @param {'speaking'|'writing'} mode current skill
 * @param {boolean} [disabled=false] lock both buttons (e.g. while recording or grading)
 * @returns {string} HTML
 */
export function modePicker(mode, disabled = false) {
  const current = normalizeMode(mode);
  const locked = disabled === true;
  const button = key =>
    `<button type="button" class="rb-mode__btn" data-act="mode-${key}" ` +
    `aria-pressed="${key === current ? 'true' : 'false'}"${locked ? ' disabled' : ''}>` +
    `${MODES[key].en} · ${MODES[key].ko}</button>`;

  return (
    `<div class="rb-mode" role="group" aria-label="연습 유형" data-mode="${current}"${locked ? ' data-locked="true"' : ''}>` +
    `<p class="rb-mode__label">연습 유형 <strong class="rb-mode__now">현재 ${MODES[current].ko}</strong></p>` +
    `<div class="rb-mode__seg">${button('speaking')}${button('writing')}</div>` +
    `</div>`
  );
}

function criterionItem(def, entry) {
  const band = entry.band;
  const scored = band !== null;
  const bandHtml = scored
    ? `<span class="rb-band"><span class="rb-sr">밴드 </span>${band}</span>`
    : `<span class="rb-band rb-band--none">미평가</span>`;
  const rows =
    (entry.evidence
      ? `<div class="rb-row rb-row--why"><dt>근거</dt><dd>${escapeHtml(entry.evidence)}</dd></div>`
      : '') +
    (entry.tip
      ? `<div class="rb-row rb-row--tip"><dt>다음 연습</dt><dd>${escapeHtml(entry.tip)}</dd></div>`
      : '');

  return (
    `<li class="rb-item${scored ? '' : ' rb-item--none'}" data-criterion="${def.id}">` +
    `<div class="rb-item__head">` +
    `<h4 class="rb-item__name">${def.ko}<span class="rb-item__en" lang="en">${def.en}</span></h4>` +
    bandHtml +
    `</div>` +
    (rows ? `<dl class="rb-item__body">${rows}</dl>` : '') +
    `</li>`
  );
}

function selfCheck(key) {
  const def = MODES[key];
  const items = def.criteria
    .map(
      c =>
        `<li class="rb-item rb-item--self" data-criterion="${c.id}">` +
        `<div class="rb-item__head">` +
        `<h4 class="rb-item__name">${c.ko}<span class="rb-item__en" lang="en">${c.en}</span></h4>` +
        `</div>` +
        `<p class="rb-item__check">${c.check}</p>` +
        `</li>`,
    )
    .join('');

  return (
    `<section class="rb-scores rb-scores--self" data-mode="${key}" data-state="self" lang="ko" ` +
    `aria-label="${def.ko} 자기 점검">` +
    `<header class="rb-head">` +
    `<div class="rb-head__main">` +
    `<h3 class="rb-title">자기 점검</h3>` +
    `<p class="rb-criteria-source"><span lang="en">IELTS ${def.en}</span> 기준 · ${def.ko}</p>` +
    `<p class="rb-explain">AI 평가에 연결되지 않아 밴드를 추정하지 않았습니다. 아래 기준으로 방금 답변을 직접 점검해 보세요.</p>` +
    `</div>` +
    `</header>` +
    `<ul class="rb-list">${items}</ul>` +
    `<footer class="rb-foot">${sourceButton(key)}</footer>` +
    `</section>`
  );
}

/**
 * IELTS-criteria result block. Standalone: usable on the review screen and in history.
 * @param {'speaking'|'writing'} mode fallback skill when the rubric carries none
 * @param {object|null} rubric {version, mode, overall, criteria:[{id, band, evidence, tip}]}
 * @returns {string} HTML
 */
export function rubricScores(mode, rubric) {
  if (!isUsable(rubric)) return selfCheck(normalizeMode(mode));

  // A persisted rubric knows which skill it graded; trust it over the caller's current mode.
  const key =
    rubric.mode === 'speaking' || rubric.mode === 'writing' ? rubric.mode : normalizeMode(mode);
  const def = MODES[key];

  const byId = new Map();
  if (Array.isArray(rubric.criteria)) {
    for (const raw of rubric.criteria) {
      if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || byId.has(raw.id))
        continue;
      byId.set(raw.id, raw);
    }
  }

  const entries = def.criteria.map(c => {
    const raw = byId.get(c.id);
    return {
      def: c,
      band: Number.isInteger(raw?.band) ? normalizeBand(raw.band) : null,
      evidence: raw ? cleanText(raw.evidence) : '',
      tip: raw ? cleanText(raw.tip) : '',
    };
  });

  const unscored = entries.filter(e => e.band === null).map(e => e.def.ko);
  const overall = normalizeBand(rubric.overall);
  // An overall band stands for all four criteria. It is shown only as supplied, never computed here.
  const full = overall !== null && unscored.length === 0;

  let summary;
  if (full) {
    summary =
      `<div class="rb-overall">` +
      `<p class="rb-overall__label">종합 연습 밴드</p>` +
      `<p class="rb-overall__band"><span class="rb-sr">종합 밴드 </span>${overall}</p>` +
      `</div>`;
  } else {
    let why;
    if (unscored.length === entries.length) {
      why = '네 기준 모두 평가되지 않아 종합 밴드를 계산하지 않았습니다.';
    } else if (unscored.length > 0) {
      why = `${unscored.join(', ')} 기준이 평가되지 않아 종합 밴드를 계산하지 않았습니다. 아래에서 평가된 기준만 참고하세요.`;
    } else {
      why =
        '네 기준은 평가됐지만 종합 밴드가 전달되지 않아 표시하지 않습니다. 기준별 밴드를 참고하세요.';
    }
    summary = `<p class="rb-explain">${why}</p>`;
  }

  return (
    `<section class="rb-scores${full ? '' : ' rb-scores--partial'}" data-mode="${key}" ` +
    `data-state="${full ? 'scored' : 'partial'}" lang="ko" aria-label="${def.ko} IELTS 기준 평가">` +
    `<header class="rb-head">` +
    `<div class="rb-head__main">` +
    `<h3 class="rb-title">${full ? '기준별 평가' : '부분 평가'}</h3>` +
    `<p class="rb-criteria-source"><span lang="en">IELTS ${def.en}</span> 기준 · ${def.ko}</p>` +
    (full ? '' : summary) +
    `</div>` +
    (full ? summary : '') +
    `</header>` +
    `<ul class="rb-list">${entries.map(e => criterionItem(e.def, e)).join('')}</ul>` +
    `<footer class="rb-foot">` +
    `<p class="rb-note">이번 회의 과제 한 건에 IELTS 기준을 적용한 AI 연습용 추정치입니다.</p>` +
    sourceButton(key) +
    `</footer>` +
    `</section>`
  );
}
