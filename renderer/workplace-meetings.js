// Workplace meeting tasks: written handover, clarifying question, pushback and meeting minutes.
// Everything runs offline. Colleague lines are authored scripts keyed to the learner's choice,
// and feedback is limited to answer keys, plain word finding and the learner's own self-check.

const LONG = 600;
const SHORT = 120;
const ROW = 900;
const MAX_CHECKS = 8;
const KINDS = ['handover', 'clarify', 'pushback', 'minutes'];

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ESCAPES[char]);
const clip = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
const filled = value => typeof value === 'string' && value.trim() !== '';
const hasEnglish = value => /[A-Za-z]{2,}/.test(value);
const wordCount = value => (value.trim().match(/\S+/g) || []).length;
const lines = value => esc(String(value ?? '').trim()).replace(/\r?\n/g, '<br>');

/* ---------- shared markup ---------- */

const panel = body => `<section class="wl-panel wl-stack">${body}</section>`;
const note = text => `<p class="wl-note">${esc(text)}</p>`;
const prompt = text => `<p class="wl-prompt" lang="en">${esc(text)}</p>`;
const row = body => `<div class="wl-row">${body}</div>`;
const mine = (label, text) =>
  `<div class="wl-stack"><p class="wl-note">${esc(label)}</p><p lang="en" data-wm-mine>${lines(text)}</p></div>`;
const example = (label, text) =>
  `<div class="wl-example"><p class="wl-note">${esc(label)}</p><p lang="en">${esc(text)}</p></div>`;
const button = (label, attrs, tone = 'secondary') =>
  `<button type="button" class="wl-${tone}" ${attrs}>${esc(label)}</button>`;
const listen = (key, label) => button(label, `data-wm-speak="${key}"`);
const form = (body, label, extra = '') =>
  `<form class="wl-panel wl-stack" novalidate data-wm-form>${body}<div data-wm-error></div>${row(
    `${extra}<button type="submit" class="wl-primary" data-wm-submit>${esc(label)}</button>`,
  )}</form>`;
const finishRow = () =>
  `<div data-wm-error></div>${row(button('기록 저장하고 리뷰 보기', 'data-wm-action="finish"', 'primary'))}`;
// The parser drops one newline right after <textarea>, so the explicit one keeps the saved text intact.
const area = (name, label, value, rows = 3) =>
  `<label class="wl-field"><span>${esc(label)}</span><textarea data-wm-field="${name}" rows="${rows}" maxlength="${LONG}" lang="en" autocomplete="off" spellcheck="true" required>\n${esc(value)}</textarea></label>`;
const line = (name, label, value) =>
  `<label class="wl-field"><span>${esc(label)}</span><input type="text" data-wm-field="${name}" value="${esc(value)}" maxlength="${SHORT}" autocomplete="off" required></label>`;
const radios = (name, legend, options, selected, attrs = `data-wm-field="${name}"`) =>
  `<fieldset class="wl-options"><legend>${esc(legend)}</legend>${options
    .map(
      option =>
        `<label><input type="radio" name="wm-${name}" ${attrs} value="${option.id}"${option.id === selected ? ' checked' : ''}> ${esc(option.label)}</label>`,
    )
    .join('')}</fieldset>`;
const checklist = (items, marks) =>
  `<fieldset class="wl-options"><legend>자기 점검 — 스스로 확인한 항목에 표시하세요 (채점이 아니에요)</legend>${items
    .map(
      (item, index) =>
        `<label><input type="checkbox" data-wm-check="${index}"${marks.includes(index) ? ' checked' : ''}> ${esc(item)}</label>`,
    )
    .join('')}</fieldset>`;
const marksText = (items, marks) =>
  items.map((item, index) => `${marks.includes(index) ? '✓' : '□'} ${item}`).join('\n');

function savedHint(saved) {
  const items = saved.filter(item => filled(item?.text)).slice(0, 3);
  if (!items.length) return '';
  return `<details><summary>내 표현 노트에서 꺼내 쓰기</summary><ul>${items
    .map(
      item =>
        `<li><span lang="en">${esc(clip(item.text, 160))}</span>${filled(item.meaning) ? ` — ${esc(clip(item.meaning, 120))}` : ''}</li>`,
    )
    .join('')}</ul></details>`;
}

