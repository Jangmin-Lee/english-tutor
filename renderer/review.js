import { icon } from './icons.js';
import { meetingFeedback } from './meeting-view.js';
import { rubricScores } from './rubric-view.js';

const escapeText = value =>
  String(value ?? '').replace(
    /[&<>"']/g,
    char =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[char],
  );

function makeView(container) {
  const root = document.createElement('div');
  root.className = 'review-view';
  container.replaceChildren(root);
  return root;
}

function circleButton(action, glyph, label, index = null, disabled = false) {
  const position = index == null ? '' : ` data-index="${index}"`;
  return `<button type="button" class="review-circle" data-action="${action}"${position}
    aria-label="${label}" title="${label}" ${disabled ? 'disabled' : ''}>${icon(glyph, 17)}</button>`;
}

function emptyView(root, glyph, title, description, onExplore) {
  root.innerHTML = `<section class="review-empty">
    <span class="review-empty-art" aria-hidden="true">${icon(glyph, 32)}</span>
    <h2>${title}</h2><p>${description}</p>
    ${onExplore ? `<button type="button" class="review-primary">시나리오 둘러보기 ${icon('arrow-right', 16)}</button>` : ''}
  </section>`;
  if (onExplore) root.querySelector('button').onclick = onExplore;
}

export function showNotebook(container, { saved, onRemove, onSpeak }) {
  const root = makeView(container);
  const cards = [...saved].filter(phrase => phrase?.text);
  let index = 0;
  let revealed = false;

  function render() {
    if (!cards.length) {
      emptyView(
        root,
        'bookmark',
        '아직 저장한 표현이 없어요',
        '업무 표현 사전이나 대화 연습에서 표현을 저장하면 이곳에서 복습할 수 있어요.',
      );
      return;
    }
    const current = cards[index];
    root.innerHTML = `<section class="review-flash" aria-label="표현 카드">
      <header class="review-card-header"><span>${icon('book-open', 17)} 표현 카드</span>
        <span class="review-counter">${index + 1} / ${cards.length}</span></header>
      <div class="review-flash-face" aria-live="polite">
        <div class="review-flash-phrase"><h2 lang="en">${escapeText(current.text)}</h2>
          ${circleButton('speak', 'volume-2', '영어 표현 듣기', index)}</div>
        ${revealed ? `<p class="review-meaning">${escapeText(current.meaning)}</p>` : ''}
        ${revealed && current.context ? `<p class="review-translation">${escapeText(current.context)}</p>` : ''}
        ${
          current.example
            ? `<div class="review-example"><p lang="en">${escapeText(current.example)}</p>
          ${revealed && current.translation ? `<p class="review-translation">${escapeText(current.translation)}</p>` : ''}</div>`
            : ''
        }
      </div>
      <footer class="review-card-footer">
        <button type="button" class="review-flip" data-action="flip" aria-expanded="${revealed}">${revealed ? '뜻 가리기' : '뜻 확인하기'}</button>
        <div class="review-actions">${circleButton('previous', 'chevron-left', '이전 표현', null, cards.length === 1)}
          ${circleButton('next', 'chevron-right', '다음 표현', null, cards.length === 1)}</div>
      </footer>
    </section>
    <section class="review-list-section"><div class="review-list-head"><h2>저장한 표현 <span class="review-count">${cards.length}</span></h2>
      <button type="button" class="cd-link" data-nav="workplace" data-journey-id="spaced">간격 복습하기 ${icon('arrow-right', 15)}</button></div>
      <ul class="review-list">${cards
        .map(
          (card, i) => `<li class="review-expression-row">
        <button type="button" data-action="select" data-index="${i}" class="review-select" aria-pressed="${i === index}">
          <span class="review-bookmark" aria-hidden="true">${icon('bookmark', 17)}</span>
          <span lang="en">${escapeText(card.text)}</span></button>
        <div class="review-actions">${circleButton('speak', 'volume-2', '영어 표현 듣기', i)}
          ${circleButton('remove', 'x', '표현 저장 해제', i)}</div>
      </li>`,
        )
        .join('')}</ul>
    </section>`;
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    const selected = Number(button.dataset.index);
    if (action === 'speak') {
      onSpeak(cards[selected].text);
      return;
    }
    if (action === 'remove') {
      if (onRemove(cards[selected].text) === false) return;
      cards.splice(selected, 1);
      if (selected < index || index >= cards.length) index = Math.max(0, index - 1);
      revealed = false;
      render();
      return;
    }
    if (action === 'flip') {
      revealed = !revealed;
    } else {
      index =
        action === 'select'
          ? selected
          : (index + (action === 'previous' ? -1 : 1) + cards.length) % cards.length;
      revealed = false;
    }
    render();
    root
      .querySelector(
        action === 'select'
          ? `[data-action="select"][data-index="${index}"]`
          : `[data-action="${action}"]`,
      )
      ?.focus({ preventScroll: true });
  });
  render();
}

const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});
function formatDate(value) {
  const time = new Date(value);
  return Number.isNaN(time.getTime()) ? '' : dateFormat.format(time);
}

