// Cadence · CAD-006-C — workplace studio: follow-up email, briefing retake, revision.
//
// One entry point and no hub imports. Each activity renders plain .wl-* markup into
// the root the hub hands over, scopes its listeners to one AbortController and
// returns a synchronous cleanup. Recorded audio only ever lives in this module's
// memory; drafts and records receive text, self-check outcomes and durations.

const LIMITS = Object.freeze({
  subject: 140, // email subject, characters
  body: 2400, // email body, characters
  note: 400, // short learner notes
  typedTake: 1200, // one typed take
  source: 4000, // an original text read back from sessions or records
  second: 4000, // an accepted second draft: exactly what the hub keeps in one record row
  secondExtra: 800, // how far a second draft may outgrow its original, within `second`
  secondSaved: 4800, // drafts saved under the earlier cap are read whole, never cut on load
  feedback: 500, // one feedback item
  takeMs: 90_000, // a recorded take stops itself here
  takeMinMs: 1_000, // anything shorter is treated as an accidental tap
  takeBytes: 12_000_000,
  diffWords: 900, // above this the word comparison is skipped
});

/* ---------- shared helpers ---------- */

const ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};
const esc = value => String(value ?? '').replace(/[&<>"'`]/g, ch => ESCAPES[ch]);
const lines = value => esc(value).replace(/\r\n?|\n/g, '<br>');
const plain = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
const list = value => (Array.isArray(value) ? value : []);

// Stored strings are untrusted: drop control characters (keeping tab and line
// breaks) and invisible format characters such as bidi overrides, then bound.
const UNSAFE = /(?![\t\n\r])[\p{Cc}\p{Cf}]/gu;
const clean = (value, max) =>
  typeof value === 'string' ? value.replace(UNSAFE, '').slice(0, max) : '';

const countWords = value => (value.trim() ? value.trim().split(/\s+/).length : 0);
const squash = value => value.replace(/\s+/g, ' ').trim();
const clock = ms => {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

const dayFormat = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric' });
const dayLabel = value => {
  const time =
    typeof value === 'string' || typeof value === 'number' ? new Date(value) : new Date(NaN);
  return Number.isNaN(time.getTime()) ? '' : dayFormat.format(time);
};

// Lets two panels sit side by side inside a .wl-row whatever the row's own layout is.
const COLUMN = 'style="flex:1 1 20rem;min-width:0;align-self:stretch"';

const button = (act, label, primary = false, more = '') =>
  `<button type="button" class="${primary ? 'wl-primary' : 'wl-secondary'}" data-studio-act="${act}"${more ? ` ${more}` : ''}>${esc(label)}</button>`;

const errorSlot = name =>
  `<p class="wl-error" role="alert" data-studio-error="${name}" hidden></p>`;

const choices = (name, options, current, disabled = false) =>
  `<div class="wl-options">${options
    .map(
      option =>
        `<label><input type="radio" name="${name}" value="${esc(option.id)}"${option.id === current ? ' checked' : ''}${disabled ? ' disabled' : ''}> ` +
        (option.detail
          ? `<span><strong>${esc(option.label)}</strong> <span class="wl-note">${esc(option.detail)}</span></span>`
          : `<span>${esc(option.label)}</span>`) +
        '</label>',
    )
    .join('')}</div>`;

// Destructive steps are confirmed inline, never with a blocking system dialog.
const confirmRow = (act, question, yes) =>
  `<div class="wl-row" role="group" data-studio-confirm="${act}"><p class="wl-note">${esc(question)}</p>${button(act, yes, true)}${button('keep', '취소')}</div>`;

function showError(root, name, message, focus) {
  const slot = root.querySelector(`[data-studio-error="${name}"]`);
  if (slot) {
    slot.textContent = message;
    slot.hidden = false;
  }
  if (focus) root.querySelector(focus)?.focus();
}

function clearErrors(root) {
  for (const slot of root.querySelectorAll('[data-studio-error]:not([hidden])')) {
    slot.hidden = true;
    slot.textContent = '';
  }
}

// The hub contract, read defensively: a missing or throwing callback must never
// take an activity down with it.
function hubOf(ctx) {
  const source = plain(ctx);
  const safe =
    name =>
    (...args) => {
      try {
        return typeof source[name] === 'function' ? source[name](...args) : undefined;
      } catch {
        return undefined;
      }
    };
  return {
    draft: plain(source.draft),
    records: list(source.records),
    sessions: list(source.sessions),
    // Set only when the learner arrives from one specific email record's review.
    preferredSourceId: typeof source.preferredSourceId === 'string' ? source.preferredSourceId : '',
    saveDraft: safe('saveDraft'),
    speak: safe('speak'),
    stopSpeech: safe('stopSpeech'),
    notify: safe('notify'),
    finish: typeof source.finish === 'function' ? payload => source.finish(payload) : null,
  };
}

function wire(root) {
  const controller = new AbortController();
  const { signal } = controller;
  return {
    signal,
    on(type, handler, capture = false) {
      root.addEventListener(type, handler, { signal, capture });
    },
    act(actions) {
      root.addEventListener(
        'click',
        event => {
          const control =
            event.target instanceof Element
              ? event.target.closest('button[data-studio-act]')
              : null;
          if (!control || !root.contains(control) || control.disabled) return;
          const run = Object.hasOwn(actions, control.dataset.studioAct)
            ? actions[control.dataset.studioAct]
            : null;
          run?.(control);
        },
        { signal },
      );
    },
    stop() {
      controller.abort();
    },
  };
}

// Typing is saved shortly after it pauses and immediately on blur. Once a record
// has been handed to the hub the draft is never written again, so finishing
// cannot resurrect a draft the hub has just cleared.
function keepDraft(hub, snapshot) {
  let timer = 0;
  let held = false;
  const write = () => {
    clearTimeout(timer);
    timer = 0;
    if (!held) hub.saveDraft(snapshot());
  };
  return {
    soon() {
      if (!held && !timer) timer = setTimeout(write, 400);
    },
    now: write,
    clear() {
      clearTimeout(timer);
      timer = 0;
      if (!held) hub.saveDraft({});
    },
    hold() {
      clearTimeout(timer);
      timer = 0;
      held = true;
    },
    release() {
      held = false;
    },
    close() {
      if (timer) write();
      held = true;
    },
  };
}

function handIn(hub, keeper, root, slot, payload) {
  if (!hub.finish) {
    showError(
      root,
      slot,
      '기록을 저장할 수 없어요. 목록으로 돌아갔다가 이 활동을 다시 열어 주세요.',
    );
    return;
  }
  keeper.hold();
  try {
    hub.finish(payload);
  } catch {
    keeper.release();
    showError(root, slot, '기록을 저장하지 못했어요. 잠시 뒤 다시 눌러 주세요.');
  }
}

const titlesOf = (records, activityId) =>
  records
    .filter(record => record && record.activityId === activityId)
    .map(record => clean(record.title, 200));

// Newest-first record titles decide what counts as fresh: the first item never
// practised, otherwise the one practised longest ago.
function freshIndex(items, titles) {
  let best = 0;
  let bestAge = -1;
  items.forEach((item, index) => {
    const seen = titles.findIndex(title => title.includes(item.title));
    const age = seen < 0 ? Infinity : seen;
    if (age > bestAge) {
      best = index;
      bestAge = age;
    }
  });
  return best;
}

/* ==========================================================================
   Follow-up email — first-draft structure check
   ========================================================================== */

const LEVELS = [
  { id: 'clear', label: '분명해요' },
  { id: 'vague', label: '있지만 흐릿해요' },
  { id: 'missing', label: '빠졌어요' },
];

const EMAIL_GOALS = [
  {
    id: 'request',
    title: '요청',
    statement: '받는 사람이 해야 할 일을 한 문장으로 바로 찾을 수 있다.',
    ask: '내 본문에서 “이것을 해 주세요”에 해당하는 문장 하나를 손가락으로 짚을 수 있나요?',
    advice: {
      clear:
        '요청 문장이 본문 앞쪽에 한 문장으로 서 있는지만 다시 확인하세요. 요청이 하나라면 문장도 하나면 충분해요.',
      vague:
        '요청이 배경 설명에 섞여 있다면 따로 떼어 Could you …?로 시작하는 한 문장으로 만드세요. 한 문장에는 요청 하나만 넣어요.',
      missing:
        '무엇을 해 달라는지 동사(send, share, confirm)가 들어간 요청 문장을 하나 추가하세요. 상황 카드의 “요청할 일”을 영어 한 문장으로 옮기면 돼요.',
    },
  },
  {
    id: 'deadline',
    title: '기한',
    statement: '언제까지인지 요일과 시각으로 알 수 있다.',
    ask: '받는 사람이 내 메일만 보고 달력에 마감 시각을 적을 수 있나요?',
    advice: {
      clear:
        '기한 옆에 이유(so that …, because …)가 붙어 있는지 확인하세요. 이유가 있으면 받는 사람이 우선순위를 정하기 쉬워요.',
      vague:
        'soon, as soon as possible 같은 말 대신 요일과 시각을 쓰세요. by + 요일 + at + 시각 순서가 가장 읽기 쉬워요.',
      missing:
        '요청 문장 바로 뒤에 기한 문장을 추가하세요. 상황 카드의 요일과 시각을 by …로 쓰고, 왜 그때까지 필요한지 한 구절을 붙여요.',
    },
  },
  {
    id: 'context',
    title: '맥락과 제목',
    statement: '제목과 첫 두 문장만 읽어도 어떤 건의 후속 메일인지 알 수 있다.',
    ask: '제목과 인사 다음 문장만 읽은 사람이 “아, 그 건이구나” 하고 알아차릴 수 있나요?',
    advice: {
      clear: '제목만 읽어도 무슨 건인지와 필요한 행동이 함께 보이는지 한 번 더 확인하세요.',
      vague:
        '첫 문장에서 언제 어떤 자리(통화, 회의)의 후속인지 밝히고, 제목에는 요청 대상과 기한을 넣어 보세요.',
      missing:
        '인사 다음 첫 문장에 어떤 만남의 후속 메일인지 쓰세요. 제목이 Hello나 Question처럼 넓다면 요청 대상이 드러나게 바꾸세요.',
    },
  },
];

// Row labels of a finished email record. The revision activity reads these same
// labels back, so the two sides only ever change together.
const EMAIL_ROWS = {
  situation: '상황',
  recipient: '받는 사람',
  request: '요청할 일',
  deadline: '기한',
  subject: '내 제목 (첫 초안)',
  body: '내 본문 (첫 초안)',
  check: goal => `자기 점검 · ${goal.title}`,
  note: '다음에 고칠 점 (내 메모)',
  model: '참고 예시 (정답 아님)',
};

// probes: plain word searches used for the "자동 확인" lines, never for grading.
const EMAIL_CASES = [
  {
    id: 'quote',
    title: '수정 견적서 요청',
    situation:
      '화요일 통화에서 포장재 공급업체와 주문 수량을 1,500개에서 2,000개로 늘리기로 이야기했습니다. 금요일 오전 예산 검토 자료에 넣으려면 바뀐 수량으로 다시 계산한 견적서가 필요합니다.',
    recipient: 'Marta Kowalczyk',
    role: '포장재 공급업체 영업 담당자',
    request: '2,000개 기준으로 수정한 견적서를 보내 달라고 하기',
    deadline: '목요일 오후 3시까지',
    why: '금요일 오전 예산 검토에 넣어야 함',
    terms: [
      ['견적서', 'quote'],
      ['수량', 'quantity'],
      ['예산 검토', 'budget review'],
    ],
    probes: {
      name: /\bmarta\b/i,
      object: [/\bquot(?:e|es|ation|ations)\b/i, 'quote'],
      day: [/\bthu(?:r|rs|rsday)?\b/i, 'Thursday'],
      time: [/\b3(?::00)?\s*p\.?\s?m\b|\b15:00\b/i, '3 p.m.'],
      origin: [/\btuesday\b|\bcall\b|\bspoke\b|\bdiscuss/i, '화요일 통화'],
    },
    model: {
      subject: 'Revised quote for 2,000 units needed by Thursday 3 p.m.',
      body: [
        ['', 'Hi Marta,'],
        ['context', 'Thank you for walking us through the packaging options on Tuesday’s call.'],
        [
          'request',
          'As we discussed, we would like to increase our order from 1,500 to 2,000 units. Could you send us a revised quote for the new quantity?',
        ],
        [
          'deadline',
          'We would need it by Thursday at 3 p.m. so that I can include it in Friday morning’s budget review.',
        ],
        ['', 'Best regards,\n[Your name]'],
      ],
    },
  },
  {
    id: 'checklist',
    title: '회의 자료 공유 요청',
    situation:
      '월요일 온보딩 개선 회의에서 인사운영팀 동료가 새 체크리스트 초안을 화면으로만 보여 주었습니다. 수요일 오후에 팀장에게 보낼 회의 요약에 그 파일을 첨부해야 합니다.',
    recipient: 'Daniel Okafor',
    role: '인사운영팀 동료',
    request: '회의에서 보여 준 온보딩 체크리스트 파일을 공유해 달라고 하기',
    deadline: '수요일 정오까지',
    why: '수요일 오후에 팀장에게 회의 요약을 보내야 함',
    terms: [
      ['체크리스트', 'checklist'],
      ['첨부하다', 'attach'],
      ['회의 요약', 'meeting summary'],
    ],
    probes: {
      name: /\bdaniel\b/i,
      object: [/\bcheck\s?lists?\b/i, 'checklist'],
      day: [/\bwed(?:s|nesday)?\b/i, 'Wednesday'],
      time: [/\bnoon\b|\bmidday\b|\b12(?::00)?\s*p\.?\s?m\b|\b12:00\b/i, 'noon'],
      origin: [/\bmonday\b|\bmeeting\b|\bpresent/i, '월요일 회의'],
    },
    model: {
      subject: 'Onboarding checklist file needed by Wednesday noon',
      body: [
        ['', 'Hi Daniel,'],
        ['context', 'Thanks for presenting the new onboarding checklist in Monday’s meeting.'],
        [
          'request',
          'Could you share the checklist file with me? I would like to attach it to the meeting summary for our team lead.',
        ],
        [
          'deadline',
          'It would be great to have it by Wednesday at noon, as the summary goes out that afternoon.',
        ],
        ['', 'Thanks in advance,\n[Your name]'],
      ],
    },
  },
  {
    id: 'accounts',
    title: '체험 계정 명단 요청',
    situation:
      '수요일 제품 시연이 끝난 뒤 고객사가 다음 주 월요일부터 2주 체험을 시작하기로 했습니다. 계정을 미리 만들어 두려면 체험에 참여할 직원 다섯 명의 이름과 업무용 이메일 주소가 필요합니다.',
    recipient: 'Hana Lindqvist',
    role: '고객사 프로젝트 책임자',
    request: '체험에 참여할 다섯 명의 이름과 업무용 이메일 주소를 보내 달라고 하기',
    deadline: '금요일 오전 10시까지',
    why: '월요일 체험 시작 전에 계정을 만들어야 함',
    terms: [
      ['체험', 'trial'],
      ['계정', 'account'],
      ['업무용 이메일 주소', 'work email address'],
    ],
    probes: {
      name: /\bhana\b|\blindqvist\b/i,
      object: [
        /\bnames?\b|\be-?mails?\b|\baddress(?:es)?\b|\blist\b/i,
        'names and email addresses',
      ],
      day: [/\bfri(?:day)?\b/i, 'Friday'],
      time: [/\b10(?::00)?\s*a\.?\s?m\b|\b10:00\b/i, '10 a.m.'],
      origin: [/\bwednesday\b|\bdemo(?:nstration)?\b/i, '수요일 시연'],
    },
    model: {
      subject: 'Trial accounts: names and emails needed by Friday 10 a.m.',
      body: [
        ['', 'Dear Hana,'],
        [
          'context',
          'Thank you for joining Wednesday’s demo. We are glad your team would like to start the two-week trial on Monday.',
        ],
        [
          'request',
          'To set up the trial accounts, could you send me the names and work email addresses of the five people who will take part?',
        ],
        [
          'deadline',
          'If I have the list by Friday at 10 a.m., everything will be ready before Monday’s start.',
        ],
        ['', 'Kind regards,\n[Your name]'],
      ],
    },
  },
  {
    id: 'room',
    title: '회의실 예약 변경 확인',
    situation:
      '사내 교육 워크숍 날짜가 강사 사정으로 12일에서 14일로 바뀌었습니다. 오늘 오전 통화에서 시설 담당자가 4B 회의실 예약을 옮길 수 있는지 알아보겠다고 했습니다. 참가자 안내 메일은 수요일 오전에 나가야 합니다.',
    recipient: 'Tomás Rivera',
    role: '시설 예약 담당자',
    request: '4B 회의실 예약을 14일로 옮길 수 있는지 확인해 달라고 하기',
    deadline: '화요일 오후 5시까지',
    why: '수요일 오전에 참가자 안내 메일을 보내야 함',
    terms: [
      ['예약', 'booking'],
      ['옮기다', 'move'],
      ['참가자', 'participant'],
    ],
    probes: {
      name: /\btom[aá]s\b|\brivera\b/i,
      object: [/\broom\b|\b4b\b|\bbooking\b|\breservation\b/i, 'Room 4B booking'],
      day: [/\btue(?:s|sday)?\b/i, 'Tuesday'],
      time: [/\b5(?::00)?\s*p\.?\s?m\b|\b17:00\b/i, '5 p.m.'],
      origin: [/\bthis morning\b|\bcall\b|\bspoke\b|\bphone\b/i, '오늘 오전 통화'],
    },
    model: {
      subject: 'Room 4B: please confirm the move to the 14th by Tuesday 5 p.m.',
      body: [
        ['', 'Hi Tomás,'],
        [
          'context',
          'Thanks for looking into the room change when we spoke this morning. As I mentioned, the workshop has moved from the 12th to the 14th.',
        ],
        ['request', 'Could you confirm whether the Room 4B booking can be moved to the 14th?'],
        [
          'deadline',
          'I need to know by Tuesday at 5 p.m. because the invitation to participants goes out on Wednesday morning.',
        ],
        ['', 'Best regards,\n[Your name]'],
      ],
    },
  },
];

const modelText = item =>
  `Subject: ${item.model.subject}\n\n${item.model.body.map(([, text]) => text).join('\n\n')}`;

function modelPart(item, goalId) {
  const part = item.model.body
    .filter(([goal]) => goal === goalId)
    .map(([, text]) => text)
    .join('\n');
  return goalId === 'context' ? `Subject: ${item.model.subject}\n${part}` : part;
}

function emailHints(item, subject, body) {
  const { name, object, day, time, origin } = item.probes;
  const found = (probe, text, yes, no) => (probe.test(text) ? yes : no);
  const requestForm =
    /\b(?:could|would|can|will) you\b|\bplease\b|\bwould it be possible\b|\bI(?:'|’)d (?:appreciate|be grateful)\b|\bI would (?:appreciate|be grateful)\b/i;
  return {
    request: [
      found(
        requestForm,
        body,
        '요청 표현(Could you …, please 등)이 본문에 있어요.',
        'Could you …, please 같은 요청 표현을 본문에서 찾지 못했어요.',
      ),
      found(
        object[0],
        body,
        `요청 대상(${object[1]})을 가리키는 단어가 본문에 있어요.`,
        `요청 대상(${object[1]})을 가리키는 단어를 본문에서 찾지 못했어요.`,
      ),
    ],
    deadline: [
      found(
        day[0],
        body,
        `요일(${day[1]})이 본문에 있어요.`,
        `요일(${day[1]})을 본문에서 찾지 못했어요.`,
      ),
      found(
        time[0],
        body,
        `시각(${time[1]})이 본문에 있어요.`,
        `시각(${time[1]})을 본문에서 찾지 못했어요.`,
      ),
    ],
    context: [
      found(
        name,
        body,
        '받는 사람의 이름이 본문에 있어요.',
        '받는 사람의 이름을 본문에서 찾지 못했어요.',
      ),
      found(
        origin[0],
        body,
        `어떤 자리의 후속인지 알려 주는 단어(${origin[1]} 관련)가 본문에 있어요.`,
        `어떤 자리의 후속인지 알려 주는 단어(${origin[1]} 관련)를 본문에서 찾지 못했어요.`,
      ),
      found(
        object[0],
        subject,
        `제목에 요청 대상(${object[1]})이 들어 있어요.`,
        `제목에서 요청 대상(${object[1]})을 찾지 못했어요.`,
      ),
    ],
  };
}

function mountEmail(root, hub) {
  const page = wire(root);
  const saved = hub.draft;
  const resumed = EMAIL_CASES.findIndex(item => item.id === saved.caseId);
  const state = {
    index: resumed >= 0 ? resumed : freshIndex(EMAIL_CASES, titlesOf(hub.records, 'email')),
    stage: 'compose', // compose → check → compare
    subject: '',
    body: '',
    checks: {},
    note: '',
    confirm: '',
  };
  const current = () => EMAIL_CASES[state.index];
  const assessed = () => EMAIL_GOALS.every(goal => state.checks[goal.id]);
  const levelOf = goal => LEVELS.find(level => level.id === state.checks[goal.id]);

  if (resumed >= 0) {
    state.subject = clean(saved.subject, LIMITS.subject);
    state.body = clean(saved.body, LIMITS.body);
    state.note = clean(saved.note, LIMITS.note);
    const savedChecks = plain(saved.checks);
    for (const goal of EMAIL_GOALS) {
      if (LEVELS.some(level => level.id === savedChecks[goal.id]))
        state.checks[goal.id] = savedChecks[goal.id];
    }
    // A later stage is only trusted when the text and answers it rests on survived.
    const written = state.subject.trim() && state.body.trim();
    if (written && saved.stage === 'compare' && assessed()) state.stage = 'compare';
    else if (written && (saved.stage === 'check' || saved.stage === 'compare'))
      state.stage = 'check';
  }

  const keeper = keepDraft(hub, () => ({
    v: 1,
    caseId: current().id,
    stage: state.stage,
    subject: state.subject,
    body: state.body,
    checks: { ...state.checks },
    note: state.note,
  }));

  function startOver(index) {
    Object.assign(state, {
      index,
      stage: 'compose',
      subject: '',
      body: '',
      checks: {},
      note: '',
      confirm: '',
    });
  }

  function caseCard(item, withTerms = false) {
    return `<section class="wl-panel" data-email-case="${item.id}" aria-labelledby="ws-email-case">
      <h2 id="ws-email-case" tabindex="-1">${esc(item.title)}</h2>
      <p>${esc(item.situation)}</p>
      <dl>
        <div><dt>받는 사람</dt><dd data-email-recipient><span lang="en">${esc(item.recipient)}</span> · ${esc(item.role)}</dd></div>
        <div><dt>요청할 일</dt><dd data-email-request>${esc(item.request)}</dd></div>
        <div><dt>기한</dt><dd data-email-deadline>${esc(item.deadline)} · ${esc(item.why)}</dd></div>
      </dl>
      ${
        withTerms
          ? `<details><summary>영어 단어 힌트 (필요할 때만 열기)</summary><ul>${item.terms
              .map(([ko, en]) => `<li>${esc(ko)} · <span lang="en">${esc(en)}</span></li>`)
              .join('')}</ul></details>`
          : ''
      }
    </section>`;
  }

  const draftText = () =>
    `<p lang="en"><strong>Subject:</strong> ${esc(state.subject.trim())}</p><p lang="en">${lines(state.body.trim())}</p>`;

  function composeView(item) {
    return `${caseCard(item, true)}
      <section class="wl-panel" data-email-compose aria-labelledby="ws-email-compose">
        <h2 id="ws-email-compose">첫 초안 쓰기</h2>
        <p class="wl-note"><span lang="en">${esc(item.recipient)}</span>에게 보낼 영어 후속 이메일을 쓰세요. 요청과 기한이 받는 사람 눈에 바로 들어오는지가 이번 연습의 초점이에요. 참고 예시는 자기 점검을 마친 뒤에 열려요.</p>
        <label class="wl-field"><span>제목 (Subject)</span>
          <input type="text" lang="en" maxlength="${LIMITS.subject}" autocomplete="off" spellcheck="true" data-email-subject value="${esc(state.subject)}"></label>
        <label class="wl-field"><span>본문 (Body)</span>
          <textarea lang="en" rows="10" maxlength="${LIMITS.body}" spellcheck="true" data-email-body>
${esc(state.body)}</textarea></label>
        <p class="wl-note" data-email-count>${countWords(state.body)}단어</p>
        ${errorSlot('compose')}
        <div class="wl-row">${button('check', '초안 점검하기', true)}${button('next-case', '다른 상황으로 바꾸기')}${button('clear', '작성 내용 지우기')}</div>
        ${state.confirm === 'swap' ? confirmRow('swap', '상황을 바꾸면 지금 쓴 제목과 본문이 지워져요.', '지우고 바꾸기') : ''}
        ${state.confirm === 'wipe' ? confirmRow('wipe', '지금 쓴 제목과 본문을 지울까요?', '지우기') : ''}
      </section>`;
  }

  function checkView(item) {
    const hints = emailHints(item, state.subject, state.body);
    return `${caseCard(item)}
      <section class="wl-panel" data-email-original aria-labelledby="ws-email-mine">
        <h2 id="ws-email-mine" tabindex="-1">내 첫 초안</h2>
        ${draftText()}
      </section>
      <section class="wl-panel" data-email-check aria-labelledby="ws-email-check">
        <h2 id="ws-email-check">전달 목표 세 가지 자기 점검</h2>
        <p class="wl-note">초안을 다시 읽고 목표마다 따로 판단하세요. 영어 실력 점수는 매기지 않아요. ‘자동 확인’은 단어가 들어 있는지만 찾은 참고 정보라서, 다른 말로 썼다면 놓칠 수 있어요.</p>
        ${EMAIL_GOALS.map(
          (goal, order) => `<fieldset data-email-goal="${goal.id}">
          <legend>${order + 1}. ${esc(goal.title)} — ${esc(goal.statement)}</legend>
          <p>${esc(goal.ask)}</p>
          <ul class="wl-note" aria-label="${esc(goal.title)} 자동 확인">${hints[goal.id].map(text => `<li>자동 확인 · ${esc(text)}</li>`).join('')}</ul>
          ${choices(`ws-email-${goal.id}`, LEVELS, state.checks[goal.id])}
        </fieldset>`,
        ).join('')}
        ${errorSlot('check')}
        <div class="wl-row">${button('compare', '참고 예시와 비교하기', true)}${button('edit', '초안 더 손보기')}</div>
      </section>`;
  }

  function compareView(item) {
    return `${caseCard(item)}
      <div class="wl-row" data-email-compare>
        <section class="wl-panel" data-email-original ${COLUMN} aria-labelledby="ws-email-mine">
          <h2 id="ws-email-mine" tabindex="-1">내 첫 초안 (그대로 보존)</h2>
          ${draftText()}
        </section>
        <section class="wl-panel" data-email-model ${COLUMN} aria-labelledby="ws-email-model">
          <h2 id="ws-email-model">참고 예시 (정답 아님)</h2>
          <div class="wl-example" lang="en"><p><strong>Subject:</strong> ${esc(item.model.subject)}</p>${item.model.body
            .map(([, text]) => `<p>${lines(text)}</p>`)
            .join('')}</div>
          <p class="wl-note">같은 목표를 이루는 방법은 여러 가지예요. 문장을 외우기보다 요청과 기한이 어디에 놓였는지 비교해 보세요.</p>
        </section>
      </div>
      <section class="wl-panel" data-email-coaching aria-labelledby="ws-email-coaching">
        <h2 id="ws-email-coaching">목표별 다음 걸음</h2>
        <p class="wl-note">내가 고른 자기 점검 결과에 맞춘 안내예요. 채점 결과가 아니에요.</p>
        ${EMAIL_GOALS.map(goal => {
          const level = levelOf(goal);
          return `<article data-email-result="${goal.id}" data-level="${level.id}">
            <h3>${esc(goal.title)} · 내 판단: ${esc(level.label)}</h3>
            <p>${esc(goal.advice[level.id])}</p>
            <p class="wl-note">참고 예시에서 이 목표를 맡은 부분</p>
            <p class="wl-example" lang="en">${lines(modelPart(item, goal.id))}</p>
          </article>`;
        }).join('')}
      </section>
      <section class="wl-panel" data-email-wrap aria-labelledby="ws-email-wrap">
        <h2 id="ws-email-wrap">기록하고 마치기</h2>
        <label class="wl-field"><span>다음에 고칠 점 한 가지 (선택)</span>
          <textarea rows="3" maxlength="${LIMITS.note}" data-email-note>
${esc(state.note)}</textarea></label>
        <p class="wl-note">이 활동은 첫 초안의 구조만 점검해요. 참고 예시를 본 뒤에는 첫 초안을 바꿀 수 없어요. 기록에 저장하면 고쳐 쓰기 활동에서 이 초안을 골라 두 번째 초안을 쓸 수 있어요.</p>
        ${errorSlot('wrap')}
        <div class="wl-row">${button('finish', '기록에 저장하고 마치기', true)}${button('clear', '저장하지 않고 지우기')}</div>
        ${state.confirm === 'wipe' ? confirmRow('wipe', '이 초안과 자기 점검을 저장하지 않고 지울까요?', '지우기') : ''}
      </section>`;
  }

  function render(focus) {
    const stageView =
      state.stage === 'compare' ? compareView : state.stage === 'check' ? checkView : composeView;
    root.innerHTML = `<div class="wl-stack" data-studio="email" data-stage="${state.stage}">${stageView(current())}</div>`;
    if (focus) root.querySelector(focus)?.focus();
  }

  function swapCase() {
    startOver((state.index + 1) % EMAIL_CASES.length);
    keeper.now();
    render('#ws-email-case');
  }

  page.on('input', event => {
    const field = event.target;
    if (field.matches('[data-email-subject]')) state.subject = field.value.slice(0, LIMITS.subject);
    else if (field.matches('[data-email-body]')) {
      state.body = field.value.slice(0, LIMITS.body);
      root.querySelector('[data-email-count]').textContent = `${countWords(state.body)}단어`;
    } else if (field.matches('[data-email-note]')) {
      state.note = field.value.slice(0, LIMITS.note);
      keeper.soon();
      return;
    } else return;
    state.checks = {}; // an edited draft has to be judged again
    clearErrors(root);
    keeper.soon();
  });

  page.on('change', event => {
    const field = event.target;
    if (field.matches('input[type="radio"]')) {
      const goal = EMAIL_GOALS.find(item => `ws-email-${item.id}` === field.name);
      if (!goal || !field.checked || !LEVELS.some(level => level.id === field.value)) return;
      state.checks[goal.id] = field.value;
      clearErrors(root);
    }
    keeper.now();
  });

  page.act({
    check() {
      if (state.stage !== 'compose') return;
      if (!state.subject.trim()) {
        showError(
          root,
          'compose',
          '제목이 비어 있어요. 받는 사람이 제목만 보고도 무슨 건인지 알 수 있게 영어로 써 주세요.',
          '[data-email-subject]',
        );
        return;
      }
      if (!state.body.trim()) {
        showError(
          root,
          'compose',
          '본문이 비어 있어요. 요청과 기한을 담아 영어로 써 주세요.',
          '[data-email-body]',
        );
        return;
      }
      state.stage = 'check';
      state.confirm = '';
      keeper.now();
      render('#ws-email-mine');
    },
    edit() {
      // Only before the model has been shown; afterwards the first draft is frozen.
      if (state.stage !== 'check') return;
      state.stage = 'compose';
      keeper.now();
      render('[data-email-body]');
    },
    compare() {
      if (state.stage !== 'check') return;
      const open = EMAIL_GOALS.find(goal => !state.checks[goal.id]);
      if (open) {
        showError(
          root,
          'check',
          `‘${open.title}’ 목표를 아직 판단하지 않았어요. 세 목표를 모두 직접 표시한 뒤에 참고 예시가 열려요.`,
          `input[name="ws-email-${open.id}"]`,
        );
        return;
      }
      state.stage = 'compare';
      keeper.now();
      render('#ws-email-mine');
    },
    'next-case'() {
      if (state.stage !== 'compose') return;
      if (!state.subject.trim() && !state.body.trim()) {
        swapCase();
        return;
      }
      state.confirm = 'swap';
      render('[data-studio-confirm] button');
    },
    swap: swapCase,
    clear() {
      state.confirm = 'wipe';
      render('[data-studio-confirm] button');
    },
    wipe() {
      if (state.stage === 'compare') {
        // This case's model has been shown, so the next attempt gets a fresh case.
        startOver((state.index + 1) % EMAIL_CASES.length);
        keeper.now();
        hub.notify('초안을 지웠어요. 참고 예시를 이미 본 상황이라 다른 상황을 준비했어요.');
      } else {
        startOver(state.index);
        keeper.clear();
        hub.notify('작성하던 이메일 초안을 지웠어요.');
      }
      render('[data-email-subject]');
    },
    keep() {
      state.confirm = '';
      render(state.stage === 'compose' ? '[data-email-body]' : '[data-studio-act="finish"]');
    },
    finish() {
      if (state.stage !== 'compare' || !assessed()) return;
      const item = current();
      const note = state.note.trim();
      handIn(hub, keeper, root, 'wrap', {
        title: `후속 이메일 · ${item.title}`,
        rows: [
          { label: EMAIL_ROWS.situation, text: item.situation },
          { label: EMAIL_ROWS.recipient, text: `${item.recipient} · ${item.role}` },
          { label: EMAIL_ROWS.request, text: item.request },
          { label: EMAIL_ROWS.deadline, text: `${item.deadline} · ${item.why}` },
          { label: EMAIL_ROWS.subject, text: state.subject.trim() },
          { label: EMAIL_ROWS.body, text: state.body.trim() },
          ...EMAIL_GOALS.map(goal => ({
            label: EMAIL_ROWS.check(goal),
            text: `${levelOf(goal).label} → ${goal.advice[state.checks[goal.id]]}`,
          })),
          ...(note ? [{ label: EMAIL_ROWS.note, text: note }] : []),
          { label: EMAIL_ROWS.model, text: modelText(item) },
        ],
      });
    },
  });

  render();
  return function cleanup() {
    keeper.close();
    page.stop();
  };
}

/* ==========================================================================
   Briefing retake — two takes of the same briefing, one improvement aim
   ========================================================================== */

const BRIEFINGS = [
  {
    id: 'labels',
    title: '라벨 프린터 교체 진행 상황',
    situation:
      '주간 운영 회의입니다. 팀장이 창고 라벨 프린터 교체가 어디까지 됐는지 짧게 알려 달라고 합니다.',
    listener: '운영팀장과 팀원 다섯 명',
    prompt: 'Can you give us a quick update on the label printer rollout?',
    facts: [
      '창고 12곳 중 9곳은 교체 완료',
      '남은 3곳은 드라이버 오류로 대기 중',
      'IT팀이 수요일까지 수정된 드라이버를 배포할 예정',
      '금요일까지 전체 완료 예상',
      '지금 팀에 필요한 도움은 없음',
    ],
    model:
      'Quick update on the label printers: nine of the twelve warehouses are done. The last three are waiting because of a driver error. IT will release a fixed driver by Wednesday, so we expect to finish all sites by Friday. We don’t need any help from the team right now.',
  },
  {
    id: 'video',
    title: '교육 영상 납품 일정',
    situation:
      '고객사와의 주간 통화입니다. 고객 담당자가 교육 영상이 예정대로 납품되는지 묻습니다. 현재 상태와 새 일정을 알려야 합니다.',
    listener: '고객사 교육 담당자',
    prompt: 'Where are we with the training video? Is Thursday still realistic?',
    facts: [
      '촬영과 편집은 끝남',
      '자막 검수에서 용어 오류 14건 발견',
      '원래 납품일은 목요일',
      '최종본은 다음 주 월요일로 제안',
      '목요일에는 검토용 초안 링크를 먼저 공유',
    ],
    model:
      'The filming and editing are finished, but we found fourteen terminology errors in the subtitles. Because of that, Thursday is no longer realistic for the final version. I’d like to propose next Monday instead. On Thursday, we’ll still share a draft link so you can start reviewing.',
  },
  {
    id: 'handover',
    title: '휴가 전 인수인계',
    situation:
      '내일부터 사흘 동안 휴가입니다. 업무를 대신 맡아 줄 동료가 자리를 비운 동안 꼭 알아야 할 것을 묻습니다.',
    listener: '업무를 대신 맡을 동료',
    prompt: 'What do I need to know while you’re away?',
    facts: [
      '수요일부터 금요일까지 휴가',
      '공급업체 계약 갱신은 법무팀 검토 중, 목요일에 회신 예상',
      '회신이 오면 공급업체에 그대로 전달하면 됨',
      '월간 리포트는 금요일 오전에 발송, 양식은 공유 드라이브에 있음',
      '급한 일은 메신저로 연락 가능',
    ],
    model:
      'I’m out from Wednesday to Friday, and there are two things to watch. First, the supplier contract renewal is with Legal, and they should reply on Thursday. When they do, please forward it to the supplier. Second, the monthly report needs to go out on Friday morning. The template is on the shared drive. If anything is urgent, message me.',
  },
  {
    id: 'shipment',
    title: '어제 출고 문제 보고',
    situation:
      '아침 회의에서 물류 책임자가 어제 출고에서 무슨 일이 있었는지 묻습니다. 일어난 일과 지금 상태를 보고하세요.',
    listener: '물류 책임자',
    prompt: 'What happened with yesterday’s shipments?',
    facts: [
      '어제 출고 40건 중 6건에 주소 라벨이 빠짐',
      '원인은 새 주문 양식의 주소 칸이 라벨 출력과 연결되지 않은 것',
      '양식 연결은 어제 저녁에 수정됨',
      '6건은 오늘 오전에 다시 출고 완료',
      '재발 방지를 위해 출고 전 라벨 확인 항목을 추가함',
    ],
    model:
      'Six of yesterday’s forty shipments went out without address labels. The cause was that the address field in the new order form wasn’t linked to label printing. We fixed the form last night, and all six orders were reshipped this morning. To prevent this, we’ve added a label check before dispatch.',
  },
];

// spokenOnly aims make no sense for the typed alternative and are hidden there.
const AIMS = [
  {
    id: 'lead',
    label: '결론 먼저',
    detail: '첫 문장에서 지금 상태(끝났는지, 늦는지)를 말하고 이유는 그다음에.',
    check: '2차 시도의 첫 문장이 현재 상태나 결론이었나요?',
    tips: {
      yes: '실제 회의에서도 시작 전에 “상태 한 문장”을 먼저 정해 두세요. 순서는 상태 → 이유 → 다음 일정이면 충분해요.',
      partly:
        '첫 문장 앞에 붙은 군말(As you know, Regarding …)을 빼고 상태 문장으로 바로 시작해 한 번 더 연습해 보세요.',
      no: '상태를 한국어 한 문장으로 먼저 정하고, 그 문장부터 영어로 꺼낸 뒤 나머지를 붙이는 순서로 다시 연습해 보세요.',
    },
  },
  {
    id: 'numbers',
    label: '숫자와 요일 정확하게',
    detail: '핵심 수치와 요일을 빠짐없이, 한 번씩 정확하게.',
    check: '2차 시도에서 핵심 숫자와 요일을 빠뜨리지 않고 정확하게 전했나요?',
    tips: {
      yes: '다음에는 숫자 뒤에 단위(sites, orders, a.m.)까지 붙여서 전해 보세요.',
      partly:
        '빠뜨리거나 흐려진 숫자를 하나만 골라, 그 숫자가 든 문장만 세 번 천천히 연습해 보세요.',
      no: '전달할 숫자와 요일을 크게 적어 놓고, 하나씩 짚어 가며 전하는 방식으로 다시 연습해 보세요.',
    },
  },
  {
    id: 'next',
    label: '다음 행동으로 마무리',
    detail: '마지막 문장을 누가 · 무엇을 · 언제까지로 끝내기.',
    check: '2차 시도의 마지막 문장에 다음 행동(누가 · 무엇을 · 언제)이 담겼나요?',
    tips: {
      yes: '이 마무리 틀(누가 · 무엇을 · 언제까지)을 다른 브리핑에도 그대로 써 보세요.',
      partly:
        '마지막 문장에서 누가, 무엇을, 언제까지 가운데 빠진 하나를 채워 그 문장만 다시 연습해 보세요.',
      no: '브리핑을 시작하기 전에 마지막 문장부터 정해 두세요. 담당자와 요일이 들어간 한 문장이면 돼요.',
    },
  },
  {
    id: 'short',
    label: '문장 짧게 끊기',
    detail: '한 문장에 정보 하나. and로 길게 잇지 않기.',
    check: '2차 시도에서 문장이 더 짧게 끊겼나요?',
    tips: {
      yes: '다음에는 문장마다 정보가 정말 하나씩인지 확인해 보세요.',
      partly: 'and나 so로 길게 이어진 문장 하나를 골라 두 문장으로 나눠 다시 연습해 보세요.',
      no: '전달할 내용 목록을 보며 항목 하나에 문장 하나만 쓰는 방식으로 다시 연습해 보세요.',
    },
  },
  {
    id: 'order',
    label: '순서 신호 넣기',
    detail: 'First, However, So 같은 연결어로 흐름을 드러내기.',
    check: '2차 시도에서 연결어로 내용의 순서가 드러났나요?',
    tips: {
      yes: '연결어가 내용과 맞는지도 확인해 보세요. 대조에는 However, 결과에는 So가 어울려요.',
      partly:
        '연결어가 빠진 전환 지점 한 곳을 골라 First, However, So 중 하나를 넣어 다시 연습해 보세요.',
      no: '내용을 상태 · 문제 · 다음 일정 세 덩어리로 나누고, 덩어리마다 연결어 하나로 시작해 보세요.',
    },
  },
  {
    id: 'pause',
    label: '채움말 대신 멈춤',
    detail: 'um, uh, like가 나오려 할 때 반 박자 쉬고 다음 말로.',
    check: '2차 시도에서 채움말이 줄고 그 자리에 짧은 멈춤이 들어갔나요?',
    spokenOnly: true,
    tips: {
      yes: '멈춤이 자연스러워졌다면 다음에는 멈춘 뒤의 첫 단어를 조금 더 힘 있게 시작해 보세요.',
      partly:
        '채움말이 가장 자주 나온 자리(문장 시작인지 숫자 앞인지)를 찾아, 그 자리에서만 의식적으로 멈춰 보세요.',
      no: '속도를 조금 늦추고, 문장이 끝날 때마다 속으로 하나를 센 뒤 다음 문장을 시작해 보세요.',
    },
  },
];

const KEPT = [
  { id: 'yes', label: '지켰어요' },
  { id: 'partly', label: '일부만 지켰어요' },
  { id: 'no', label: '아직이에요' },
];

const RECORDER_TYPES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
const TYPED_WAY = '글로 대신하기(대체 방식)';

function micMessage(error) {
  const name = error?.name;
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return `마이크 권한이 거부됐어요. 시스템 설정의 개인정보 보호 > 마이크에서 이 앱을 허용한 다음 ‘마이크 다시 시도’를 눌러 주세요. 권한 없이 하려면 ${TYPED_WAY}로 바꿀 수 있어요.`;
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return `연결된 마이크를 찾지 못했어요. 마이크를 연결한 뒤 다시 시도하거나 ${TYPED_WAY}로 바꿔 주세요.`;
  }
  if (name === 'NotSupportedError') {
    return `이 기기에서는 마이크 녹음을 쓸 수 없어요. ${TYPED_WAY}로 바꿔 주세요.`;
  }
  return '마이크를 열지 못했어요. 다른 앱이 마이크를 쓰고 있는지 확인한 뒤 다시 시도해 주세요.';
}

function stopTracks(stream) {
  for (const track of stream?.getTracks?.() || []) {
    track.onended = null;
    try {
      track.stop();
    } catch {
      /* already ended */
    }
  }
}

// Input level is only read to show that the microphone is alive and to flag a
// silent take. Capture works the same without it.
function openMeter(stream) {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  let context;
  try {
    context = new Context();
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    context.createMediaStreamSource(stream).connect(analyser);
    context.resume?.()?.catch?.(() => {});
    return { context, analyser, data: new Uint8Array(analyser.fftSize), peak: 0, reads: 0 };
  } catch {
    if (context) closeMeter({ context });
    return null;
  }
}

function closeMeter(meter) {
  try {
    meter?.context.close()?.catch?.(() => {});
  } catch {
    /* already closed */
  }
}

function readMeter(meter) {
  if (!meter || meter.context.state !== 'running') return null;
  meter.analyser.getByteTimeDomainData(meter.data);
  let peak = 0;
  for (const value of meter.data) peak = Math.max(peak, Math.abs(value - 128));
  meter.peak = Math.max(meter.peak, peak);
  meter.reads += 1;
  return peak;
}

function mountRetake(root, hub) {
  const page = wire(root);
  const saved = hub.draft;
  const resumed = BRIEFINGS.findIndex(item => item.id === saved.briefId);
  const state = {
    index: resumed >= 0 ? resumed : freshIndex(BRIEFINGS, titlesOf(hub.records, 'retake')),
    mode: '', // '' | mic | typed
    aim: '',
    aimSet: false,
    typed: ['', ''],
    typedDone: 0,
    kept: '',
    change: '',
    next: '',
    lost: 0, // recordings that existed before the learner left and are gone now
    confirm: '',
  };

  if (resumed >= 0) {
    if (saved.mode === 'mic' || saved.mode === 'typed') state.mode = saved.mode;
    state.typed = [clean(saved.first, LIMITS.typedTake), clean(saved.second, LIMITS.typedTake)];
    const aim = AIMS.find(item => item.id === saved.aim);
    if (aim && !(state.mode === 'typed' && aim.spokenOnly)) state.aim = aim.id;
    if (state.mode === 'typed') {
      const first = state.typed[0].trim();
      const second = state.typed[1].trim();
      state.aimSet = saved.aimSet === true && !!state.aim && !!first;
      state.typedDone = !first
        ? 0
        : saved.typedDone === 2 && second && state.aimSet
          ? 2
          : saved.typedDone >= 1
            ? 1
            : 0;
    }
    // Recordings never survive leaving the activity; only the fact that they existed does.
    if (state.mode === 'mic' && Number.isInteger(saved.takes) && saved.takes > 0)
      state.lost = Math.min(saved.takes, 2);
    if (KEPT.some(item => item.id === saved.kept)) state.kept = saved.kept;
    state.change = clean(saved.change, LIMITS.note);
    state.next = clean(saved.next, LIMITS.note);
  }

  const takes = [null, null]; // {url, ms, quiet, capped} — memory only, never persisted
  let alive = true;
  let phase = 'idle'; // idle | permission | recording
  let active = -1; // take being captured
  let ticket = 0; // invalidates a permission prompt that outlives its request
  let capture = null; // the live recorder session
  let micError = '';
  let micErrorAt = -1;
  let interrupted = -1; // take whose open capture was dropped because settings opened

  const brief = () => BRIEFINGS[state.index];
  const aimOf = () => AIMS.find(item => item.id === state.aim);
  const have = index =>
    state.mode === 'mic' ? !!takes[index] : state.mode === 'typed' && state.typedDone > index;
  const step = () =>
    !state.mode
      ? 'mode'
      : !have(0)
        ? 'first'
        : !state.aimSet
          ? 'aim'
          : !have(1)
            ? 'second'
            : 'reflect';
  const progressed = () =>
    takes.some(Boolean) || state.typedDone > 0 || state.typed.some(text => text.trim());

  const keeper = keepDraft(hub, () => ({
    v: 1,
    briefId: brief().id,
    mode: state.mode,
    aim: state.aim,
    aimSet: state.aimSet,
    first: state.typed[0],
    second: state.typed[1],
    typedDone: state.typedDone,
    takes: state.mode === 'mic' ? takes.filter(Boolean).length : 0,
    kept: state.kept,
    change: state.change,
    next: state.next,
  }));

  /* ----- capture ----- */

  function hush() {
    hub.stopSpeech();
    for (const audio of root.querySelectorAll('audio')) audio.pause();
  }

  function dropTake(index) {
    const take = takes[index];
    if (!take) return;
    URL.revokeObjectURL(take.url);
    takes[index] = null;
  }

  function releaseCapture(session) {
    clearTimeout(session.limit);
    clearTimeout(session.fallback);
    clearInterval(session.tick);
    const { recorder } = session;
    recorder.onstart = recorder.ondataavailable = recorder.onerror = recorder.onstop = null;
    try {
      if (recorder.state !== 'inactive') recorder.stop();
    } catch {
      /* already stopped */
    }
    stopTracks(session.stream);
    closeMeter(session.meter);
  }

  function failTake(index, message) {
    capture = null;
    phase = 'idle';
    active = -1;
    micError = message;
    micErrorAt = index;
    render(`[data-studio-act="record"][data-take="${index}"]`);
  }

  function settleCapture(session) {
    if (session.settled) return;
    session.settled = true;
    const ended = session.ended || performance.now();
    const quiet = !!session.meter && session.meter.reads >= 5 && session.meter.peak < 4;
    releaseCapture(session);
    const chunks = session.chunks.splice(0);
    if (capture !== session) return; // the activity closed while the recorder was stopping
    capture = null;
    phase = 'idle';
    active = -1;
    const { index, outcome } = session;
    if (outcome === 'cancel') {
      render(`[data-studio-act="record"][data-take="${index}"]`);
      return;
    }
    if (outcome === 'error' || outcome === 'device') {
      failTake(index, '녹음이 중간에 끊겼어요. 마이크 연결을 확인하고 다시 녹음해 주세요.');
      return;
    }
    if (outcome === 'size') {
      failTake(
        index,
        '녹음 용량이 한도를 넘어 이번 시도는 버렸어요. 조금 더 짧게 다시 녹음해 주세요.',
      );
      return;
    }
    const blob = new Blob(chunks, { type: session.recorder.mimeType || 'audio/webm' });
    const ms = ended - session.started;
    if (!blob.size) {
      failTake(index, '녹음된 소리가 없어요. 마이크 입력을 확인하고 다시 녹음해 주세요.');
      return;
    }
    if (ms < LIMITS.takeMinMs) {
      failTake(index, '녹음이 너무 짧아요. 1초 이상 말한 뒤에 마쳐 주세요.');
      return;
    }
    dropTake(index);
    takes[index] = { url: URL.createObjectURL(blob), ms, quiet, capped: outcome === 'limit' };
    state.kept = ''; // a new take needs a new self-check
    keeper.now();
    render(`#ws-retake-take-${index + 1}`);
  }

  function endCapture(session, outcome) {
    if (capture !== session || session.ended) return;
    session.ended = performance.now();
    session.outcome = outcome;
    try {
      if (session.recorder.state !== 'inactive') {
        session.recorder.stop();
        // A recorder that never reports back must not leave the take stuck open.
        session.fallback = setTimeout(() => settleCapture(session), 1500);
        return;
      }
    } catch {
      /* settle with whatever was collected */
    }
    settleCapture(session);
  }

  function paintCapture(session) {
    const time = root.querySelector('[data-retake-clock]');
    if (time) time.textContent = clock(performance.now() - session.started);
    const level = readMeter(session.meter);
    const gauge = root.querySelector('[data-retake-level]');
    if (gauge && level !== null) gauge.value = Math.min(100, Math.round((level / 128) * 300));
  }

  async function startTake(index) {
    if (!alive || phase !== 'idle' || state.mode !== 'mic') return;
    // Takes are sequential: the first cannot be replaced once the second exists.
    if (index === 0 ? !!takes[1] : !takes[0] || !state.aimSet) return;
    const mine = ++ticket;
    phase = 'permission';
    active = index;
    micError = '';
    interrupted = -1;
    state.lost = 0;
    state.confirm = '';
    hush();
    render('[data-studio-act="cancel-capture"]');
    let stream;
    try {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        throw Object.assign(new Error('recording unavailable'), { name: 'NotSupportedError' });
      }
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      if (alive && mine === ticket) failTake(index, micMessage(error));
      return;
    }
    // The learner may have cancelled or left while the system prompt was still open.
    if (!alive || mine !== ticket) {
      stopTracks(stream);
      return;
    }
    let recorder;
    try {
      const type = RECORDER_TYPES.find(candidate => MediaRecorder.isTypeSupported?.(candidate));
      recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    } catch {
      stopTracks(stream);
      failTake(index, micMessage({ name: 'NotSupportedError' }));
      return;
    }
    const session = {
      index,
      stream,
      recorder,
      chunks: [],
      bytes: 0,
      started: performance.now(),
      ended: 0,
      outcome: '',
      settled: false,
      meter: openMeter(stream),
      tick: 0,
      limit: 0,
      fallback: 0,
    };
    capture = session;
    recorder.onstart = () => {
      session.started = performance.now();
    };
    recorder.ondataavailable = event => {
      if (!event.data?.size) return;
      session.chunks.push(event.data);
      session.bytes += event.data.size;
      if (session.bytes > LIMITS.takeBytes) endCapture(session, 'size');
    };
    recorder.onerror = () => {
      session.outcome = 'error';
      settleCapture(session);
    };
    recorder.onstop = () => settleCapture(session);
    for (const track of stream.getTracks()) track.onended = () => endCapture(session, 'device');
    try {
      recorder.start(250);
    } catch {
      session.outcome = 'error';
      settleCapture(session);
      return;
    }
    session.limit = setTimeout(() => endCapture(session, 'limit'), LIMITS.takeMs);
    session.tick = setInterval(() => paintCapture(session), 200);
    phase = 'recording';
    render('[data-studio-act="stop"]');
  }

  // Leaving, resetting or switching mode: nothing of an open capture is kept.
  function abandonCapture() {
    ticket += 1;
    interrupted = -1;
    const session = capture;
    capture = null;
    phase = 'idle';
    active = -1;
    if (!session) return;
    session.settled = true;
    releaseCapture(session);
    session.chunks.length = 0;
  }

  // Settings covers this screen, so nothing may keep listening, or begin to, behind
  // it. An open capture or a pending permission prompt is dropped on the spot; a
  // late grant or refusal then lands on a stale ticket and is ignored. Finished
  // takes and everything typed stay as they are.
  function yieldToSettings() {
    hush();
    if (!alive || (phase === 'idle' && !capture)) return;
    const session = capture;
    if (session?.ended && (session.outcome === 'done' || session.outcome === 'limit')) {
      settleCapture(session); // already stopped by the learner or the limit: keep it, now
      return;
    }
    const index = active;
    // Focus only follows when it sat on a control this re-render removes.
    const held = root.contains(document.activeElement);
    abandonCapture();
    interrupted = index;
    render(held ? `[data-studio-act="record"][data-take="${index}"]` : undefined);
  }

  /* ----- views ----- */

  function briefPanel(item, busy) {
    const off = busy ? 'disabled' : '';
    return `<section class="wl-panel" data-retake-brief="${item.id}" aria-labelledby="ws-retake-brief">
      <h2 id="ws-retake-brief" tabindex="-1">${esc(item.title)}</h2>
      <p>${esc(item.situation)}</p>
      <p class="wl-note">듣는 사람 · ${esc(item.listener)}</p>
      <p class="wl-prompt" lang="en">${esc(item.prompt)}</p>
      <div class="wl-row">${button('hear-prompt', '질문 듣기', false, off)}${button('next-brief', '다른 상황으로 바꾸기', false, off)}</div>
      ${state.confirm === 'swap' ? confirmRow('swap', '상황을 바꾸면 지금까지의 시도와 메모가 지워져요.', '지우고 바꾸기') : ''}
      <h3>전달할 내용</h3>
      <ul data-retake-facts>${item.facts.map(fact => `<li>${esc(fact)}</li>`).join('')}</ul>
      <p class="wl-note">두 번 모두 같은 내용을 30~45초 분량의 영어로 전해요. 문장은 직접 만들어 보세요. 참고 예시는 두 시도를 모두 마친 뒤에 열려요.</p>
    </section>`;
  }

  function modePanel(busy) {
    const option = (value, label, detail) =>
      `<label><input type="radio" name="ws-retake-mode" value="${value}"${state.mode === value ? ' checked' : ''}> <span><strong>${label}</strong> <span class="wl-note">${detail}</span></span></label>`;
    const pending = state.confirm === 'mode-mic' || state.confirm === 'mode-typed';
    return `<section class="wl-panel" data-retake-mode="${state.mode || 'none'}" aria-labelledby="ws-retake-mode">
      <h2 id="ws-retake-mode">시도 방식</h2>
      <fieldset${busy ? ' disabled' : ''}><legend>같은 브리핑을 두 번 시도할 방식</legend>
        <div class="wl-options">
          ${option('mic', '마이크로 말하기', '이 기기 안에서만 녹음 · 저장과 전송 없음')}
          ${option('typed', '글로 대신하기 (대체 방식)', '마이크 없이, 말할 내용을 글로 두 번 작성')}
        </div>
      </fieldset>
      <p class="wl-note" data-retake-privacy>마이크 녹음은 이 기기 안에서만 처리해요. 녹음 파일은 어디에도 보내거나 저장하지 않고, 이 활동을 열어 둔 동안에만 다시 들을 수 있어요. 목록으로 나가거나 다른 메뉴로 이동하면 바로 지워져요. 발음·억양 평가나 IELTS 점수는 제공하지 않아요.</p>
      <p class="wl-note">글로 대신하기는 말하기를 대신하는 대체 방식이에요. 음성은 다루지 않고, 기록에도 ‘글로 작성’으로 남아요.</p>
      ${pending ? confirmRow(state.confirm, '방식을 바꾸면 지금까지의 시도가 지워져요.', '지우고 바꾸기') : ''}
    </section>`;
  }

  function micTake(index, busy) {
    const order = index + 1;
    const take = takes[index];
    if (phase === 'permission' && active === index) {
      return `<p role="status">마이크 사용 허용을 기다리고 있어요. 시스템 창이 뜨면 허용을 눌러 주세요.</p>
        <div class="wl-row">${button('cancel-capture', '취소')}</div>`;
    }
    if (phase === 'recording' && active === index) {
      return `<p role="status"><strong>${order}차 녹음 중</strong> · 이 기기 안에서만 녹음하고 있어요.</p>
        <p><time data-retake-clock>0:00</time> / 최대 ${clock(LIMITS.takeMs)}
          ${capture?.meter ? '<meter data-retake-level min="0" max="100" value="0" aria-label="마이크 입력 크기"></meter>' : ''}</p>
        <div class="wl-row">${button('stop', '녹음 마치기', true)}${button('cancel-capture', '이번 녹음 버리기')}</div>`;
    }
    const failed = micError && micErrorAt === index;
    const error =
      (interrupted === index
        ? '<p class="wl-note" data-retake-interrupted>설정을 여는 동안에는 녹음하지 않아요. 끝내지 못한 이번 시도만 버렸고, 이미 마친 녹음과 메모는 그대로예요. 준비되면 다시 녹음해 주세요.</p>'
        : '') +
      (failed ? `<p class="wl-error" role="alert" data-retake-mic-error>${esc(micError)}</p>` : '');
    const toTyped = failed
      ? button('use-typed', `${TYPED_WAY}로 바꾸기`, false, busy ? 'disabled' : '')
      : '';
    const attrs = `data-take="${index}"${busy ? ' disabled' : ''}`;
    if (!take) {
      return `<p class="wl-note">준비되면 녹음을 시작하세요. ${clock(LIMITS.takeMs)}이 되면 자동으로 멈춰요.</p>
        ${error}
        <div class="wl-row">${button('record', failed ? '마이크 다시 시도' : `${order}차 녹음 시작`, true, attrs)}${toTyped}</div>`;
    }
    const redo = index === 1 || !takes[1];
    return `${
      busy
        ? '<p class="wl-note">녹음하는 동안에는 재생할 수 없어요.</p>'
        : `<audio controls preload="metadata" src="${esc(take.url)}" data-retake-audio="${order}" aria-label="${order}차 녹음 다시 듣기"></audio>`
    }
      <p class="wl-note" role="status" data-retake-duration="${Math.round(take.ms)}">${order}차 녹음 길이 ${clock(take.ms)} · 이 기기에서만 재생 · 저장 안 함${take.capped ? ' · 최대 길이에서 자동으로 멈췄어요' : ''}</p>
      ${take.quiet ? '<p class="wl-note" data-retake-quiet>소리가 거의 감지되지 않았어요. 재생해서 들리는지 확인하고, 들리지 않으면 마이크 입력을 확인한 뒤 다시 녹음해 주세요.</p>' : ''}
      ${error}
      ${redo ? `<div class="wl-row">${button('record', failed ? '마이크 다시 시도' : `${order}차 다시 녹음`, false, attrs)}${toTyped}</div>` : ''}`;
  }

  function typedTake(index) {
    const order = index + 1;
    const text = state.typed[index];
    if (state.typedDone > index) {
      return `<p class="wl-note" data-retake-typed-label>글로 대신 작성한 ${order}차 시도 (대체 방식 · 음성 아님) · ${countWords(text)}단어</p>
        <p lang="en" data-retake-typed-text="${order}">${lines(text.trim())}</p>
        ${state.typedDone === order ? `<div class="wl-row">${button('reopen-typed', `${order}차 다시 쓰기`, false, `data-take="${index}"`)}</div>` : ''}`;
    }
    return `<label class="wl-field"><span>${order}차 시도를 글로 작성 (말하기 대체 방식)</span>
        <textarea lang="en" rows="6" maxlength="${LIMITS.typedTake}" spellcheck="true" data-retake-typed="${index}">
${esc(text)}</textarea></label>
      <p class="wl-note" data-retake-count="${index}">${countWords(text)}단어</p>
      ${errorSlot(`typed-${index}`)}
      <div class="wl-row">${button('confirm-typed', `${order}차 시도 확정`, true, `data-take="${index}"`)}</div>`;
  }

  function takePanel(index, busy) {
    const order = index + 1;
    const aim = aimOf();
    const status = phase !== 'idle' && active === index ? phase : have(index) ? 'ready' : 'empty';
    return `<section class="wl-panel" data-retake-take="${order}" data-take-state="${status}" aria-labelledby="ws-retake-take-${order}">
      <h2 id="ws-retake-take-${order}" tabindex="-1">${index ? '2차 시도 · 같은 브리핑을 다시' : '1차 시도'}</h2>
      ${index && aim ? `<p data-retake-aim-reminder><strong>이번 목표</strong> ${esc(aim.label)} — ${esc(aim.detail)}</p>` : ''}
      ${state.mode === 'mic' ? micTake(index, busy) : typedTake(index)}
    </section>`;
  }

  function aimPanel(busy) {
    const aim = aimOf();
    if (state.aimSet && aim) {
      return `<section class="wl-panel" data-retake-aim="${aim.id}" aria-labelledby="ws-retake-aim">
        <h2 id="ws-retake-aim" tabindex="-1">2차 시도 목표</h2>
        <p><strong>${esc(aim.label)}</strong> — ${esc(aim.detail)}</p>
        ${have(1) ? '' : `<div class="wl-row">${button('change-aim', '목표 바꾸기', false, busy ? 'disabled' : '')}</div>`}
      </section>`;
    }
    const options = AIMS.filter(item => state.mode === 'mic' || !item.spokenOnly);
    return `<section class="wl-panel" data-retake-aim="none" aria-labelledby="ws-retake-aim">
      <h2 id="ws-retake-aim" tabindex="-1">2차 시도 목표 하나 고르기</h2>
      <p class="wl-note">${state.mode === 'mic' ? '1차 녹음을 다시 들어 보고' : '1차 시도를 다시 읽어 보고'}, 2차에서 바꿀 한 가지만 고르세요. 하나만 바꿔야 두 시도의 차이가 분명해져요.</p>
      <fieldset><legend>2차 시도에서 바꿀 한 가지</legend>${choices('ws-retake-aim', options, state.aim)}</fieldset>
      ${errorSlot('aim')}
      <div class="wl-row">${button('set-aim', '이 목표로 2차 시도 준비', true, busy ? 'disabled' : '')}</div>
    </section>`;
  }

  const tipText = () => {
    const kept = KEPT.find(item => item.id === state.kept);
    const aim = aimOf();
    return kept && aim ? `${kept.label} → ${aim.tips[kept.id]}` : '';
  };

  const sizeLine = () =>
    state.mode === 'mic'
      ? `녹음 길이 · 1차 ${clock(takes[0].ms)} → 2차 ${clock(takes[1].ms)}`
      : `분량 · 1차 ${countWords(state.typed[0])}단어 → 2차 ${countWords(state.typed[1])}단어`;

  function reflectPanel(item, busy) {
    const aim = aimOf();
    const mic = state.mode === 'mic';
    return `<section class="wl-panel" data-retake-reflect aria-labelledby="ws-retake-reflect">
      <h2 id="ws-retake-reflect" tabindex="-1">두 시도 돌아보기 (자기 점검)</h2>
      <p class="wl-note">${mic ? '두 녹음을 차례로 다시 들어 본 뒤' : '두 글을 차례로 다시 읽어 본 뒤'} 직접 판단하세요. 자동 채점은 없고, 발음·억양 평가나 IELTS 점수도 매기지 않아요.</p>
      <p data-retake-compare>${sizeLine()} <span class="wl-note">(길고 짧음은 좋고 나쁨이 아니라 참고용 사실이에요.)</span></p>
      <fieldset><legend>${esc(aim.label)} — ${esc(aim.check)}</legend>${choices('ws-retake-kept', KEPT, state.kept)}</fieldset>
      <p class="wl-note" role="status" data-retake-tip>${esc(tipText())}</p>
      <label class="wl-field"><span>두 시도에서 달라진 점 한 가지</span>
        <textarea rows="3" maxlength="${LIMITS.note}" data-retake-note="change">
${esc(state.change)}</textarea></label>
      <label class="wl-field"><span>다음 실제 회의에서 해 볼 한 가지 (선택)</span>
        <textarea rows="2" maxlength="${LIMITS.note}" data-retake-note="next">
${esc(state.next)}</textarea></label>
      <details data-retake-model><summary>참고 브리핑 예시 열기 (정답 아님)</summary>
        <p class="wl-example" lang="en">${esc(item.model)}</p>
        <div class="wl-row">${button('hear-model', '예시 듣기', false, busy ? 'disabled' : '')}</div>
      </details>
      <p class="wl-note" data-retake-storage>${
        mic
          ? '기록에는 목표, 녹음 길이, 자기 점검, 메모만 남아요. 녹음 파일은 저장되지 않고 이 활동을 마치면 지워져요.'
          : '기록에는 글로 작성한 두 시도와 목표, 자기 점검, 메모가 ‘글로 대신 작성’으로 남아요.'
      }</p>
      ${errorSlot('reflect')}
      <div class="wl-row">${button('finish', '기록에 저장하고 마치기', true, busy ? 'disabled' : '')}</div>
    </section>`;
  }

  function render(focus) {
    if (!alive) return;
    const item = brief();
    const busy = phase !== 'idle';
    const now = step();
    const lost =
      state.lost && state.mode === 'mic' && !takes[0]
        ? `<p class="wl-error" role="alert" data-retake-lost>이 활동을 벗어나면서 녹음 ${state.lost}개가 지워졌어요. 녹음은 저장하지 않기 때문에 되살릴 수 없어요. 적어 둔 메모는 그대로 있으니 1차 시도부터 다시 녹음해 주세요.</p>`
        : '';
    const leaving =
      state.mode === 'mic' && takes.some(Boolean)
        ? '<p class="wl-note" data-retake-leave-warning>목록으로 나가거나 다른 메뉴로 이동하면 지금 녹음은 지워져요. 돌아보기를 마칠 때까지 이 화면에 머물러 주세요.</p>'
        : '';
    root.innerHTML = `<div class="wl-stack" data-studio="retake" data-step="${now}" data-phase="${phase}">
      ${lost}
      ${briefPanel(item, busy)}
      ${modePanel(busy)}
      ${state.mode ? takePanel(0, busy) : ''}
      ${have(0) ? aimPanel(busy) : ''}
      ${have(0) && state.aimSet ? takePanel(1, busy) : ''}
      ${leaving}
      ${now === 'reflect' ? reflectPanel(item, busy) : ''}
      <div class="wl-row" data-retake-footer>${button('clear', '처음부터 다시 하기', false, busy ? 'disabled' : '')}</div>
      ${state.confirm === 'wipe' ? confirmRow('wipe', '시도와 메모를 모두 지우고 처음부터 다시 할까요?', '모두 지우기') : ''}
    </div>`;
    if (focus) root.querySelector(focus)?.focus();
  }

  /* ----- state changes ----- */

  function resetAttempts() {
    abandonCapture();
    dropTake(0);
    dropTake(1);
    Object.assign(state, {
      typed: ['', ''],
      typedDone: 0,
      aimSet: false,
      kept: '',
      change: '',
      next: '',
      lost: 0,
      confirm: '',
    });
    micError = '';
  }

  function applyMode(mode) {
    abandonCapture();
    dropTake(0);
    dropTake(1);
    Object.assign(state, { mode, typedDone: 0, aimSet: false, kept: '', lost: 0, confirm: '' });
    if (mode === 'typed' && aimOf()?.spokenOnly) state.aim = '';
    micError = '';
    keeper.now();
    render(mode === 'typed' ? '[data-retake-typed="0"]' : '[data-studio-act="record"]');
  }

  function chooseMode(mode) {
    if (phase !== 'idle' || (mode !== 'mic' && mode !== 'typed') || mode === state.mode) return;
    if (takes.some(Boolean) || state.typedDone > 0) {
      state.confirm = `mode-${mode}`;
      render('[data-studio-confirm] button');
      return;
    }
    applyMode(mode);
  }

  function swapBrief() {
    resetAttempts();
    state.index = (state.index + 1) % BRIEFINGS.length;
    keeper.now();
    render('#ws-retake-brief');
  }

  const takeIndex = control => (control.dataset.take === '1' ? 1 : 0);

  page.on('input', event => {
    const field = event.target;
    if (!(field instanceof HTMLTextAreaElement)) return;
    if (field.dataset.retakeTyped !== undefined) {
      const index = field.dataset.retakeTyped === '1' ? 1 : 0;
      state.typed[index] = field.value.slice(0, LIMITS.typedTake);
      const counter = root.querySelector(`[data-retake-count="${index}"]`);
      if (counter) counter.textContent = `${countWords(state.typed[index])}단어`;
    } else if (field.dataset.retakeNote === 'change')
      state.change = field.value.slice(0, LIMITS.note);
    else if (field.dataset.retakeNote === 'next') state.next = field.value.slice(0, LIMITS.note);
    else return;
    clearErrors(root);
    keeper.soon();
  });

  page.on('change', event => {
    const field = event.target;
    if (!(field instanceof HTMLInputElement) || field.type !== 'radio') {
      keeper.now();
      return;
    }
    if (!field.checked) return;
    if (field.name === 'ws-retake-mode') {
      chooseMode(field.value);
    } else if (field.name === 'ws-retake-aim' && AIMS.some(item => item.id === field.value)) {
      state.aim = field.value;
      clearErrors(root);
      keeper.now();
    } else if (field.name === 'ws-retake-kept' && KEPT.some(item => item.id === field.value)) {
      state.kept = field.value;
      const tip = root.querySelector('[data-retake-tip]');
      if (tip) tip.textContent = tipText();
      clearErrors(root);
      keeper.now();
    }
  });

  // One player at a time, and never over the example voice.
  page.on(
    'play',
    event => {
      if (!(event.target instanceof HTMLMediaElement)) return;
      hub.stopSpeech();
      for (const audio of root.querySelectorAll('audio')) if (audio !== event.target) audio.pause();
    },
    true,
  );

  // MediaRecorder output carries no duration, so the seek bar would stay empty.
  // Seeking far past the end makes the element measure the real length once.
  page.on(
    'loadedmetadata',
    event => {
      const audio = event.target;
      if (!(audio instanceof HTMLAudioElement) || audio.duration !== Infinity) return;
      audio.addEventListener(
        'timeupdate',
        () => {
          audio.currentTime = 0;
        },
        { once: true },
      );
      audio.currentTime = 1e101;
    },
    true,
  );

  window.addEventListener('cadence:settings-opening', yieldToSettings, { signal: page.signal });

  page.act({
    'hear-prompt'() {
      if (phase !== 'idle') return;
      hush();
      hub.speak(brief().prompt);
    },
    'hear-model'() {
      if (phase !== 'idle') return;
      hush();
      hub.speak(brief().model);
    },
    'next-brief'() {
      if (phase !== 'idle') return;
      if (!progressed()) {
        swapBrief();
        return;
      }
      state.confirm = 'swap';
      render('[data-studio-confirm] button');
    },
    swap: swapBrief,
    record(control) {
      startTake(takeIndex(control));
    },
    stop() {
      if (capture && phase === 'recording') endCapture(capture, 'done');
    },
    'cancel-capture'() {
      if (phase === 'permission') {
        const index = active;
        ticket += 1; // the pending prompt now resolves into stopped tracks
        phase = 'idle';
        active = -1;
        render(`[data-studio-act="record"][data-take="${index}"]`);
      } else if (capture) endCapture(capture, 'cancel');
    },
    'use-typed'() {
      chooseMode('typed');
    },
    'mode-mic'() {
      applyMode('mic');
    },
    'mode-typed'() {
      applyMode('typed');
    },
    'confirm-typed'(control) {
      const index = takeIndex(control);
      if (state.mode !== 'typed' || state.typedDone !== index) return;
      if (!state.typed[index].trim()) {
        showError(
          root,
          `typed-${index}`,
          `${index + 1}차 시도가 비어 있어요. 브리핑에서 전할 내용을 영어로 써 주세요.`,
          `[data-retake-typed="${index}"]`,
        );
        return;
      }
      state.typedDone = index + 1;
      keeper.now();
      render(index ? '#ws-retake-reflect' : '#ws-retake-aim');
    },
    'reopen-typed'(control) {
      const index = takeIndex(control);
      if (state.mode !== 'typed' || state.typedDone !== index + 1) return;
      state.typedDone = index;
      state.kept = '';
      keeper.now();
      render(`[data-retake-typed="${index}"]`);
    },
    'set-aim'() {
      if (phase !== 'idle' || !have(0)) return;
      if (!aimOf()) {
        showError(
          root,
          'aim',
          '2차 시도에서 바꿀 한 가지를 골라 주세요.',
          'input[name="ws-retake-aim"]',
        );
        return;
      }
      state.aimSet = true;
      keeper.now();
      render(
        state.mode === 'mic'
          ? '[data-studio-act="record"][data-take="1"]'
          : '[data-retake-typed="1"]',
      );
    },
    'change-aim'() {
      if (phase !== 'idle' || have(1)) return;
      state.aimSet = false;
      keeper.now();
      render('#ws-retake-aim');
    },
    clear() {
      if (phase !== 'idle') return;
      state.confirm = 'wipe';
      render('[data-studio-confirm] button');
    },
    wipe() {
      resetAttempts();
      state.mode = '';
      state.aim = '';
      keeper.clear();
      hub.notify('시도와 메모를 모두 지웠어요.');
      render('#ws-retake-brief');
    },
    keep() {
      state.confirm = '';
      render('#ws-retake-brief');
    },
    finish() {
      // Reflection only counts once both takes of this sitting exist.
      if (phase !== 'idle' || step() !== 'reflect') return;
      const kept = KEPT.find(item => item.id === state.kept);
      if (!kept) {
        showError(
          root,
          'reflect',
          '목표를 지켰는지 먼저 직접 골라 주세요.',
          'input[name="ws-retake-kept"]',
        );
        return;
      }
      if (!state.change.trim()) {
        showError(
          root,
          'reflect',
          '두 시도에서 달라진 점을 한 가지 적어 주세요. 달라진 게 없었다면 그 이유를 적어도 돼요.',
          '[data-retake-note="change"]',
        );
        return;
      }
      const item = brief();
      const aim = aimOf();
      const next = state.next.trim();
      const attempt =
        state.mode === 'mic'
          ? [
              {
                label: '방식',
                text: '마이크로 말하기 · 이 기기에서만 녹음하고 재생했으며 녹음 파일은 저장하지 않았어요.',
              },
            ]
          : [
              {
                label: '방식',
                text: '글로 대신하기 (대체 방식) · 음성 없이 말할 내용을 글로 두 번 작성했어요.',
              },
              { label: '1차 시도 (글로 작성)', text: state.typed[0].trim() },
              { label: '2차 시도 (글로 작성)', text: state.typed[1].trim() },
            ];
      handIn(hub, keeper, root, 'reflect', {
        title: `브리핑 다시 말하기 · ${item.title}`,
        rows: [
          { label: '브리핑 상황', text: item.situation },
          { label: '들은 질문', text: item.prompt },
          ...attempt,
          { label: '2차 시도 목표', text: `${aim.label} — ${aim.detail}` },
          { label: '두 시도 비교 (참고용 사실)', text: sizeLine() },
          { label: '자기 점검 · 목표를 지켰나요?', text: kept.label },
          { label: '달라진 점 (내 메모)', text: state.change.trim() },
          ...(next ? [{ label: '다음에 해 볼 것 (내 메모)', text: next }] : []),
          { label: '다음 연습 제안 (자기 점검 기준)', text: aim.tips[kept.id] },
        ],
      });
    },
  });

  render();
  return function cleanup() {
    if (!alive) return;
    alive = false;
    abandonCapture();
    keeper.close(); // still counts the takes, so the next visit can say they were cleared
    page.stop();
    hub.stopSpeech();
    for (const audio of root.querySelectorAll('audio')) {
      audio.pause();
      audio.removeAttribute('src');
    }
    dropTake(0);
    dropTake(1);
    root.replaceChildren();
  };
}

/* ==========================================================================
   Revision — one feedback-linked change to a text the learner already wrote
   ========================================================================== */

const REVISION_STAGES = ['source', 'target', 'draft', 'compare'];

const OUTCOMES = [
  {
    id: 'done',
    label: '반영했어요',
    tip: '초점 하나를 끝까지 반영했어요. 다음에는 같은 글에서 다른 초점 하나를 골라 한 번 더 고쳐 보세요.',
  },
  {
    id: 'partly',
    label: '일부만 반영했어요',
    tip: '덜 반영된 문장을 한 곳만 골라 그 문장만 다시 써 보세요. 고친 이유를 한 줄로 남기면 다음 글에서 같은 문제를 줄일 수 있어요.',
  },
  {
    id: 'not',
    label: '아직 부족해요',
    tip: '초점과 가장 관련 있는 문장 하나를 원문에서 찾고, 그 문장부터 다시 써 보세요. 한 문장이면 충분해요.',
  },
];

const WRITING_CRITERIA = new Map([
  ['task', '과제 달성도'],
  ['cohesion', '일관성과 응집성'],
  ['lexical', '어휘력'],
  ['grammar', '문법의 다양성과 정확성'],
]);

// Shown only when the learner has no text of their own yet, and always labelled
// as a practice example in the UI and in the saved record.
const REVISION_SAMPLES = [
  {
    id: 'reschedule',
    title: '회의 일정 변경 공지',
    context:
      '팀 메신저에 올릴 공지 초안입니다. 고객 방문 때문에 목요일 주간 회의를 금요일 오전 10시로 옮기고, 참석할 수 있는지 수요일까지 답해 달라는 내용이어야 합니다.',
    original:
      'Hi all, I want to tell about the weekly meeting. There was some schedule problem with the client visit so we need to change. Maybe Friday is better. Please tell me your opinion. Thanks.',
    feedback: [
      '바뀐 일정이 확정인지 제안인지 알 수 없어요. “Maybe Friday is better” 대신 새 요일과 시각(금요일 오전 10시)을 한 문장으로 분명히 쓰세요.',
      '답해야 하는 기한이 없어요. 수요일까지 참석 가능 여부를 알려 달라는 문장을 추가하세요.',
      '첫 문장 “I want to tell about …”은 누구에게 무엇을 알리는지 빠져 어색해요. 무엇이 바뀌는지 바로 말하는 문장으로 바꾸세요.',
    ],
    reference:
      'Hi all, our weekly meeting is moving from Thursday to Friday at 10 a.m. because of the client visit. Could you let me know by Wednesday whether you can join? Thanks.',
  },
  {
    id: 'slides',
    title: '발표 자료 검토 요청',
    context:
      '동료에게 발표 자료 검토를 부탁하는 메일 초안입니다. 발표는 다음 주 화요일이고, 3~5쪽의 수치에 대한 의견이 월요일 오전까지 필요합니다.',
    original:
      'Hello Jun, I made the slides for next week presentation and I attach it. I think there are some parts not good. If you have time please check it. I will wait your reply.',
    feedback: [
      '“If you have time please check it”에는 무엇을 봐 달라는지 범위가 없어요. 봐 주었으면 하는 부분(3~5쪽의 수치)을 짚어서 요청하세요.',
      '기한이 없어요. 월요일 오전까지 의견이 필요하다는 것과 그 이유(화요일 발표)를 한 문장으로 넣으세요.',
      '“I will wait your reply”는 전치사가 빠졌고 재촉처럼 들릴 수 있어요. 감사 인사로 마무리하는 문장으로 바꿔 보세요.',
    ],
    reference:
      'Hi Jun, I’ve attached the slides for next Tuesday’s presentation. Could you check the figures on slides 3 to 5 and send me your comments by Monday morning? That will give me time to update them before the presentation. Thanks for your help.',
  },
  {
    id: 'delay',
    title: '보고서 지연 안내',
    context:
      '고객이 보고서가 언제 오는지 물었습니다. 원래 수요일이었지만 3월 수치를 다시 확인하느라 금요일 오후 2시에 보낼 수 있다고 답하는 초안입니다.',
    original:
      'Dear Ms. Alvarez, Sorry for late. The report is not finished because data has problem. We are doing our best and will send it soon. Thank you for your understanding.',
    feedback: [
      '“will send it soon”으로는 고객이 계획을 세울 수 없어요. 새 요일과 시각(금요일 오후 2시)을 정확히 쓰세요.',
      '“data has problem”은 너무 막연해요. 무엇을 확인하고 있는지(3월 수치 재확인)를 한 구절로 구체적으로 쓰세요.',
      '“Sorry for late”는 문법상 어색해요. “I apologize for the delay”처럼 완전한 표현으로 바꾸세요.',
    ],
    reference:
      'Dear Ms. Alvarez, I apologize for the delay. We are rechecking the March figures to make sure the report is accurate. You will receive it by Friday at 2 p.m. Thank you for your patience.',
  },
];

function writingBasis(review) {
  const brief = plain(review.brief);
  const points = list(brief.points)
    .slice(0, 3)
    .map(point => clean(point, LIMITS.feedback).trim());
  const sample = clean(brief.sample, LIMITS.source).trim();
  const result = review.result;
  if (result === null || typeof result !== 'object' || Array.isArray(result)) {
    return {
      kindNote: 'AI 피드백 없음 · 과제 기준으로 자기 점검',
      basis:
        'AI 피드백 없이 연습한 글이에요. 과제가 요구한 전달 내용 가운데 내 글에서 가장 약했다고 보는 것을 직접 고르세요.',
      targets: points
        .map((text, index) => text && { id: `p${index}`, tag: '과제 기준 · 자기 점검', text })
        .filter(Boolean),
      reference: sample ? { label: '과제의 예시 답변 (참고용 · 정답 아님)', text: sample } : null,
    };
  }
  const targets = [];
  const coverage = list(result.coverage);
  points.forEach((text, index) => {
    const status = typeof coverage[index] === 'string' ? coverage[index].trim().toLowerCase() : '';
    if (!text || (status !== 'missing' && status !== 'partial')) return;
    targets.push({
      id: `p${index}`,
      tag: status === 'missing' ? 'AI 피드백 · 빠진 내용' : 'AI 피드백 · 일부만 전달된 내용',
      text,
    });
  });
  const feedback = clean(result.feedback, LIMITS.feedback).trim();
  if (feedback) targets.push({ id: 'fb', tag: 'AI 피드백 · 다음에 쓸 때', text: feedback });
  for (const item of list(plain(result.rubric).criteria)) {
    const name = WRITING_CRITERIA.get(item?.id);
    const tip = clean(item?.tip, LIMITS.feedback).trim();
    if (name && tip && !targets.some(target => target.id === `r:${item.id}`)) {
      targets.push({ id: `r:${item.id}`, tag: `AI 피드백 · ${name}`, text: tip });
    }
  }
  const revision = clean(result.revision, LIMITS.source).trim();
  return {
    kindNote: 'AI 피드백이 달린 글',
    basis: '이 글을 연습했을 때 받은 AI 피드백이에요. 그 가운데 이번에 반영할 하나를 고르세요.',
    targets,
    reference: revision
      ? { label: 'AI가 다듬었던 답변 (참고용)', text: revision }
      : sample
        ? { label: '과제의 예시 답변 (참고용 · 정답 아님)', text: sample }
        : null,
  };
}

function writingSources(sessions) {
  const found = [];
  for (const session of sessions) {
    const review = plain(session?.meetingReview);
    // Speaking transcripts are never revision material, whatever else the entry says.
    if (review.mode !== 'writing' || (session.mode && session.mode !== 'writing')) continue;
    if (typeof session.id !== 'string') continue;
    const original = clean(review.answer, LIMITS.source).trim();
    if (!original) continue;
    const basis = writingBasis(review);
    if (!basis.targets.length) continue;
    const title = clean(session.title, 80).trim() || 'Writing 연습';
    const when = dayLabel(session.date);
    const task = clean(plain(review.brief).paragraph, 600).trim();
    found.push({
      key: `w:${session.id}`,
      kind: 'writing',
      badge: '내 Writing 연습',
      title,
      when,
      time: Date.parse(session.date) || 0,
      origin: `내 Writing 연습 · ${title}${when ? ` (${when})` : ''}`,
      context: task ? [{ label: '과제', text: task }] : [],
      original,
      ...basis,
    });
  }
  return found.sort((a, b) => b.time - a.time).slice(0, 3);
}

// pinned: source keys kept even when they are older than the three newest — the
// email a saved draft is revising, and the one the learner was sent here to revise.
function emailSources(records, pinned = []) {
  const found = [];
  for (const record of records) {
    if (!record || record.activityId !== 'email') continue;
    if (typeof record.id !== 'string' && typeof record.id !== 'number') continue;
    const rows = new Map();
    for (const row of list(record.rows)) {
      if (typeof row?.label === 'string' && !rows.has(row.label))
        rows.set(row.label, clean(row.text, LIMITS.source).trim());
    }
    const body = rows.get(EMAIL_ROWS.body);
    if (!body) continue;
    const subject = rows.get(EMAIL_ROWS.subject);
    const rank = text =>
      text.startsWith(LEVELS[2].label) ? 0 : text.startsWith(LEVELS[1].label) ? 1 : 2;
    const targets = EMAIL_GOALS.map(goal => ({
      id: `g:${goal.id}`,
      tag: `내 자기 점검 · ${goal.title}`,
      text: rows.get(EMAIL_ROWS.check(goal)) || '',
    }))
      .filter(target => target.text)
      .sort((a, b) => rank(a.text) - rank(b.text));
    const note = rows.get(EMAIL_ROWS.note);
    if (note) targets.unshift({ id: 'note', tag: '내 메모 · 다음에 고칠 점', text: note });
    if (!targets.length) {
      for (const goal of EMAIL_GOALS)
        targets.push({
          id: `g:${goal.id}`,
          tag: `점검 목표 · ${goal.title}`,
          text: goal.statement,
        });
    }
    const title =
      clean(record.title, 80)
        .replace(/^후속 이메일\s*·\s*/, '')
        .trim() || '후속 이메일';
    const when = dayLabel(record.date);
    const model = rows.get(EMAIL_ROWS.model);
    found.push({
      key: `e:${record.id}`,
      sourceId: record.id, // the record's own id, as the hub stores it
      kind: 'email',
      badge: '내 이메일 초안',
      title,
      when,
      time: Date.parse(record.date) || 0,
      origin: `내 이메일 초안 · ${title}${when ? ` (${when})` : ''}`,
      kindNote: '내가 표시한 자기 점검 결과',
      basis:
        '이메일 연습에서 내가 직접 표시한 자기 점검 결과예요. 덜 분명하다고 본 목표가 위에 있어요.',
      context: [EMAIL_ROWS.recipient, EMAIL_ROWS.request, EMAIL_ROWS.deadline]
        .map(label => ({ label, text: rows.get(label) || '' }))
        .filter(row => row.text),
      original: subject ? `Subject: ${subject}\n\n${body}` : body,
      targets,
      reference: model ? { label: '이메일 연습의 참고 예시 (정답 아님)', text: model } : null,
    });
  }
  return found
    .sort((a, b) => b.time - a.time)
    .filter((item, index) => index < 3 || pinned.includes(item.key));
}

function sampleSources(records) {
  const first = freshIndex(REVISION_SAMPLES, titlesOf(records, 'revision'));
  const ordered = [...REVISION_SAMPLES.slice(first), ...REVISION_SAMPLES.slice(0, first)];
  return ordered.map(sample => ({
    key: `s:${sample.id}`,
    kind: 'sample',
    badge: '연습용 예시',
    title: sample.title,
    when: '',
    time: 0,
    origin: `연습용 예시 · ${sample.title} (내가 쓴 글이 아님)`,
    kindNote: '피드백이 미리 달린 예시 · 내 글 아님',
    basis: '연습용 예시에 미리 달아 둔 피드백이에요. 내 글에 대한 평가가 아니에요.',
    context: [{ label: '상황', text: sample.context }],
    original: sample.original,
    targets: sample.feedback.map((text, index) => ({
      id: `f${index}`,
      tag: '예시 글에 달린 피드백',
      text,
    })),
    reference: { label: '고쳐 쓴 예시 (참고용 · 정답 아님)', text: sample.reference },
  }));
}

function markWords(text, kept, tag) {
  let html = '';
  let gap = '';
  let open = false;
  let word = 0;
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s/.test(part)) {
      gap += part;
      continue;
    }
    const changed = !kept[word++];
    if (changed !== open) {
      html += `${open ? `</${tag}>` : ''}${lines(gap)}${changed ? `<${tag}>` : ''}`;
      open = changed;
    } else html += lines(gap);
    gap = '';
    html += esc(part);
  }
  return `${html}${open ? `</${tag}>` : ''}${lines(gap)}`;
}