// Word finding only ever confirms that a keyed detail is present. A miss stays neutral,
// because the learner may have said the same thing in other words.
function spotText(text, keys) {
  const found = [];
  const open = [];
  for (const [label, pattern] of keys) (pattern.test(text) ? found : open).push(label);
  return [
    found.length ? `찾은 정보: ${found.join(', ')}` : '',
    open.length
      ? `자동으로 찾지 못한 정보: ${open.join(', ')} (다른 표현으로 썼을 수 있으니 직접 확인하세요)`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');
}
const spotNote = (title, text, keys) =>
  `<p class="wl-note"><strong>${esc(title)}</strong> ${esc(spotText(text, keys))}</p>`;

function needEnglish(value, label, target) {
  if (!filled(value))
    return {
      message: `${label} 칸이 비어 있어요. 영어로 작성한 뒤 다음으로 넘어갈 수 있어요.`,
      target,
    };
  if (!hasEnglish(value)) return { message: `${label} 칸은 영어로 작성해 주세요.`, target };
  return null;
}

const DAY = {
  mon: /\bmon(day)?\b/i,
  tue: /\btue(s|sday)?\b/i,
  wed: /\bwed(nesday)?\b/i,
  thu: /\bthu(r|rs|rsday)?\b/i,
  fri: /\bfri(day)?\b/i,
};

/* ---------- 01 handover: sort the notes, then write a three-part update ---------- */

const SORTS = [
  { id: 'done', label: 'Completed · 완료한 일' },
  { id: 'block', label: 'Blocker · 막힌 점' },
  { id: 'next', label: 'Next · 다음 할 일' },
  { id: 'skip', label: '넣지 않음 · 인수인계에 불필요' },
];
const PARTS = [
  { id: 'done', en: 'Completed', ko: '완료한 일' },
  { id: 'block', en: 'Blocker', ko: '막힌 점' },
  { id: 'next', en: 'Next', ko: '다음 할 일' },
];
const sortLabel = id => SORTS.find(item => item.id === id)?.label || '선택 안 함';
const HANDOVER_NEXT =
  '같은 메모로 20초 분량(약 40단어)까지 줄여 다시 써 보거나, 사례를 바꿔 새 메모로 연습하세요.';

const handoverCases = [
  {
    id: 'onboarding',
    title: '휴가 전 고객 온보딩 인수인계',
    reader: 'Maya',
    setup:
      '내일부터 일주일 휴가입니다. 신규 고객사 Brightline의 온보딩을 동료 Maya에게 넘겨야 해요. 내가 적어 둔 메모를 분류한 다음, Maya가 30초 안에 읽을 수 있는 영어 업데이트를 쓰세요.',
    facts: [
      {
        id: 'accounts',
        ko: '관리자 계정 12개 생성을 마침',
        sort: 'done',
        why: '이미 끝난 일이에요. 알려 주지 않으면 같은 일을 다시 할 수 있어요.',
      },
      {
        id: 'history',
        ko: '이 고객사는 지난 3월 영업팀에서 넘겨받은 계정임',
        sort: 'skip',
        why: '배경 이야기일 뿐, 이번 주에 할 일을 바꾸지 않아요.',
      },
      {
        id: 'sso',
        ko: '고객사 IT팀의 SSO 승인이 아직 나지 않아 직원 로그인 테스트를 시작하지 못함',
        sort: 'block',
        why: '승인이 나기 전에는 테스트를 진행할 수 없으니 지금 일을 막고 있는 요인이에요.',
      },
      {
        id: 'guide',
        ko: '교육 자료 초안을 어제 고객에게 보냄',
        sort: 'done',
        why: '이미 보낸 자료예요. 알려 줘야 중복으로 보내지 않아요.',
      },
      {
        id: 'kickoff',
        ko: '목요일 오전 10시 킥오프 교육은 Maya가 진행해야 함',
        sort: 'next',
        why: '날짜와 시각이 정해져 있고 이어받는 사람이 직접 해야 하는 일이에요.',
      },
      {
        id: 'omar',
        ko: '수요일까지 고객사 IT 담당자 Omar에게 승인 여부를 다시 확인해야 함',
        sort: 'next',
        why: '막힌 점을 풀기 위해 앞으로 해야 하는 행동이에요.',
      },
    ],
    terms: [
      ['관리자 계정', 'admin account'],
      ['승인', 'approval'],
      ['보류 중', 'on hold'],
      ['다시 확인하다', 'follow up with'],
    ],
    details: [
      ['계정 12개', /\b12\b|\btwelve\b/i],
      ['SSO', /\bsso\b|single sign/i],
      ['Omar', /\bomar\b/i],
      ['수요일', DAY.wed],
      ['목요일', DAY.thu],
    ],
    sample: {
      done: 'I’ve created all 12 admin accounts and sent the client the draft training guide.',
      block: 'Employee login testing is on hold until the client’s IT team approves SSO.',
      next: 'Please follow up with Omar on the approval by Wednesday, and run the kickoff training on Thursday at 10 a.m.',
    },
    compare:
      '예시는 끝난 일을 “I’ve + 과거분사”로, 막힌 점을 “on hold until …”로, 다음 할 일을 “Please … by Wednesday”로 적었어요. 내 문장에서 같은 역할을 하는 표현을 찾아 비교해 보세요.',
  },
  {
    id: 'webinar',
    title: '출장 전 웨비나 준비 인수인계',
    reader: 'Jonas',
    setup:
      '오늘 밤 출장을 떠납니다. 금요일에 열리는 파트너 웨비나 준비를 동료 Jonas에게 넘겨야 해요. 내가 적어 둔 메모를 분류한 다음, Jonas가 30초 안에 읽을 수 있는 영어 업데이트를 쓰세요.',
    facts: [
      {
        id: 'platform',
        ko: '작년 웨비나는 다른 플랫폼에서 진행했음',
        sort: 'skip',
        why: '올해 준비와 상관없는 지난 이야기예요.',
      },
      {
        id: 'speakers',
        ko: '연사 3명 섭외를 모두 확정함',
        sort: 'done',
        why: '이미 끝난 일이에요. 알려 주지 않으면 연사에게 다시 연락할 수 있어요.',
      },
      {
        id: 'rehearsal',
        ko: '수요일 오후 2시 리허설은 Jonas가 진행해야 함',
        sort: 'next',
        why: '날짜와 시각이 정해져 있고 이어받는 사람이 직접 해야 하는 일이에요.',
      },
      {
        id: 'slides',
        ko: '두 번째 연사 Elena의 슬라이드를 아직 받지 못해 리허설 순서를 확정하지 못함',
        sort: 'block',
        why: '슬라이드가 와야 순서를 정할 수 있으니 지금 일을 막고 있는 요인이에요.',
      },
      {
        id: 'signup',
        ko: '등록 페이지를 공개했고 현재 86명이 등록함',
        sort: 'done',
        why: '공개가 끝났다는 사실과 현재 수치를 알려 주면 따로 확인할 필요가 없어요.',
      },
      {
        id: 'elena',
        ko: '화요일까지 Elena에게 슬라이드를 다시 요청해야 함',
        sort: 'next',
        why: '막힌 점을 풀기 위해 앞으로 해야 하는 행동이에요.',
      },
    ],
    terms: [
      ['연사', 'speaker'],
      ['등록 페이지', 'registration page'],
      ['리허설', 'rehearsal'],
      ['확정하다', 'finalize'],
    ],
    details: [
      ['연사 3명', /\bthree\b|\b3\b/i],
      ['등록 86명', /\b86\b|eighty[- ]six/i],
      ['Elena', /\belena\b/i],
      ['화요일', DAY.tue],
      ['수요일', DAY.wed],
    ],
    sample: {
      done: 'All three speakers are confirmed, and the registration page is live with 86 sign-ups so far.',
      block: 'We’re still missing Elena’s slides, so we can’t finalize the rehearsal order yet.',
      next: 'Could you follow up with Elena by Tuesday and run the rehearsal on Wednesday at 2 p.m.?',
    },
    compare:
      '예시는 끝난 일을 “are confirmed / is live”로, 막힌 점을 “still missing …, so we can’t …”로, 다음 할 일을 “Could you … by Tuesday”로 적었어요. 내 문장에서 같은 역할을 하는 표현을 찾아 비교해 보세요.',
  },
];

const handoverText = state => PARTS.map(part => state[part.id]).join(' ');
const handoverSample = kase => PARTS.map(part => `${part.en}: ${kase.sample[part.id]}`).join(' ');
const handoverChecks = kase => [
  '완료한 일은 이미 끝났다는 것이 드러나는 시제(I’ve …, … is done)로 썼다.',
  '막힌 점에 “무엇 때문에 무엇을 못 하는지”가 모두 들어 있다.',
  '다음 할 일마다 누가, 언제까지 하는지 적었다.',
  `받는 사람(${kase.reader})이 나에게 다시 묻지 않고도 바로 움직일 수 있다.`,
];

function handoverLength(state) {
  const total = wordCount(handoverText(state));
  if (total > 80)
    return `지금 ${total}단어예요. 30초 인수인계로는 긴 편이니 배경 설명이나 반복되는 말을 줄일 수 있는지 보세요.`;
  if (total < 15)
    return `지금 ${total}단어예요. 숫자·이름·기한 같은 구체 정보가 빠지지 않았는지 확인하세요.`;
  return `지금 ${total}단어예요. 단어 수만으로는 실제 길이를 알 수 없으니, 소리 내어 읽어 보고 길이가 적당한지 직접 확인하세요.`;
}

const handover = {
  label: '인수인계 업데이트',
  steps: ['sort', 'write', 'preview', 'check'],
  back: { preview: 'write' },
  cases: handoverCases,
  fields: {
    sort: { keys: kase => kase.facts.map(fact => fact.id), values: SORTS.map(item => item.id) },
    done: 'text',
    block: 'text',
    next: 'text',
    checks: 'checks',
  },
  problem(step, state, kase) {
    if (step === 'sort') {
      const open = kase.facts.filter(fact => !state.sort[fact.id]);
      return open.length
        ? {
            message: `아직 분류하지 않은 메모가 ${open.length}개 있어요. 모든 메모에 분류를 골라 주세요.`,
            target: `[data-wm-key="${open[0].id}"]`,
          }
        : null;
    }
    if (step === 'write') {
      return (
        PARTS.map(part =>
          needEnglish(state[part.id], `${part.en}(${part.ko})`, `[data-wm-field="${part.id}"]`),
        ).find(Boolean) || null
      );
    }
    return null;
  },
  speech(key, state, kase) {
    return key === 'sample' && state.step === 'check' ? handoverSample(kase) : '';
  },
  view(state, kase, ui) {
    const brief = `<div class="wl-stack" lang="en" data-wm-brief><p>To: ${esc(kase.reader)}</p>${PARTS.map(
      part => `<p><strong>${part.en}:</strong> ${lines(state[part.id])}</p>`,
    ).join('')}</div>`;
    if (state.step === 'sort') {
      const selects = kase.facts
        .map(
          (fact, index) => `<label class="wl-field"><span>메모 ${index + 1}. ${esc(fact.ko)}</span>
        <select data-wm-map="sort" data-wm-key="${fact.id}" required><option value="">분류 선택</option>${SORTS.map(
          item =>
            `<option value="${item.id}"${state.sort[fact.id] === item.id ? ' selected' : ''}>${esc(item.label)}</option>`,
        ).join('')}</select></label>`,
        )
        .join('');
      return (
        ui.head('메모를 분류하세요') +
        panel(
          `${ui.cases}<p>${esc(kase.setup)}</p>${note('메모 가운데 하나는 이번 인수인계에 필요 없는 내용이에요. 그 메모는 ‘넣지 않음’으로 분류하세요.')}`,
        ) +
        form(`<h3>내 메모 ${kase.facts.length}개</h3>${selects}`, '분류 확인하고 쓰기 단계로')
      );
    }
    if (state.step === 'write') {
      const key = kase.facts
        .map((fact, index) => {
          const same = state.sort[fact.id] === fact.sort;
          return `<li>메모 ${index + 1}. ${esc(fact.ko)} — <strong>${esc(sortLabel(fact.sort))}</strong>${
            same
              ? ' (내 분류와 같아요)'
              : ` · 내 분류: ${esc(sortLabel(state.sort[fact.id]))}. ${esc(fact.why)}`
          }</li>`;
        })
        .join('');
      return (
        ui.head('세 부분으로 인수인계를 쓰세요') +
        panel(
          `<h3>메모 분류 정답 키</h3>${note('분류를 제출했기 때문에 공개돼요. 아래 키를 기준으로 쓰세요.')}<ul>${key}</ul>`,
        ) +
        form(
          `<p>${esc(`받는 사람은 ${kase.reader}입니다. 업데이트를 세 부분으로 나눠 영어로 쓰세요. ‘넣지 않음’ 메모는 쓰지 않고, 각 부분은 한두 문장이면 충분해요.`)}</p>
          ${note(`쓸 만한 단어: ${kase.terms.map(([ko, en]) => `${ko} ${en}`).join(' · ')}`)}${ui.saved}
          ${PARTS.map(part => area(part.id, `${part.en} — ${part.ko} (영어)`, state[part.id])).join('')}`,
          '조립해서 미리 보기',
        )
      );
    }
    if (state.step === 'preview') {
      return (
        ui.head('조립한 인수인계를 확인하세요') +
        panel(`<h3>미리 보기</h3>${brief}${note(handoverLength(state))}
          ${spotNote('메모 속 구체 정보 (단어 찾기 · 채점이 아니에요)', handoverText(state), kase.details)}`) +
        form(
          `${checklist(handoverChecks(kase), state.checks)}${note('예시 인수인계는 제출한 뒤에 볼 수 있어요.')}`,
          '제출하고 예시 보기',
          button('돌아가서 수정하기', 'data-wm-action="back"'),
        )
      );
    }
    return (
      ui.head('제출 완료 · 예시와 비교하세요') +
      panel(`<h3>내가 쓴 인수인계</h3>${brief}`) +
      panel(`<h3>예시 인수인계</h3>${note('제출 후 공개되는 예시예요. 정답이 하나뿐인 것은 아니에요.')}
        <div class="wl-example" lang="en">${PARTS.map(part => `<p><strong>${part.en}:</strong> ${esc(kase.sample[part.id])}</p>`).join('')}</div>
        ${row(listen('sample', '예시 듣기'))}${note(kase.compare)}`) +
      panel(
        `${checklist(handoverChecks(kase), state.checks)}${note(`다음 연습: ${HANDOVER_NEXT}`)}${finishRow()}`,
      )
    );
  },
  rows(state, kase) {
    const moved = kase.facts.filter(fact => state.sort[fact.id] !== fact.sort);
    return [
      { label: '사례', text: `${kase.title} — ${kase.setup}` },
      {
        label: '메모 분류 (내 선택 → 정답 키)',
        text: moved.length
          ? moved
              .map(
                fact => `${fact.ko}: ${sortLabel(state.sort[fact.id])} → ${sortLabel(fact.sort)}`,
              )
              .join('\n')
          : `메모 ${kase.facts.length}개를 모두 정답 키와 같게 분류함`,
      },
      ...PARTS.map(part => ({ label: `내 ${part.en} (${part.ko})`, text: state[part.id].trim() })),
      {
        label: '자동 확인 (단어 찾기 · 채점 아님)',
        text: `전체 ${wordCount(handoverText(state))}단어 · ${spotText(handoverText(state), kase.details)}`,
      },
      { label: '자기 점검', text: marksText(handoverChecks(kase), state.checks) },
      { label: '예시 인수인계', text: handoverSample(kase) },
      { label: '다음 연습', text: HANDOVER_NEXT },
    ];
  },
};

/* ---------- 02 clarify: ask about one ambiguity, read the scripted reply, restate ---------- */

const FOCUS = { scope: '범위', deadline: '기한' };

const clarifyCases = [
  {
    id: 'summary',
    title: '“중요한 것만” 정리해 달라는 요청',
    speaker: 'Daniel',
    setup:
      '영업 리드 Daniel이 메신저로 요청을 보냈습니다. 무엇을 얼마나, 언제까지 해야 하는지 분명하지 않아요. 바로 작업을 시작하지 말고, 가장 먼저 확인할 한 가지를 골라 영어로 질문하세요.',
    message:
      'Hi! Could you put together the client feedback summary for the review meeting? It doesn’t have to be everything — just the important stuff. Sometime early next week would be great.',
    focus: {
      scope: {
        cue: 'just the important stuff',
        reply:
          'Good question. I only need the top three complaints from enterprise clients this quarter — one slide each is plenty. You can leave out the survey scores.',
        keys: [
          ['top three complaints', /\b(three|3)\b/i],
          ['enterprise clients', /enterprise/i],
          ['one slide each', /\bslides?\b/i],
          ['no survey scores', /survey|scores?\b/i],
        ],
        sampleQuestion:
          'When you say “the important stuff,” do you mean all the feedback from this quarter or only the main complaints? And how long should the summary be?',
        sampleRestate:
          'Got it. So I’ll cover the top three complaints from enterprise clients this quarter, one slide each, and leave out the survey scores.',
      },
      deadline: {
        cue: 'early next week',
        reply:
          'Sorry, that was vague. I need it by Tuesday at noon, because the review meeting is on Tuesday at 3 p.m. If you can share a rough draft on Monday, even better.',
        keys: [
          ['by Tuesday', DAY.tue],
          ['at noon', /\bnoon\b|\bmidday\b|\b12\b/i],
          ['rough draft on Monday', DAY.mon],
        ],
        sampleQuestion:
          'Just to check the timing — when exactly do you need it by? Is it for a specific meeting?',
        sampleRestate:
          'Understood. I’ll send you the final summary by Tuesday at noon, and I’ll try to share a rough draft on Monday.',
      },
    },
  },
  {
    id: 'tools-session',
    title: '“기본만” 다루라는 신입 교육 요청',
    speaker: 'Hana',
    setup:
      '인사 담당 Hana가 복도에서 지나가며 부탁했습니다. 신입 교육을 맡게 됐지만 무엇을 다루고 언제까지 해야 하는지 모호해요. 가장 먼저 확인할 한 가지를 골라 영어로 질문하세요.',
    message:
      'Can you run the tools session for the new hires? Nothing fancy — just cover the basics. We should do it before they get too busy.',
    focus: {
      scope: {
        cue: 'just cover the basics',
        reply:
          'Sure. Just three things: the expense tool, the leave request form, and who to contact for IT help. Forty-five minutes in total, and no slides — a live demo is fine.',
        keys: [
          ['expense tool', /expense/i],
          ['leave request form', /leave (request|form|policy)|time[- ]off/i],
          ['IT help contact', /\bIT\b|[Hh]elp ?desk/],
          ['45 minutes', /\b45\b|forty[- ]five/i],
        ],
        sampleQuestion:
          'When you say “the basics,” which tools or topics should I cover? And how long should the session be?',
        sampleRestate:
          'So, to confirm: I’ll cover the expense tool, the leave request form, and the IT help contact in a 45-minute live demo, with no slides.',
      },
      deadline: {
        cue: 'before they get too busy',
        reply:
          'Right, sorry. They start client work on the 14th, so let’s hold it by Friday the 10th. Mornings work best — any time before noon.',
        keys: [
          ['by Friday the 10th', /\bfri(day)?\b|\b10(th)?\b|\btenth\b/i],
          ['in the morning, before noon', /\bmornings?\b|\bnoon\b|\d\s*a\.?m\b/i],
        ],
        sampleQuestion:
          'When you say “before they get too busy,” is there a specific date I should aim for? And is there a time of day that works best?',
        sampleRestate:
          'Got it. I’ll schedule the session for a morning on or before Friday the 10th, since they start client work on the 14th.',
      },
    },
  },
];

const clarifyChecks = (kase, state) => [
  `질문에서 상대의 모호한 표현(“${kase.focus[state.focus]?.cue || ''}”)을 직접 짚었다.`,
  '수량·날짜·시각처럼 구체적인 답이 나오게 물었다.',
  '확인 문장에 답변의 핵심 정보를 빠짐없이 넣었다.',
  '상대가 “맞아요” 한마디로 답할 수 있을 만큼 확인 문장이 분명하다.',
];
const clarifyNext = (kase, state) => {
  const other = Object.keys(FOCUS).find(key => key !== state.focus) || 'scope';
  return `남은 모호함: ${FOCUS[other]} — “${kase.focus[other].cue}”. 실제 업무라면 이어서 물어봐야 해요. 다음 연습에서는 이 항목을 고르거나 다른 사례를 선택해 보세요.`;
};

const clarify = {
  label: '확인 질문',
  steps: ['ask', 'reply', 'check'],
  cases: clarifyCases,
  fields: { focus: () => Object.keys(FOCUS), question: 'text', restate: 'text', checks: 'checks' },
  problem(step, state) {
    if (step === 'ask') {
      if (!state.focus)
        return {
          message: '먼저 확인할 모호한 부분을 하나 골라 주세요.',
          target: '[data-wm-field="focus"]',
        };
      return needEnglish(state.question, '확인 질문', '[data-wm-field="question"]');
    }
    if (step === 'reply')
      return needEnglish(state.restate, '합의 내용 다시 말하기', '[data-wm-field="restate"]');
    return null;
  },
  speech(key, state, kase) {
    const picked = kase.focus[state.focus];
    if (key === 'message') return kase.message;
    if (key === 'reply' && picked && state.step !== 'ask') return picked.reply;
    if (key === 'sample' && picked && state.step === 'check')
      return `${picked.sampleQuestion} ${picked.sampleRestate}`;
    return '';
  },
  view(state, kase, ui) {
    const picked = kase.focus[state.focus] || kase.focus.scope;
    if (state.step === 'ask') {
      const options = Object.keys(FOCUS).map(key => ({
        id: key,
        label: `${FOCUS[key]} — “${kase.focus[key].cue}”`,
      }));
      return (
        ui.head('모호한 부분을 골라 영어로 질문하세요') +
        panel(
          `${ui.cases}<p>${esc(kase.setup)}</p>${note(`${kase.speaker}의 메시지`)}${prompt(kase.message)}${row(listen('message', '메시지 듣기'))}`,
        ) +
        form(
          `${radios('focus', '먼저 확인할 모호한 부분', options, state.focus)}
          ${note('좋은 확인 질문은 상대가 쓴 모호한 표현을 그대로 짚고, 수량·날짜처럼 구체적인 답이 나오게 묻습니다. 답변과 예시는 질문을 보낸 뒤에 공개돼요.')}
          ${ui.saved}${area('question', '확인 질문 (영어)', state.question)}`,
          '질문 보내기',
        )
      );
    }
    if (state.step === 'reply') {
      return (
        ui.head('답변을 읽고 합의 내용을 다시 말하세요') +
        panel(`${mine('내가 보낸 질문', state.question)}
          ${note(`${kase.speaker}의 답변 · 스크립트 — 내 질문을 분석해 만든 답이 아니라, 고른 주제(${FOCUS[state.focus]})에 맞춰 미리 작성해 둔 답변이에요.`)}
          ${prompt(picked.reply)}${row(listen('reply', '답변 듣기'))}`) +
        form(
          `${note('답변에 나온 구체 정보(수량·요일·시각)를 내 말로 정리해 상대에게 확인받으세요. 답변 속 숫자가 모두 합의 내용인 것은 아니니 골라서 쓰세요. 예시는 제출한 뒤에 볼 수 있어요.')}
          ${area('restate', '합의 내용 다시 말하기 (영어)', state.restate)}`,
          '확인 문장 제출',
        )
      );
    }
    return (
      ui.head('제출 완료 · 답안 키와 예시로 점검하세요') +
      panel(`<h3>확인 질문</h3>${mine('내 질문', state.question)}
        ${state.question.includes('?') ? '' : note('내 질문에 물음표가 없어요. “Could you tell me …”처럼 요청문으로 썼다면 괜찮지만, 질문으로 읽히는지 한 번 확인하세요.')}
        ${example('예시 질문 (제출 후 공개 · 정답이 하나뿐인 것은 아니에요)', picked.sampleQuestion)}`) +
      panel(`<h3>합의 확인 문장</h3>${note(`${kase.speaker}의 답변 (스크립트)`)}${prompt(picked.reply)}${mine('내 확인 문장', state.restate)}
        <p class="wl-note">답변의 핵심 정보 (정답 키): <span lang="en">${esc(picked.keys.map(([label]) => label).join(' / '))}</span></p>
        ${spotNote('단어 찾기 (채점이 아니에요)', state.restate, picked.keys)}
        ${example('예시 확인 문장', picked.sampleRestate)}${row(listen('sample', '예시 듣기'))}`) +
      panel(
        `${checklist(clarifyChecks(kase, state), state.checks)}${note(clarifyNext(kase, state))}${finishRow()}`,
      )
    );
  },
  rows(state, kase) {
    const picked = kase.focus[state.focus];
    return [
      { label: '사례', text: `${kase.title} — ${kase.speaker}: “${kase.message}”` },
      { label: '고른 모호함', text: `${FOCUS[state.focus]} — “${picked.cue}”` },
      { label: '내 확인 질문', text: state.question.trim() },
      { label: `${kase.speaker}의 답변 (스크립트)`, text: picked.reply },
      { label: '내 합의 확인 문장', text: state.restate.trim() },
      {
        label: '답변의 핵심 정보 (정답 키 · 단어 찾기)',
        text: `${picked.keys.map(([label]) => label).join(' / ')} — ${spotText(state.restate, picked.keys)}`,
      },
      { label: '자기 점검', text: marksText(clarifyChecks(kase, state), state.checks) },
      { label: '예시 질문', text: picked.sampleQuestion },
      { label: '예시 확인 문장', text: picked.sampleRestate },
      { label: '다음 연습', text: clarifyNext(kase, state) },
    ];
  },
};

/* ---------- 03 pushback: acknowledge, propose an alternative, answer the follow-up ---------- */

const PUSHBACK_NEXT =
  '말로 합의한 내용은 바로 글로 남겨야 오해가 없어요. 대화가 끝나면 아래처럼 한 줄로 정리해 보내세요.';

const pushbackCases = [
  {
    id: 'analysis',
    title: '내일 아침까지 전체 분석을 달라는 요청',
    speaker: 'Victor',
    setup:
      '어카운트 디렉터 Victor가 내 자리로 와서 말합니다. 이미 고객에게 약속해 버린 일정이라 곤란한 상황이에요. 무조건 거절하지도, 무리하게 수락하지도 말고 영어로 답하세요.',
    request:
      'I just told the client we’d send the full competitor analysis tomorrow morning. Can you make that happen?',
    facts: [
      '전체 분석에는 최소 3일이 걸려요.',
      '가격 데이터는 목요일에 들어와요.',
      '내일 오전 10시까지는 상위 경쟁사 2곳의 1쪽 요약만 만들 수 있어요.',
      '전체 분석은 금요일까지 끝낼 수 있어요.',
    ],
    approaches: [
      {
        id: 'scope',
        label: '범위를 줄여 내일 일정 지키기 — 내일은 1쪽 요약만 보낸다',
        follow:
          'A one-page summary might work, but the client will definitely ask about pricing. What do I tell them when they do?',
        need: '가격 정보를 언제 줄 수 있는지 사실 메모에 근거해 답하고, 전체 분석이 언제 가는지 약속하세요.',
        keys: {
          first: [
            ['summary / one-page', /summary|one[- ]page|overview/i],
            ['tomorrow / 10 a.m.', /tomorrow|\b10\b/i],
          ],
          second: [
            ['pricing', /pric/i],
            ['Friday', DAY.fri],
          ],
        },
        phrases: [
          [
            '영향 인정',
            'I know the client is expecting this tomorrow, and I don’t want to put you in a tough spot.',
          ],
          [
            '사실로 이유 말하기',
            'The full analysis takes at least three days, and the pricing data doesn’t arrive until Thursday.',
          ],
          [
            '대안 제안',
            'What I can do is send a one-page summary of the top two competitors by 10 a.m. tomorrow.',
          ],
          [
            '두 번째 답변',
            'If they ask about pricing, you can tell them the full analysis, including pricing, will follow on Friday.',
          ],
        ],
        next: 'To confirm: a one-page summary of the top two competitors by 10 a.m. tomorrow, and the full analysis with pricing on Friday.',
      },
      {
        id: 'time',
        label: '기한을 늦춰 전체 분석 보내기 — 금요일에 완성본을 보낸다',
        follow:
          'Friday? I promised them something tomorrow, so I can’t show up empty-handed. Is there anything at all you can send by then?',
        need: '내일까지 보낼 수 있는 것을 사실 메모에서 찾아 구체적으로 제시하고, 금요일 약속을 다시 확인하세요.',
        keys: {
          first: [
            ['three days', /\bthree\b|\b3\b/i],
            ['Friday', DAY.fri],
          ],
          second: [
            ['summary / one-page', /summary|one[- ]page|overview/i],
            ['tomorrow / 10 a.m.', /tomorrow|\b10\b/i],
          ],
        },
        phrases: [
          [
            '영향 인정',
            'I understand you’ve already promised the client, and I want to help you keep their trust.',
          ],
          [
            '사실로 이유 말하기',
            'A full analysis takes at least three days, and we won’t have the pricing data until Thursday.',
          ],
          [
            '대안 제안',
            'Could we send the complete analysis on Friday instead, so the numbers are solid?',
          ],
          [
            '두 번째 답변',
            'Yes — I can send a one-page summary of the top two competitors by 10 a.m. tomorrow, and the full version on Friday.',
          ],
        ],
        next: 'To confirm: a one-page summary by 10 a.m. tomorrow so you have something to share, and the complete analysis on Friday.',
      },
    ],
  },
  {
    id: 'sprint',
    title: '꽉 찬 스프린트에 기능을 넣어 달라는 요청',
    speaker: 'Lena',
    setup:
      '프로덕트 매니저 Lena가 스프린트 계획 회의에서 말합니다. 영업팀이 이미 고객에게 약속한 기능이라고 해요. 팀 일정을 지키면서도 Lena가 고객에게 전할 수 있는 답을 영어로 주세요.',
    request:
      'We need to add the new export feature to this sprint. Sales already promised it to two customers by the end of the month.',
    facts: [
      '이번 스프린트는 6일 남았고 일정이 이미 꽉 찼어요.',
      '내보내기 기능 전체(CSV와 PDF)에는 약 5일이 필요해요.',
      'CSV 내보내기만이라면 2일이면 돼요.',
      '전체를 넣으려면 고객 불만 1순위인 결제 오류 수정을 다음 스프린트로 미뤄야 해요.',
      'PDF 내보내기는 다음 스프린트에 넣을 수 있고, 다음 스프린트는 이번 스프린트가 끝나고 2주 뒤에 끝나요.',
    ],
    approaches: [
      {
        id: 'scope',
        label: '축소 버전 제안 — 이번 스프린트에는 CSV 내보내기만 넣는다',
        follow:
          'CSV only? One of the customers specifically asked for PDF. When could they get that?',
        need: 'PDF가 언제 가능한지 사실 메모에 근거해 답하고, Lena가 고객에게 그대로 전할 수 있는 한 문장을 주세요.',
        keys: {
          first: [
            ['CSV', /\bcsv\b/i],
            ['two days', /\btwo\b|\b2\b/i],
          ],
          second: [
            ['PDF', /\bpdf\b/i],
            ['next sprint / two weeks', /next sprint|two weeks|2 weeks/i],
          ],
        },
        phrases: [
          [
            '영향 인정',
            'I see why this matters — Sales has already made a promise to two customers.',
          ],
          [
            '사실로 이유 말하기',
            'The sprint is already full, and the complete export feature needs about five days.',
          ],
          [
            '대안 제안',
            'What we can do is ship CSV export this sprint, since that only takes two days.',
          ],
          [
            '두 번째 답변',
            'PDF export can go into the next sprint, which ends two weeks after this one. You can tell the customer to expect it then.',
          ],
        ],
        next: 'To confirm: CSV export ships this sprint, and PDF export is planned for the next sprint.',
      },
      {
        id: 'trade',
        label: '맞교환 제안 — 전체를 넣으려면 무엇을 미룰지 함께 정한다',
        follow:
          'We can’t push the payment fix — support is getting complaints about it every day. Isn’t there another way?',
        need: '결제 오류 수정을 지키면서도 가능한 다른 방법을 사실 메모에서 찾아 제안하세요.',
        keys: {
          first: [
            ['payment fix', /payment/i],
            ['five days', /\bfive\b|\b5\b/i],
          ],
          second: [
            ['CSV', /\bcsv\b/i],
            ['PDF / next sprint', /\bpdf\b|next sprint/i],
          ],
        },
        phrases: [
          [
            '영향 인정',
            'I understand Sales has already committed to this, and I don’t want them to break that promise.',
          ],
          [
            '사실로 이유 말하기',
            'The full feature takes about five days, so adding it means moving the payment fix to the next sprint.',
          ],
          [
            '대안 제안',
            'Which would you rather protect this sprint — the payment fix or the full export feature?',
          ],
          [
            '두 번째 답변',
            'In that case, how about we keep the payment fix, ship CSV export this sprint, and add PDF in the next one?',
          ],
        ],
        next: 'To confirm: the payment fix stays, CSV export ships this sprint, and PDF export moves to the next sprint.',
      },
    ],
  },
];

const pushbackChecks = kase => [
  '첫 문장에서 상대가 처한 상황(이미 한 약속)을 먼저 인정했다.',
  '안 되는 이유를 변명이 아니라 사실(기간·데이터·일정)로 말했다.',
  '“No”로 끝내지 않고 날짜나 범위가 들어간 대안을 제안했다.',
  `두 번째 답변에서 상대(${kase.speaker})의 후속 질문에 직접 답했다.`,
  '상대를 탓하는 표현 없이 끝까지 차분한 어조를 유지했다.',
];
const pushbackSpots = (state, picked) =>
  [
    `첫 번째 답변 — ${spotText(state.first, picked.keys.first)}`,
    `두 번째 답변 — ${spotText(state.second, picked.keys.second)}`,
  ].join('\n');

const pushback = {
  label: '반대 의견과 대안 제안',
  steps: ['first', 'second', 'check'],
  cases: pushbackCases,
  fields: {
    approach: kase => kase.approaches.map(item => item.id),
    first: 'text',
    second: 'text',
    checks: 'checks',
  },
  problem(step, state) {
    if (step === 'first') {
      if (!state.approach)
        return {
          message: '어떤 방향으로 답할지 먼저 골라 주세요.',
          target: '[data-wm-field="approach"]',
        };
      return needEnglish(state.first, '첫 번째 답변', '[data-wm-field="first"]');
    }
    if (step === 'second')
      return needEnglish(state.second, '두 번째 답변', '[data-wm-field="second"]');
    return null;
  },
  speech(key, state, kase) {
    const picked = kase.approaches.find(item => item.id === state.approach);
    if (key === 'request') return kase.request;
    if (key === 'follow' && picked && state.step !== 'first') return picked.follow;
    if (key === 'sample' && picked && state.step === 'check')
      return picked.phrases.map(([, text]) => text).join(' ');
    return '';
  },
  view(state, kase, ui) {
    const picked = kase.approaches.find(item => item.id === state.approach) || kase.approaches[0];
    const facts = `<ul>${kase.facts.map(fact => `<li>${esc(fact)}</li>`).join('')}</ul>`;
    if (state.step === 'first') {
      return (
        ui.head('영향을 인정하고 대안을 제안하세요') +
        panel(`${ui.cases}<p>${esc(kase.setup)}</p>${note(`${kase.speaker}의 요청`)}${prompt(kase.request)}${row(listen('request', '요청 듣기'))}
          <h3>내가 알고 있는 사실</h3>${facts}`) +
        form(
          `${radios('approach', '어떤 방향으로 답할까요?', kase.approaches, state.approach)}
          ${note('답변에 담을 것: ① 상대가 겪는 곤란함 인정 ② 안 되는 이유를 사실로 ③ 날짜나 범위가 들어간 대안. 예시 표현은 두 번의 답변을 모두 마친 뒤에 공개돼요.')}
          ${ui.saved}${area('first', '첫 번째 답변 (영어)', state.first, 4)}`,
          '답변 보내기',
        )
      );
    }
    if (state.step === 'second') {
      return (
        ui.head('후속 질문에 한 번 더 답하세요') +
        panel(`${mine('내 첫 번째 답변', state.first)}
          ${note(`${kase.speaker}의 후속 질문 · 스크립트 — 내 답변을 분석한 반응이 아니라, 고른 접근에 맞춰 미리 작성해 둔 대사예요.`)}
          ${prompt(picked.follow)}${row(listen('follow', '후속 질문 듣기'))}`) +
        form(
          `${note(picked.need)}<h3>사실 메모 다시 보기</h3>${facts}
          ${area('second', '두 번째 답변 (영어)', state.second, 4)}`,
          '두 번째 답변 제출',
        )
      );
    }
    const other = kase.approaches.find(item => item.id !== picked.id);
    return (
      ui.head('제출 완료 · 예시 표현과 비교하세요') +
      panel(`<h3>대화 다시 보기</h3>${note(`${kase.speaker}의 요청`)}${prompt(kase.request)}${mine('내 첫 번째 답변', state.first)}
        ${note(`${kase.speaker}의 후속 질문 (스크립트)`)}${prompt(picked.follow)}${mine('내 두 번째 답변', state.second)}`) +
      panel(`<h3>사실 메모 활용 (단어 찾기 · 채점이 아니에요)</h3>
        ${spotNote('첫 번째 답변', state.first, picked.keys.first)}${spotNote('두 번째 답변', state.second, picked.keys.second)}
        ${note('사실 메모와 다른 대안을 냈다면 찾지 못한 정보가 있어도 괜찮아요. 대안에 “언제까지, 무엇을”이 들어 있는지만 직접 확인하세요.')}`) +
      panel(`<h3>예시 표현</h3>${note(`선택한 접근: ${picked.label}. 두 번의 답변을 마쳤기 때문에 공개돼요. 통째로 외우기보다 내 문장과 역할별로 비교하세요.`)}
        <dl class="wl-example">${picked.phrases.map(([label, text]) => `<dt>${esc(label)}</dt><dd lang="en">${esc(text)}</dd>`).join('')}</dl>
        ${row(listen('sample', '예시 표현 듣기'))}`) +
      panel(`${checklist(pushbackChecks(kase), state.checks)}<h3>다음 단계</h3>${note(PUSHBACK_NEXT)}
        ${example('합의 확인 메시지 예시', picked.next)}
        ${other ? note(`다음 연습에서는 다른 접근(${other.label})을 골라 다른 후속 질문에 답해 보세요.`) : ''}${finishRow()}`)
    );
  },
  rows(state, kase) {
    const picked = kase.approaches.find(item => item.id === state.approach);
    return [
      { label: '사례', text: `${kase.title} — ${kase.speaker}: “${kase.request}”` },
      { label: '선택한 접근', text: picked.label },
      { label: '내 첫 번째 답변', text: state.first.trim() },
      { label: `${kase.speaker}의 후속 질문 (스크립트)`, text: picked.follow },
      { label: '내 두 번째 답변', text: state.second.trim() },
      { label: '사실 메모 활용 (단어 찾기 · 채점 아님)', text: pushbackSpots(state, picked) },
      { label: '자기 점검', text: marksText(pushbackChecks(kase), state.checks) },
      {
        label: '예시 표현',
        text: picked.phrases.map(([label, text]) => `${label}: ${text}`).join('\n'),
      },
      { label: '다음 단계', text: `${PUSHBACK_NEXT} 예: ${picked.next}` },
    ];
  },
};

/* ---------- 04 minutes: listen to the wrap-up, record three details, compare with the key ---------- */

const DETAILS = [
  { id: 'decision', label: '결정 사항 (Decision)', hint: '회의에서 최종 합의한 것' },
  { id: 'owner', label: '담당자 (Owner)', hint: '후속 작업을 맡은 사람' },
  { id: 'deadline', label: '기한 (Deadline)', hint: '후속 작업을 끝내야 하는 때' },
];
const JUDGES = [
  { id: 'same', label: '뜻이 같아요' },
  { id: 'part', label: '일부만 담았어요' },
  { id: 'diff', label: '다르거나 놓쳤어요' },
];
const judgeLabel = id => JUDGES.find(item => item.id === id)?.label || '표시 안 함';
const TRANSCRIPT_USED =
  '이번 과제에서 대본을 펼쳐 봤어요. 기록에 ‘대본 사용’으로 남지만 불이익은 없어요.';

const minutesCases = [
  {
    id: 'vendor',
    title: '배송 업체 논의 마무리 발언',
    speaker: 'Nadia',
    setup:
      '주간 운영 회의가 끝나갑니다. 팀장 Nadia의 마무리 발언을 듣고 회의록에 남길 세 가지 — 결정 사항, 후속 작업 담당자, 기한 — 를 적으세요. 발언에는 채택되지 않은 안과 다른 사람 이름, 다른 요일도 나오니 주의해서 들으세요.',
    brief:
      'Okay, let’s wrap up. We discussed switching to a new delivery vendor right away, but we decided to stay with our current vendor until the contract ends in March. In the meantime, we need a price comparison of three other vendors. Rachel will own that. Rachel, please share it with the team by Thursday at noon, not Friday, because finance needs a day to review it. Kevin, thanks for raising this.',
    details: {
      decision: {
        key: 'Stay with the current delivery vendor until the contract ends in March (no immediate switch).',
        spots: [
          ['current vendor 유지', /current|\bstay|\bkeep|remain|기존|현재|유지/i],
          ['March', /\bmar(ch)?\b|3월/i],
        ],
        tip: '“we discussed A, but we decided B” 구조에서 결정은 but 뒤에 나와요.',
      },
      owner: {
        key: 'Rachel (price comparison of three other vendors)',
        spots: [['Rachel', /rach[ae]+l|레이첼|레이철/i]],
        tip: 'Kevin은 문제를 제기한 사람일 뿐, 후속 작업 담당자가 아니에요.',
      },
      deadline: {
        key: 'Thursday at noon',
        spots: [
          ['Thursday', /\bthu(r|rs|rsday)?\b|목요일/i],
          ['noon', /\bnoon\b|\bmidday\b|\b12\b|정오|12시/i],
        ],
        tip: '“not Friday”는 기한을 바로잡는 말이에요. 요일과 시각을 함께 적어야 완전해요.',
      },
    },
    sample:
      'Decision: stay with the current delivery vendor until the contract ends in March. Action: Rachel to share a price comparison of three other vendors by Thursday noon.',
  },
  {
    id: 'website',
    title: '고객 프로젝트 범위 정리 발언',
    speaker: 'Owen',
    setup:
      '프로젝트 점검 회의의 마지막 1분입니다. 진행자 Owen의 정리 발언을 듣고 회의록에 남길 세 가지 — 결정 사항, 후속 작업 담당자, 기한 — 를 적으세요. 고객이 요청한 것과 팀이 합의한 것이 다르고, 날짜가 두 번 나오니 주의해서 들으세요.',
    brief:
      'Before we finish, here’s a quick summary. The client asked for both a mobile app and a new website, but we agreed to build the website first and revisit the app next quarter. The first step is a draft site map. Marcus will prepare it. Marcus, we need it by the tenth, which is next Wednesday, so that Julia can present it to the client on the twelfth.',
    details: {
      decision: {
        key: 'Build the website first and revisit the mobile app next quarter.',
        spots: [
          ['website first', /web ?site|웹사이트|웹 사이트/i],
          ['app next quarter', /quarter|\blater\b|분기|나중/i],
        ],
        tip: '고객이 요청한 것(both)과 팀이 합의한 것(website first)을 구분하세요.',
      },
      owner: {
        key: 'Marcus (draft site map)',
        spots: [['Marcus', /mar[ck]us|마커스|마르쿠스/i]],
        tip: 'Julia는 고객에게 발표할 사람이고, 사이트맵 초안 담당은 Marcus예요.',
      },
      deadline: {
        key: 'By the 10th (next Wednesday)',
        spots: [['the 10th / Wednesday', /\b10(th)?\b|\btenth\b|\bwed(nesday)?\b|10일|수요일/i]],
        tip: '12일은 고객 발표일이에요. 초안 기한은 10일(다음 주 수요일)이에요.',
      },
    },
    sample:
      'Decision: build the website first; revisit the mobile app next quarter. Action: Marcus to prepare a draft site map by the 10th (next Wednesday).',
  },
];

const minutes = {
  label: '회의록 핵심 기록',
  steps: ['note', 'check'],
  cases: minutesCases,
  fields: {
    decision: 'text',
    owner: 'short',
    deadline: 'short',
    transcript: 'flag',
    judge: { keys: () => DETAILS.map(detail => detail.id), values: JUDGES.map(item => item.id) },
  },
  problem(step, state) {
    if (step !== 'note') return null;
    const open = DETAILS.filter(detail => !filled(state[detail.id]));
    return open.length
      ? {
          message: `${open.map(detail => detail.label).join(', ')} 칸이 비어 있어요. 세 항목을 모두 적어야 비교할 수 있어요. 잘 들리지 않으면 다시 듣거나 대본을 펼쳐도 돼요.`,
          target: `[data-wm-field="${open[0].id}"]`,
        }
      : null;
  },
  speech(key, state, kase) {
    return key === 'brief' ? kase.brief : '';
  },
  view(state, kase, ui) {
    const stop = button('재생 멈추기', 'data-wm-action="stop"');
    if (state.step === 'note') {
      const [decision, owner, deadline] = DETAILS;
      return (
        ui.head('마무리 발언을 듣고 세 가지를 기록하세요') +
        panel(`${ui.cases}<p>${esc(kase.setup)}</p>
          ${row(
            `${listen('brief', '발언 듣기')}${stop}${button(
              ui.transcriptOpen ? '대본 접기' : '대본 펼치기',
              `data-wm-action="transcript" aria-expanded="${ui.transcriptOpen}" aria-controls="wm-transcript"`,
            )}`,
          )}
          ${note('이 기기의 영어 읽기 음성(TTS)으로 재생하며, 녹음하거나 외부로 보내지 않아요. 몇 번이든 다시 들을 수 있어요.')}
          ${note('듣기 어렵거나 음성이 나오지 않으면 대본을 펼쳐 읽어도 됩니다. 대본은 음성과 똑같은 문장이고, 펼친 사실은 기록에 남지만 불이익은 없어요.')}
          <div role="status" data-wm-transcript-status>${state.transcript ? note(TRANSCRIPT_USED) : ''}</div>
          <div id="wm-transcript" data-wm-transcript${ui.transcriptOpen ? '' : ' hidden'}>${note(`대본 — ${kase.speaker}의 발언 (음성과 같은 문장)`)}${prompt(kase.brief)}</div>`) +
        form(
          `<h3>회의록 기록</h3>${note('세 항목을 따로 적으세요. 영어로 적는 것을 권하지만, 들은 내용을 정확히 남기는 것이 먼저예요.')}
          ${area('decision', `${decision.label} — ${decision.hint}`, state.decision, 2)}
          ${line('owner', `${owner.label} — ${owner.hint}`, state.owner)}
          ${line('deadline', `${deadline.label} — ${deadline.hint}`, state.deadline)}`,
          '기준 답안과 비교하기',
        )
      );
    }
    const compared = DETAILS.map(detail => {
      const keyed = kase.details[detail.id];
      return panel(`<h3>${esc(detail.label)}</h3>
        <dl><dt>내 기록</dt><dd data-wm-mine>${lines(state[detail.id])}</dd>
          <dt>기준 답안 (이 사례의 정답 키)</dt><dd lang="en">${esc(keyed.key)}</dd></dl>
        ${spotNote('단어 찾기 (채점이 아니에요)', state[detail.id], keyed.spots)}${note(`듣기 포인트: ${keyed.tip}`)}
        ${radios(
          `judge-${detail.id}`,
          `직접 판단 — 내 ${detail.label} 기록은 기준 답안과`,
          JUDGES,
          state.judge[detail.id],
          `data-wm-map="judge" data-wm-key="${detail.id}"`,
        )}`);
    }).join('');
    return (
      ui.head('제출 완료 · 항목별로 기준 답안과 비교하세요') +
      panel(`${note(`대본 사용: ${state.transcript ? '제출 전에 대본을 펼쳐 봤어요.' : '제출 전에 대본을 펼치지 않았어요.'} 어느 쪽이든 불이익은 없고, 기록에 사실 그대로 남아요.`)}
        ${note('단어 찾기는 기준 답안의 핵심어가 내 기록에 있는지만 봅니다. 찾지 못했다고 틀린 것은 아니니, 뜻이 같은지는 직접 판단해 표시하세요.')}`) +
      compared +
      panel(`<h3>발언 다시 확인</h3>${row(`${listen('brief', '발언 다시 듣기')}${stop}`)}
        ${note(`대본 — ${kase.speaker}의 발언 (제출 후에는 항상 보여요)`)}${prompt(kase.brief)}
        ${example('예시 회의록 (형식 참고용)', kase.sample)}${finishRow()}`)
    );
  },
  rows(state, kase) {
    return [
      { label: '사례', text: `${kase.title} — ${kase.speaker}의 회의 마무리 발언을 듣고 기록` },
      {
        label: '대본 사용 (불이익 없음)',
        text: state.transcript ? '제출 전에 대본을 펼쳐 봄' : '제출 전에 대본을 펼치지 않음',
      },
      ...DETAILS.flatMap(detail => [
        { label: `${detail.label} · 내 기록`, text: state[detail.id].trim() },
        { label: `${detail.label} · 기준 답안`, text: kase.details[detail.id].key },
      ]),
      {
        label: '직접 판단 (자기 점검)',
        text: DETAILS.map(detail => `${detail.label}: ${judgeLabel(state.judge[detail.id])}`).join(
          '\n',
        ),
      },
      { label: '예시 회의록', text: kase.sample },
    ];
  },
};

const ACTIVITIES = { handover, clarify, pushback, minutes };

/* ---------- draft handling ---------- */

// Field specs: 'text' | 'short' | 'flag' | 'checks' | kase => allowed values | {keys(kase), values}.
function readField(spec, value, kase) {
  if (spec === 'text') return clip(value, LONG);
  if (spec === 'short') return clip(value, SHORT);
  if (spec === 'flag') return value === true;
  if (spec === 'checks') {
    return Array.isArray(value)
      ? [
          ...new Set(
            value.filter(mark => Number.isInteger(mark) && mark >= 0 && mark < MAX_CHECKS),
          ),
        ].sort((a, b) => a - b)
      : [];
  }
  if (typeof spec === 'function') return spec(kase).includes(value) ? value : '';
  const source = value && typeof value === 'object' ? value : {};
  return Object.fromEntries(
    spec
      .keys(kase)
      .filter(key => spec.values.includes(source[key]))
      .map(key => [key, source[key]]),
  );
}

function fresh(activity, kind, kase) {
  const state = { kind, caseId: kase.id, step: activity.steps[0] };
  for (const [name, spec] of Object.entries(activity.fields))
    state[name] = readField(spec, undefined, kase);
  return state;
}

// A new attempt starts on the case after the one in the newest record of this activity.
function suggestCase(activity, kind, records) {
  const last = records.find(
    record =>
      typeof record?.activityId === 'string' && record.activityId.toLowerCase().includes(kind),
  );
  const text = last
    ? [last.title, ...(Array.isArray(last.rows) ? last.rows.map(item => item?.text) : [])]
        .filter(value => typeof value === 'string')
        .join('\n')
    : '';
  const used = activity.cases.findIndex(item => text.includes(item.title));
  return activity.cases[(used + 1) % activity.cases.length];
}

function restore(activity, kind, draft, records) {
  const source = draft && typeof draft === 'object' && !Array.isArray(draft) ? draft : {};
  const kase = source.kind === kind && activity.cases.find(item => item.id === source.caseId);
  if (!kase) return fresh(activity, kind, suggestCase(activity, kind, records));
  const state = fresh(activity, kind, kase);
  for (const [name, spec] of Object.entries(activity.fields))
    state[name] = readField(spec, source[name], kase);
  // Never resume past a step whose answers did not survive.
  const wanted = Math.max(0, activity.steps.indexOf(source.step));
  const gap = activity.steps.findIndex(step => activity.problem(step, state, kase));
  state.step = activity.steps[gap < 0 ? wanted : Math.min(wanted, gap)];
  return state;
}

/* ---------- entry point ---------- */

export function mountMeetings(root, id, ctx) {
  if (!root) return () => {};
  const host = ctx && typeof ctx === 'object' ? ctx : {};
  const kind = KINDS.find(name =>
    String(id ?? '')
      .toLowerCase()
      .includes(name),
  );
  const activity = ACTIVITIES[kind];
  if (!activity) {
    root.innerHTML =
      '<p class="wl-error" role="alert">이 활동을 불러오지 못했어요. 목록으로 돌아가 다시 선택해 주세요.</p>';
    return () => {};
  }

  const saved = savedHint(Array.isArray(host.saved) ? host.saved : []);
  let state;
  try {
    state = restore(activity, kind, host.draft, Array.isArray(host.records) ? host.records : []);
  } catch {
    state = fresh(activity, kind, activity.cases[0]);
  }
  let disposed = false;
  let finished = false;
  let transcriptOpen = false;
  let storageWarned = false;

  const current = () => activity.cases.find(item => item.id === state.caseId) || activity.cases[0];
  const notify = message => {
    try {
      host.notify?.(message);
    } catch {
      /* the toast is optional */
    }
  };
  const stopSpeech = () => {
    try {
      host.stopSpeech?.();
    } catch {
      /* nothing is playing */
    }
  };

  function persist() {
    if (disposed || finished || typeof host.saveDraft !== 'function') return;
    try {
      host.saveDraft(JSON.parse(JSON.stringify(state)));
    } catch {
      if (!storageWarned)
        notify('작성 중인 내용을 이 기기에 보관하지 못했어요. 화면을 벗어나면 사라질 수 있어요.');
      storageWarned = true;
    }
  }

  function render(moveFocus) {
    const kase = current();
    const ui = {
      saved,
      transcriptOpen,
      head: title =>
        `<header class="wl-stack"><p class="wl-note">${esc(activity.label)} · ${esc(kase.title)} · ${
          activity.steps.indexOf(state.step) + 1
        }/${activity.steps.length}단계</p><h2 tabindex="-1" data-wm-heading>${esc(title)}</h2></header>`,
      cases:
        state.step === activity.steps[0]
          ? `<div class="wl-row" role="group" aria-label="연습 사례 선택">${activity.cases
              .map((item, index) =>
                button(
                  `사례 ${index + 1} · ${item.title}`,
                  `data-wm-case="${item.id}" aria-pressed="${item.id === kase.id}"`,
                ),
              )
              .join('')}</div>`
          : '',
    };
    root.innerHTML = `<div class="wl-stack" data-wm-activity="${kind}" data-wm-step="${state.step}" data-wm-current="${kase.id}">${activity.view(state, kase, ui)}</div>`;
    if (moveFocus) root.querySelector('[data-wm-heading]')?.focus();
  }

  function clearError() {
    root.querySelector('[data-wm-error]')?.replaceChildren();
    for (const field of root.querySelectorAll('[aria-invalid]')) {
      field.removeAttribute('aria-invalid');
      field.removeAttribute('aria-describedby');
    }
  }

  function showError({ message, target }) {
    clearError();
    const slot = root.querySelector('[data-wm-error]');
    if (slot) slot.innerHTML = `<p class="wl-error" role="alert" id="wm-error">${esc(message)}</p>`;
    const field = target ? root.querySelector(target) : null;
    if (!field) return;
    if (field.type !== 'radio') {
      field.setAttribute('aria-invalid', 'true');
      field.setAttribute('aria-describedby', 'wm-error');
    }
    field.focus();
  }

  function read(field) {
    const { wmField, wmMap, wmKey, wmCheck } = field.dataset;
    if (wmCheck !== undefined && Array.isArray(state.checks)) {
      const marks = new Set(state.checks);
      if (field.checked) marks.add(Number(wmCheck));
      else marks.delete(Number(wmCheck));
      state.checks = readField('checks', [...marks]);
    } else if (field.type === 'radio' && !field.checked) {
      return;
    } else if (wmMap && Object.hasOwn(activity.fields, wmMap)) {
      state[wmMap] = readField(
        activity.fields[wmMap],
        { ...state[wmMap], [wmKey]: field.value },
        current(),
      );
    } else if (wmField && Object.hasOwn(activity.fields, wmField)) {
      state[wmField] = readField(activity.fields[wmField], field.value, current());
    }
  }

  // Submitting reads the controls again, so values set without an input event still count.
  function collect() {
    for (const field of root.querySelectorAll('[data-wm-field],[data-wm-map],[data-wm-check]'))
      read(field);
  }

  function go(step) {
    stopSpeech();
    transcriptOpen = false;
    state.step = step;
    persist();
    render(true);
  }

  function advance() {
    if (disposed || finished) return;
    collect();
    const index = activity.steps.indexOf(state.step);
    const problem = activity.problem(state.step, state, current());
    if (problem) {
      persist();
      showError(problem);
      return;
    }
    if (index < activity.steps.length - 1) go(activity.steps[index + 1]);
  }

  function switchCase(caseId) {
    const kase = activity.cases.find(item => item.id === caseId);
    if (!kase || kase.id === state.caseId || state.step !== activity.steps[0]) return;
    collect();
    const hadText = Object.entries(activity.fields).some(
      ([name, spec]) => (spec === 'text' || spec === 'short') && filled(state[name]),
    );
    // A blank draft holds '', [], {} and false, so judge each field by shape. Opening the transcript is not written work.
    const hadWork =
      hadText ||
      Object.entries(activity.fields).some(([name, spec]) => {
        const value = state[name];
        if (spec === 'flag' || spec === 'text' || spec === 'short') return false;
        if (typeof value === 'string') return value !== '';
        return Boolean(value) && typeof value === 'object' && Object.keys(value).length > 0;
      });
    if (hadWork) {
      const focused = root.ownerDocument?.activeElement;
      let agreed = false;
      try {
        agreed =
          window.confirm(
            '사례를 바꾸면 지금 사례에 적거나 고른 내용이 모두 지워져요. 바꿀까요?',
          ) === true;
      } catch {
        /* no dialog available: keep the draft */
      }
      if (disposed) return;
      if (!agreed) {
        // Nothing is reset, re-rendered or saved; only hand focus back if the dialog took it.
        if (focused && root.contains(focused) && root.ownerDocument.activeElement !== focused)
          focused.focus();
        return;
      }
    }
    stopSpeech();
    transcriptOpen = false;
    state = fresh(activity, kind, kase);
    persist();
    render(false);
    root.querySelector(`[data-wm-case="${kase.id}"]`)?.focus();
    notify(hadText ? '사례를 바꿨어요. 이전 사례에 적은 내용은 비웠어요.' : '사례를 바꿨어요.');
  }

  function say(key) {
    const text = activity.speech(key, state, current());
    if (!text) return;
    if (typeof host.speak !== 'function') {
      notify(
        kind === 'minutes'
          ? '이 화면에서는 음성을 재생할 수 없어요. 대본을 펼쳐 읽어 주세요.'
          : '이 화면에서는 음성을 재생할 수 없어요.',
      );
      return;
    }
    try {
      host.speak(text);
    } catch {
      notify('영어 음성을 재생하지 못했어요.');
    }
  }

  function toggleTranscript(control) {
    const region = root.querySelector('[data-wm-transcript]');
    if (!region || state.step !== activity.steps[0]) return;
    transcriptOpen = !transcriptOpen;
    region.hidden = !transcriptOpen;
    control.setAttribute('aria-expanded', String(transcriptOpen));
    control.textContent = transcriptOpen ? '대본 접기' : '대본 펼치기';
    if (!transcriptOpen || state.transcript) return;
    state.transcript = true;
    persist();
    const status = root.querySelector('[data-wm-transcript-status]');
    if (status) status.innerHTML = note(TRANSCRIPT_USED);
  }

  function finish(control) {
    if (disposed || finished || state.step !== activity.steps.at(-1)) return;
    collect();
    const kase = current();
    const gap = activity.steps.find(step => activity.problem(step, state, kase));
    if (gap) {
      go(gap);
      return;
    }
    const review = {
      title: `${activity.label} · ${kase.title}`,
      rows: activity
        .rows(state, kase)
        .filter(item => filled(item.text))
        .map(item => ({ label: item.label, text: clip(item.text, ROW) })),
    };
    finished = true;
    control.disabled = true;
    stopSpeech();
    try {
      if (typeof host.finish !== 'function') throw new Error('finish is unavailable');
      host.finish(review);
    } catch {
      finished = false;
      if (disposed) return;
      control.disabled = false;
      showError({
        message:
          '기록을 저장하지 못했어요. 잠시 후 다시 눌러 주세요. 작성한 내용은 이 화면에 그대로 있어요.',
      });
    }
  }

  root.onsubmit = event => {
    event.preventDefault();
    advance();
  };

  root.onclick = event => {
    const control = event.target instanceof Element ? event.target.closest('button') : null;
    if (!control || !root.contains(control) || control.disabled || disposed) return;
    const { wmCase, wmSpeak, wmAction } = control.dataset;
    // The second click of a double-click can land on the next step's button; never let it submit twice.
    if (
      event.detail > 1 &&
      (wmCase || wmAction === 'finish' || wmAction === 'back' || control.type === 'submit')
    ) {
      event.preventDefault();
      return;
    }
    if (wmCase) switchCase(wmCase);
    else if (wmSpeak) say(wmSpeak);
    else if (wmAction === 'stop') stopSpeech();
    else if (wmAction === 'transcript') toggleTranscript(control);
    else if (wmAction === 'finish') finish(control);
    else if (wmAction === 'back' && activity.back?.[state.step] && !finished) {
      collect();
      go(activity.back[state.step]);
    }
  };

  const onEdit = event => {
    if (disposed || finished || !(event.target instanceof Element)) return;
    if (!event.target.matches('[data-wm-field],[data-wm-map],[data-wm-check]')) return;
    read(event.target);
    clearError();
    persist();
  };
  root.oninput = onEdit;
  root.onchange = onEdit;

  render(false);

  return () => {
    if (disposed) return;
    disposed = true;
    root.onsubmit = root.onclick = root.oninput = root.onchange = null;
    stopSpeech();
  };
}