function durationLabel(seconds) {
  if (seconds < 60) return `${seconds}초`;
  return `${Math.floor(seconds / 60)}분${seconds % 60 ? ` ${seconds % 60}초` : ''}`;
}

function summaryMetric(glyph, label, value) {
  return `<div class="review-stat"><span class="review-stat-symbol" aria-hidden="true">${icon(glyph, 19)}</span>
    <div><dt>${label}</dt><dd>${value}</dd></div></div>`;
}

function pronunciationDetail(advice) {
  if (!advice?.observation && !advice?.exercise) return '';
  return `<section class="review-pronunciation"><h3>${icon('headphones', 17)} AI 발음 피드백</h3>
    ${advice.target ? `<p lang="en">${escapeText(advice.target)}</p>` : ''}
    <dl>${advice.referencePart ? `<div><dt>연습 구간</dt><dd lang="en">${escapeText(advice.referencePart)}</dd></div>` : ''}
    ${advice.observation ? `<div><dt>${advice.clarity === 'uncertain' ? '판단이 어려운 부분' : '녹음에서 들린 점'}</dt><dd>${escapeText(advice.observation)}</dd></div>` : ''}
    ${advice.exercise ? `<div><dt>다음 연습</dt><dd>${escapeText(advice.exercise)}</dd></div>` : ''}</dl></section>`;
}

function meetingDetail(meeting) {
  if (!Array.isArray(meeting?.points) || !Array.isArray(meeting.coverage)) return '';
  const statuses = { covered: '전달함', partial: '일부 전달', missing: '빠진 내용' };
  const points = meeting.points
    .map(
      (point, index) =>
        '<li>' +
        escapeText(statuses[meeting.coverage[index]] || '확인 필요') +
        ' · ' +
        escapeText(point) +
        '</li>',
    )
    .join('');
  return `<details class="review-meeting"><summary>회의 전달 내용과 다듬은 표현</summary>
    <ul>${points}</ul>${meeting.revision ? `<p lang="en">${escapeText(meeting.revision)}</p>` : ''}</details>`;
}

function skillLabel(mode) {
  return mode === 'writing' ? 'Writing' : 'Speaking';
}

export function showSavedMeetingReview(container, entry, onPractice) {
  const { mode, brief, result, answer, source } = entry.meetingReview;
  const root = document.createElement('div');
  root.className = 'sp-page sp-meeting sp-meeting-review rb-archive';
  root.innerHTML = `<div class="sp-top"><button type="button" class="sp-btn sp-back" data-nav="history">${icon('arrow-left', 16)}연습 기록으로</button></div>
    <div class="sp-intro"><div><h1>${skillLabel(mode)} 리뷰</h1><p class="sp-subtitle">${escapeText(entry.title)}</p>
    <p class="sp-subtitle">${escapeText(formatDate(entry.date))}</p></div></div>
    <div class="sp-aside sp-meeting-workspace">
      ${rubricScores(mode, result?.rubric)}
      <section class="sp-card"><h2>${mode === 'writing' ? '내가 쓴 답변' : '내가 말한 답변'}</h2>
        <p class="rb-saved-answer">${escapeText(answer)}</p><small>${escapeText(source)}</small></section>
      ${meetingFeedback(brief, result, mode)}
      <div><button type="button" class="sp-btn sp-primary" data-review-repeat>${icon('repeat', 16)}같은 과제 다시 연습하기</button></div>
    </div>`;
  container.replaceChildren(root);
  root.querySelector('[data-review-repeat]').onclick = () => onPractice(entry.scenarioId, mode);
}

function rephrasingDetail({ workNote, variants, setId }) {
  const practiced = Array.isArray(variants) ? variants.filter(item => item?.phrase) : [];
  return `<div class="review-transcript">
    ${workNote ? `<div class="review-dialogue"><span>내가 한 업무</span><p class="rb-saved-answer">${escapeText(workNote)}</p></div>` : ''}
    ${practiced
      .map(
        item => `<div class="review-dialogue">
      <p lang="en"><strong>${escapeText(item.phrase)}</strong></p>
      ${item.answer ? `<p class="rb-saved-answer" lang="en">${escapeText(item.answer)}</p>` : ''}
    </div>`,
      )
      .join('')}
  </div>
  ${setId ? `<button type="button" class="review-primary" data-nav="rephrase" data-rephrase-id="${escapeText(setId)}">${icon('repeat', 15)} 같은 상황 다시 연습하기</button>` : ''}`;
}