// Word-level comparison of two drafts. It reports which words are shared and
// nothing else; whether a change is an improvement stays the learner's call.
function compareDrafts(before, after) {
  const a = before.split(/\s+/).filter(Boolean);
  const b = after.split(/\s+/).filter(Boolean);
  if (a.length > LIMITS.diffWords || b.length > LIMITS.diffWords) {
    return { marked: false, before: lines(before), after: lines(after), removed: 0, added: 0 };
  }
  const width = b.length + 1;
  const table = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i * width + j] =
        a[i] === b[j]
          ? table[(i + 1) * width + j + 1] + 1
          : Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
    }
  }
  const keptA = new Array(a.length).fill(false);
  const keptB = new Array(b.length).fill(false);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) {
      keptA[i++] = true;
      keptB[j++] = true;
    } else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) i++;
    else j++;
  }
  return {
    marked: true,
    before: markWords(before, keptA, 'del'),
    after: markWords(after, keptB, 'ins'),
    removed: keptA.filter(kept => !kept).length,
    added: keptB.filter(kept => !kept).length,
  };
}

function mountRevision(root, hub) {
  const page = wire(root);
  const saved = hub.draft;
  // The email record whose review the learner arrived from, if the hub named one.
  const preferredKey = hub.preferredSourceId ? `e:${hub.preferredSourceId}` : '';
  const own = [
    ...writingSources(hub.sessions),
    ...emailSources(hub.records, [saved.key, preferredKey]),
  ].sort((a, b) => b.time - a.time);
  const samples = sampleSources(hub.records);
  // Practice examples are offered only while the learner has no text of their own.
  // One that is already being revised stays reachable so that work is not stranded.
  const unfinishedSample = own.length ? samples.find(item => item.key === saved.key) : null;
  const sources = own.length ? (unfinishedSample ? [...own, unfinishedSample] : own) : samples;
  const preferred = preferredKey
    ? sources.find(item => item.kind === 'email' && item.key === preferredKey)
    : null;
  // Never above one record row, and never below the original it starts from.
  const secondLimit = source =>
    Math.min(LIMITS.second, Math.max(1600, source.original.length + LIMITS.secondExtra));

  const state = {
    stage: 'source', // source → target → draft → compare
    key: '', // the source being revised
    pick: sources[0].key, // the radio selection on the source screen
    target: '',
    second: '',
    why: '',
    check: '',
    seen: false, // the reference has been opened; the second draft is frozen
    orphan: '', // a saved second draft whose original no longer exists
    missing: false, // the email the learner arrived from is not among the sources
    confirm: '',
  };
  const sourceOf = () => sources.find(item => item.key === state.key);
  const targetOf = source => source?.targets.find(item => item.id === state.target);
  const changed = source =>
    !!state.second.trim() && squash(state.second) !== squash(source.original);
  // Characters of the text that would be saved beyond what a record row can hold.
  const overflow = source => Math.max(0, state.second.trim().length - secondLimit(source));

  const savedSecond = clean(saved.second, LIMITS.secondSaved);
  const resumed = sources.find(item => item.key === saved.key);
  if (resumed) {
    // A draft in progress always wins over the email the learner arrived from.
    state.key = state.pick = resumed.key;
    if (resumed.targets.some(item => item.id === saved.target)) state.target = saved.target;
    // Kept whole even when it is longer than the limit now allows: the learner
    // shortens it in the editor, and until then it cannot be compared or saved.
    state.second = savedSecond;
    state.why = clean(saved.why, LIMITS.note);
    if (OUTCOMES.some(item => item.id === saved.check)) state.check = saved.check;
    let stage = REVISION_STAGES.includes(saved.stage) ? saved.stage : 'source';
    if (stage === 'compare' && (!changed(resumed) || overflow(resumed))) stage = 'draft';
    if ((stage === 'draft' || stage === 'compare') && !state.target) stage = 'target';
    if (stage === 'draft' && !state.second.trim()) state.second = resumed.original;
    state.stage = stage;
    state.seen = stage === 'compare' && saved.seen === true;
  } else {
    if (typeof saved.key === 'string' && savedSecond.trim()) state.orphan = savedSecond;
    // Nothing is being revised yet, so the email the learner came from is offered
    // first. When it cannot be found, no other text is selected in its place.
    if (preferredKey) {
      state.pick = preferred ? preferred.key : '';
      state.missing = !preferred;
    }
  }

  const keeper = keepDraft(hub, () => ({
    v: 1,
    stage: state.stage,
    key: state.key,
    target: state.target,
    second: state.second,
    why: state.why,
    check: state.check,
    seen: state.seen,
  }));

  function resetWork(key) {
    Object.assign(state, {
      key,
      target: '',
      second: '',
      why: '',
      check: '',
      seen: false,
      orphan: '',
      missing: false,
      confirm: '',
    });
  }

  const preview = text => {
    const flat = squash(text);
    return flat.length > 120 ? `${flat.slice(0, 120)}…` : flat;
  };

  function sourceView() {
    const practice = sources.every(item => item.kind === 'sample');
    const legend = practice
      ? '연습용 예시 (내 글 아님)'
      : unfinishedSample
        ? '내가 쓴 글과 이어 쓰던 연습용 예시'
        : '내가 쓴 글';
    return `<section class="wl-panel" data-revision-sources aria-labelledby="ws-revision-pick">
      <h2 id="ws-revision-pick" tabindex="-1">고쳐 쓸 글 고르기</h2>
      <p class="wl-note">${
        practice
          ? '아직 고쳐 쓸 내 글이 없어요. Writing 연습이나 후속 이메일 활동을 마치면 그 글이 여기에 나타나요. 지금은 피드백이 미리 달린 연습용 예시로 흐름을 익혀 보세요. 예시는 내가 쓴 글이 아니라고 기록에도 표시돼요.'
          : '내가 쓴 글과 거기에 달린 피드백 가운데 하나를 골라 두 번째 초안을 써요. 원문은 어떤 경우에도 바뀌지 않아요.'
      }</p>
      ${
        state.orphan
          ? `<div data-revision-orphan><p class="wl-error" role="alert">이어 쓰던 두 번째 초안의 원문을 찾을 수 없어요. 기록이 지워졌을 수 있어요. 쓰던 내용은 아래에 남겨 두었고, 새 글을 고르거나 지우기 전까지 보관돼요.</p>
            <p lang="en">${lines(state.orphan)}</p>
            <div class="wl-row">${button('drop-orphan', '남은 초안 지우기')}</div></div>`
          : ''
      }
      ${
        state.missing
          ? '<p class="wl-note" data-revision-missing>방금 보던 이메일 초안은 고쳐 쓸 글 목록에서 찾을 수 없어요. 다른 글을 대신 골라 두지 않았으니, 고쳐 쓸 글을 아래에서 직접 골라 주세요.</p>'
          : ''
      }
      <fieldset><legend>${legend}</legend>
        <div class="wl-options">${sources
          .map(
            item => `<label data-revision-source="${esc(item.key)}" data-source-kind="${item.kind}">
            <input type="radio" name="ws-revision-source" value="${esc(item.key)}"${item.key === state.pick ? ' checked' : ''}>
            <span><strong>${esc(item.badge)}</strong> · ${esc(item.title)}${item.when ? ` · ${esc(item.when)}` : ''}<br>
              <span class="wl-note">${esc(item.kindNote)} · 고를 수 있는 초점 ${item.targets.length}개</span><br>
              <span lang="en">${esc(preview(item.original))}</span></span></label>`,
          )
          .join('')}</div>
      </fieldset>
      ${errorSlot('source')}
      <div class="wl-row">${button('use-source', '이 글로 시작하기', true)}</div>
      ${state.confirm === 'switch' ? confirmRow('switch', '다른 글로 바꾸면 쓰던 두 번째 초안이 지워져요.', '지우고 바꾸기') : ''}
    </section>`;
  }

  function targetView(source) {
    return `<section class="wl-panel" data-revision-original data-source-kind="${source.kind}" aria-labelledby="ws-revision-original">
        <h2 id="ws-revision-original" tabindex="-1">원문 (바뀌지 않아요)</h2>
        <p class="wl-note" data-revision-origin>출처 · ${esc(source.origin)}</p>
        ${source.context.length ? `<dl>${source.context.map(row => `<div><dt>${esc(row.label)}</dt><dd>${lines(row.text)}</dd></div>`).join('')}</dl>` : ''}
        <p lang="en" data-revision-original-text>${lines(source.original)}</p>
      </section>
      <section class="wl-panel" data-revision-targets aria-labelledby="ws-revision-focus">
        <h2 id="ws-revision-focus">고칠 초점 한 가지 고르기</h2>
        <p class="wl-note">${esc(source.basis)} 한 번에 하나만 고쳐야 무엇이 달라졌는지 비교할 수 있어요.</p>
        <fieldset><legend>이번에 반영할 한 가지</legend>
          <div class="wl-options">${source.targets
            .map(
              item => `<label data-revision-target="${esc(item.id)}">
              <input type="radio" name="ws-revision-target" value="${esc(item.id)}"${item.id === state.target ? ' checked' : ''}>
              <span><strong>${esc(item.tag)}</strong><br>${lines(item.text)}</span></label>`,
            )
            .join('')}</div>
        </fieldset>
        ${errorSlot('target')}
        <div class="wl-row">${button('write', '두 번째 초안 쓰기', true)}${button('sources', '다른 글 고르기')}</div>
      </section>`;
  }

  const countLine = source => {
    const extra = overflow(source);
    return `두 번째 초안 ${countWords(state.second)}단어 · 원문 ${countWords(source.original)}단어${
      extra
        ? ` · 기록에 담을 수 있는 ${secondLimit(source)}자를 ${extra}자 넘었어요. 줄여야 비교하고 저장할 수 있어요`
        : ''
    }`;
  };

  function draftView(source) {
    const target = targetOf(source);
    return `<section class="wl-panel" data-revision-focus aria-labelledby="ws-revision-aim">
        <h2 id="ws-revision-aim" tabindex="-1">이번에 고칠 초점</h2>
        <p><strong>${esc(target.tag)}</strong><br>${lines(target.text)}</p>
        <p class="wl-note" data-revision-origin>출처 · ${esc(source.origin)}</p>
      </section>
      <div class="wl-row" data-revision-drafts>
        <section class="wl-panel" data-revision-original data-source-kind="${source.kind}" ${COLUMN} aria-labelledby="ws-revision-original">
          <h2 id="ws-revision-original">원문 (수정할 수 없어요)</h2>
          <p lang="en" data-revision-original-text>${lines(source.original)}</p>
        </section>
        <section class="wl-panel" data-revision-editor ${COLUMN} aria-label="두 번째 초안 작성">
          <label class="wl-field"><span>두 번째 초안</span>
            <textarea lang="en" rows="12" maxlength="${secondLimit(source)}" spellcheck="true" aria-describedby="ws-revision-help" data-revision-second>
${esc(state.second)}</textarea></label>
          <p class="wl-note" id="ws-revision-help">원문을 복사해 두었어요. 고른 초점에 맞게 직접 고쳐 쓰세요. 참고 답안은 두 초안을 비교한 뒤에 열 수 있어요.</p>
          <p class="wl-note" data-revision-count>${countLine(source)}</p>
          ${errorSlot('draft')}
          <div class="wl-row">${button('compare', '두 초안 비교하기', true)}${button('retarget', '초점 다시 고르기')}${button('restore', '원문에서 다시 시작')}${button('clear', '처음부터 다시 하기')}</div>
          ${state.confirm === 'wipe' ? confirmRow('wipe', '두 번째 초안과 메모를 지우고 처음부터 다시 할까요?', '모두 지우기') : ''}
        </section>
      </div>`;
  }

  function compareView(source) {
    const target = targetOf(source);
    const diff = compareDrafts(source.original, state.second.trim());
    const outcome = OUTCOMES.find(item => item.id === state.check);
    const reference = source.reference;
    return `<section class="wl-panel" data-revision-summary aria-labelledby="ws-revision-compare">
        <h2 id="ws-revision-compare" tabindex="-1">두 초안 비교</h2>
        <dl>
          <div><dt>출처</dt><dd data-revision-origin>${esc(source.origin)}</dd></div>
          <div><dt>고친 초점</dt><dd data-revision-focus-text><strong>${esc(target.tag)}</strong> · ${lines(target.text)}</dd></div>
        </dl>
        <p class="wl-note" data-revision-diff>${
          diff.marked
            ? `자동 비교 · 원문에서 뺀 단어 ${diff.removed}개(취소선), 새로 쓴 단어 ${diff.added}개(밑줄). 단어가 같은지만 비교한 결과이고 평가가 아니에요.`
            : '글이 길어서 달라진 단어 표시는 생략했어요. 두 글을 나란히 읽으며 직접 비교해 보세요.'
        }</p>
      </section>
      <div class="wl-row" data-revision-drafts>
        <section class="wl-panel" data-revision-original data-source-kind="${source.kind}" ${COLUMN} aria-labelledby="ws-revision-original">
          <h2 id="ws-revision-original">원문 (그대로 보존)</h2>
          <p lang="en" data-revision-original-text>${diff.before}</p>
        </section>
        <section class="wl-panel" data-revision-second-text ${COLUMN} aria-labelledby="ws-revision-second">
          <h2 id="ws-revision-second">두 번째 초안</h2>
          <p lang="en">${diff.after}</p>
        </section>
      </div>
      <section class="wl-panel" data-revision-reflect aria-labelledby="ws-revision-reflect">
        <h2 id="ws-revision-reflect">고친 내용 돌아보기 (자기 점검)</h2>
        <fieldset><legend>고른 초점이 두 번째 초안에 반영됐나요?</legend>${choices('ws-revision-check', OUTCOMES, state.check)}</fieldset>
        <p class="wl-note" role="status" data-revision-tip>${esc(outcome ? outcome.tip : '')}</p>
        <label class="wl-field"><span>무엇을 왜 바꿨나요? (한국어로 써도 돼요)</span>
          <textarea rows="3" maxlength="${LIMITS.note}" data-revision-why>
${esc(state.why)}</textarea></label>
        ${
          reference && state.seen
            ? `<div data-revision-reference><h3 tabindex="-1">${esc(reference.label)}</h3>
                <p class="wl-example" lang="en">${lines(reference.text)}</p>
                <p class="wl-note">참고 답안을 연 뒤에는 두 번째 초안을 바꿀 수 없어요. 차이는 다음 연습에서 반영해 보세요.</p></div>`
            : reference
              ? '<p class="wl-note">참고 답안을 열면 두 번째 초안은 더 고칠 수 없어요. 더 고치고 싶다면 먼저 고친 뒤에 여세요.</p>'
              : ''
        }
        ${errorSlot('reflect')}
        <div class="wl-row">${button('finish', '기록에 저장하고 마치기', true)}${state.seen ? '' : button('rewrite', '두 번째 초안 더 고치기')}${
          reference && !state.seen ? button('reveal', '참고 답안 보기') : ''
        }${button('clear', '처음부터 다시 하기')}</div>
        ${state.confirm === 'wipe' ? confirmRow('wipe', '두 번째 초안과 메모를 지우고 처음부터 다시 할까요?', '모두 지우기') : ''}
      </section>`;
  }

  function render(focus) {
    const source = sourceOf();
    if (!source || !REVISION_STAGES.includes(state.stage)) state.stage = 'source';
    const body =
      state.stage === 'compare'
        ? compareView(source)
        : state.stage === 'draft'
          ? draftView(source)
          : state.stage === 'target'
            ? targetView(source)
            : sourceView();
    root.innerHTML = `<div class="wl-stack" data-studio="revision" data-stage="${state.stage}" data-source-kind="${state.stage === 'source' ? '' : source.kind}">${body}</div>`;
    if (focus) root.querySelector(focus)?.focus();
  }

  function begin(key) {
    resetWork(key);
    state.stage = 'target';
    keeper.now();
    render('#ws-revision-original');
  }

  page.on('input', event => {
    const field = event.target;
    if (field.matches('[data-revision-second]')) {
      const source = sourceOf();
      // Up to the limit; a draft already past it may shrink but never grow, and is
      // not cut behind the learner's back while they shorten it.
      state.second = field.value.slice(0, Math.max(secondLimit(source), state.second.length));
      root.querySelector('[data-revision-count]').textContent = countLine(source);
    } else if (field.matches('[data-revision-why]')) state.why = field.value.slice(0, LIMITS.note);
    else return;
    clearErrors(root);
    keeper.soon();
  });

  page.on('change', event => {
    const field = event.target;
    if (!field.matches('input[type="radio"]')) {
      if (state.key) keeper.now();
      return;
    }
    if (!field.checked) return;
    if (field.name === 'ws-revision-source' && sources.some(item => item.key === field.value)) {
      state.pick = field.value; // nothing is saved until the learner starts with it
      clearErrors(root);
    } else if (
      field.name === 'ws-revision-target' &&
      sourceOf()?.targets.some(item => item.id === field.value)
    ) {
      state.target = field.value;
      clearErrors(root);
      keeper.now();
    } else if (field.name === 'ws-revision-check') {
      const outcome = OUTCOMES.find(item => item.id === field.value);
      if (!outcome) return;
      state.check = outcome.id;
      const tip = root.querySelector('[data-revision-tip]');
      if (tip) tip.textContent = outcome.tip;
      clearErrors(root);
      keeper.now();
    }
  });

  page.act({
    'use-source'() {
      const picked = sources.find(item => item.key === state.pick);
      if (!picked) {
        showError(
          root,
          'source',
          '고쳐 쓸 글을 하나 골라 주세요.',
          'input[name="ws-revision-source"]',
        );
        return;
      }
      const working = sourceOf();
      if (working && picked.key === working.key) {
        state.stage = 'target';
        keeper.now();
        render('#ws-revision-original');
        return;
      }
      if (working && (changed(working) || state.why.trim())) {
        state.confirm = 'switch';
        render('[data-studio-confirm] button');
        return;
      }
      begin(picked.key);
    },
    switch() {
      if (sources.some(item => item.key === state.pick)) begin(state.pick);
    },
    'drop-orphan'() {
      state.orphan = '';
      keeper.clear();
      hub.notify('남아 있던 두 번째 초안을 지웠어요.');
      render('#ws-revision-pick');
    },
    sources() {
      state.stage = 'source';
      state.pick = state.key || sources[0].key;
      state.confirm = '';
      keeper.now();
      render('#ws-revision-pick');
    },
    write() {
      const source = sourceOf();
      if (!source || state.stage !== 'target') return;
      if (!targetOf(source)) {
        showError(
          root,
          'target',
          '이번에 반영할 초점을 하나 골라 주세요.',
          'input[name="ws-revision-target"]',
        );
        return;
      }
      if (!state.second.trim()) state.second = source.original;
      state.stage = 'draft';
      keeper.now();
      render('[data-revision-second]');
    },
    retarget() {
      if (state.stage !== 'draft') return;
      state.stage = 'target';
      keeper.now();
      render('#ws-revision-original');
    },
    restore() {
      const source = sourceOf();
      if (!source || state.stage !== 'draft') return;
      state.second = source.original;
      keeper.now();
      render('[data-revision-second]');
    },
    compare() {
      const source = sourceOf();
      if (!source || state.stage !== 'draft') return;
      if (!state.second.trim()) {
        showError(
          root,
          'draft',
          '두 번째 초안이 비어 있어요. 원문에서 고른 초점에 해당하는 부분을 고쳐 써 주세요.',
          '[data-revision-second]',
        );
        return;
      }
      const extra = overflow(source);
      if (extra) {
        showError(
          root,
          'draft',
          `두 번째 초안이 기록에 담을 수 있는 ${secondLimit(source)}자를 ${extra}자 넘었어요. 저장할 때 잘리지 않도록 직접 줄인 뒤에 비교해 주세요. 줄이기 전까지 쓴 내용은 그대로 남아 있어요.`,
          '[data-revision-second]',
        );
        return;
      }
      if (!changed(source)) {
        showError(
          root,
          'draft',
          '두 번째 초안이 원문과 같아요. 고른 초점에 맞게 한 군데 이상 직접 고쳐 주세요.',
          '[data-revision-second]',
        );
        return;
      }
      state.stage = 'compare';
      keeper.now();
      render('#ws-revision-compare');
    },
    rewrite() {
      // Only until the reference has been opened; after that the draft is frozen.
      if (state.stage !== 'compare' || state.seen) return;
      state.stage = 'draft';
      keeper.now();
      render('[data-revision-second]');
    },
    reveal() {
      if (state.stage !== 'compare' || !sourceOf()?.reference) return;
      state.seen = true;
      keeper.now();
      render('[data-revision-reference] h3');
    },
    clear() {
      state.confirm = 'wipe';
      render('[data-studio-confirm] button');
    },
    wipe() {
      resetWork('');
      state.stage = 'source';
      state.pick = sources[0].key;
      keeper.clear();
      hub.notify('두 번째 초안과 메모를 지웠어요. 원문은 그대로예요.');
      render('#ws-revision-pick');
    },
    keep() {
      state.confirm = '';
      render(
        state.stage === 'source'
          ? '#ws-revision-pick'
          : state.stage === 'draft'
            ? '[data-revision-second]'
            : '[data-studio-act="finish"]',
      );
    },
    finish() {
      const source = sourceOf();
      const target = targetOf(source);
      if (state.stage !== 'compare' || !source || !target || !changed(source) || overflow(source))
        return;
      const outcome = OUTCOMES.find(item => item.id === state.check);
      if (!outcome) {
        showError(
          root,
          'reflect',
          '고른 초점이 반영됐는지 먼저 직접 골라 주세요.',
          'input[name="ws-revision-check"]',
        );
        return;
      }
      if (!state.why.trim()) {
        showError(
          root,
          'reflect',
          '무엇을 왜 바꿨는지 한 줄로 적어 주세요. 피드백과 고친 내용을 잇는 기록이 돼요.',
          '[data-revision-why]',
        );
        return;
      }
      // Only an email record this revision was really read from is named as its
      // source; the id is that record's own, never one taken from the draft or ctx.
      const linked =
        source.kind === 'email' &&
        (typeof source.sourceId === 'string'
          ? source.sourceId !== ''
          : Number.isFinite(source.sourceId));
      handIn(hub, keeper, root, 'reflect', {
        title: `고쳐 쓰기 · ${source.kind === 'sample' ? `연습용 예시: ${source.title}` : source.title}`,
        ...(linked ? { sourceId: source.sourceId } : {}),
        rows: [
          { label: '출처', text: source.origin },
          { label: '고친 초점', text: `${target.tag} · ${target.text}` },
          { label: '원문 (그대로 보존)', text: source.original },
          { label: '두 번째 초안', text: state.second.trim() },
          { label: '바꾼 내용과 이유 (내 메모)', text: state.why.trim() },
          { label: '자기 점검 · 초점 반영', text: `${outcome.label} → ${outcome.tip}` },
        ],
      });
    },
  });

  render();
  return function cleanup() {
    keeper.close();
    page.stop();
  };
}

/* ---------- entry point ---------- */

const ACTIVITIES = { email: mountEmail, retake: mountRetake, revision: mountRevision };

/**
 * Mounts one studio activity into the body element the hub provides.
 * @param {Element} root dedicated activity body, created fresh by the hub for this mount
 * @param {'email'|'retake'|'revision'} id
 * @param {object} ctx hub context (records, sessions, draft, saveDraft, finish, speak, stopSpeech, notify,
 *   and for revision an optional preferredSourceId: the id of the email record the learner arrived from)
 * @returns {() => void} synchronous cleanup
 */
export function mountStudio(root, id, ctx) {
  if (!(root instanceof Element)) return () => {};
  const mount = Object.hasOwn(ACTIVITIES, id) ? ACTIVITIES[id] : null;
  if (!mount) {
    root.innerHTML =
      '<p class="wl-error" role="alert">이 활동을 찾을 수 없어요. 목록으로 돌아가 다시 선택해 주세요.</p>';
    return () => {};
  }
  return mount(root, hubOf(ctx));
}