export function showHistory(
  container,
  { sessions, workplaceRecords = [], initialId, onStart, onReview, onWorkplaceReview, onExplore },
) {
  const root = makeView(container);
  const entries = [
    ...sessions.map(record => ({ record, workplace: false })),
    ...workplaceRecords.map(record => ({ record, workplace: true })),
  ].sort((a, b) => Date.parse(b.record.date) - Date.parse(a.record.date));
  let open = entries.findIndex(({ record, workplace }) => !workplace && record.id === initialId);

  function render() {
    if (!entries.length) {
      emptyView(
        root,
        'clock',
        '첫 연습을 기록해 보세요',
        '대화, 바꿔 말하기, 업무 영어 연습을 마치면 여기에서 다시 볼 수 있어요.',
        onExplore,
      );
      return;
    }
    const turns = sessions.reduce((sum, entry) => sum + (Number(entry.turns) || 0), 0);
    const seconds = sessions.reduce((sum, entry) => sum + (Number(entry.durationSec) || 0), 0);
    const hasTurns = sessions.some(entry => entry.turns != null);
    const hasDuration = sessions.some(entry => entry.durationSec != null);
    root.innerHTML = `<dl class="review-stats">
      ${summaryMetric('book-open', '전체 연습 기록', `${entries.length}회`)}
      ${summaryMetric('message-circle', '기록된 답변 수', hasTurns ? `${turns}회` : '집계 없음')}
      ${summaryMetric('clock', '측정된 연습 시간', hasDuration ? durationLabel(seconds) : '측정값 없음')}
    </dl>
    <section class="review-list-section"><h2>최근 연습</h2><ul class="review-list">
      ${entries
        .map(({ record: entry, workplace }, i) => {
          if (workplace)
            return `<li class="review-history-item">
              <button type="button" class="review-history-toggle" data-action="open-workplace-review" data-index="${i}">
                <span class="review-record-icon">${icon('briefcase', 20)}</span>
                <span class="review-record-info"><strong>${escapeText(entry.title)}</strong>
                  <small>${escapeText(formatDate(entry.date))} · 업무 영어 · 기록 열기</small></span>
                <span class="review-chevron">${icon('chevron-right', 18)}</span>
              </button></li>`;
          const active = open === i;
          const messages = Array.isArray(entry.history) ? entry.history : [];
          const hasDialogue = messages.some(message => message?.role === 'user');
          let activity = `대화 ${Number(entry.turns) || 0}회`;
          if (entry.beginnerLesson === 'cafe-order-v1') activity = '홈 한 문장 연습';
          else if (entry.rephrasing) activity = '업무 바꿔 말하기';
          else if (entry.meetingReview) activity = skillLabel(entry.meetingReview.mode);
          return `<li class="review-history-item">
          <button type="button" class="review-history-toggle" data-action="expand" data-index="${i}" aria-expanded="${active}" aria-controls="review-record-${i}">
            <span class="review-record-icon">${icon('message-circle', 20)}</span>
            <span class="review-record-info"><strong>${escapeText(entry.title || '스피킹 연습')}</strong>
              <small>${escapeText(formatDate(entry.date))} · ${activity}${typeof entry.meetingReview?.result?.rubric?.overall === 'number' ? ' · 연습 밴드 ' + escapeText(entry.meetingReview.result.rubric.overall) : ''}${entry.shadowCount ? ` · 따라 말하기 ${Number(entry.shadowCount)}회` : ''}</small></span>
            <span class="review-chevron">${icon('chevron-right', 18)}</span></button>
          <div id="review-record-${i}" class="review-record-detail" ${active ? '' : 'hidden'}>
            ${active && entry.rephrasing ? rephrasingDetail(entry.rephrasing) : ''}
            ${active && entry.meetingReview ? `<button type="button" class="review-primary" data-action="open-meeting-review" data-index="${i}">${skillLabel(entry.meetingReview.mode)} 리뷰 열기</button>` : ''}
            ${
              active
                ? `${
                    hasDialogue && !entry.meetingReview
                      ? `<div class="review-transcript">${messages
                          .map(
                            message => `<div class="review-dialogue">
              <span>${message.role === 'user' ? '나' : '연습 파트너'}</span><p>${escapeText(message.content)}</p>
              ${message.feedback ? `<small>피드백 · ${escapeText(message.feedback)}</small>` : ''}${meetingDetail(message.meeting)}</div>`,
                          )
                          .join('')}</div>`
                      : ''
                  }
              ${entry.feedback && entry.feedback !== entry.pronunciation?.exercise && !messages.some(message => message.feedback === entry.feedback) ? `<p class="review-summary-note"><b>피드백</b> ${escapeText(entry.feedback)}</p>` : ''}
              ${pronunciationDetail(entry.pronunciation)}
              ${entry.scenarioId ? `<button type="button" class="review-primary" data-action="retry" data-index="${i}">${icon('repeat', 15)} 같은 상황 다시 연습하기</button>` : ''}`
                : ''
            }
          </div></li>`;
        })
        .join('')}</ul></section>`;
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const index = Number(button.dataset.index);
    const entry = entries[index]?.record;
    if (!entry) return;
    if (button.dataset.action === 'open-workplace-review') {
      onWorkplaceReview(entry.id);
      return;
    }
    if (button.dataset.action === 'open-meeting-review') {
      onReview(entry.id);
      return;
    }
    if (button.dataset.action === 'retry') {
      onStart(entry.scenarioId, entry.meetingReview?.mode);
      return;
    }
    open = open === index ? -1 : index;
    render();
    root
      .querySelector(`[data-action="expand"][data-index="${index}"]`)
      ?.focus({ preventScroll: true });
  });
  render();
}
