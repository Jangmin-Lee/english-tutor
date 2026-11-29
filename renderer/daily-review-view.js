// Cadence — daily review dialog body.
// Pure view: returns an HTML string for the inside of <dialog class="daily-review-dialog">.
// The host owns the <dialog>, aria-labelledby="daily-review-title", focus, and event handling.

const ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
};

function esc(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"'`]/g, ch => ESCAPES[ch]);
}

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

const pad = n => String(n).padStart(2, '0');

const WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];

function parseDay(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text(value));
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(y, mo - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null;
  return {
    iso: m[0],
    numerals: `${m[2]}.${m[3]}`,
    spoken: `${y}년 ${mo}월 ${d}일 ${WEEKDAYS[date.getDay()]}`,
    weekday: WEEKDAYS[date.getDay()],
  };
}

// Notice timestamps are shown in the device's local time, like the reminder.
function parseMoment(value) {
  if (value === null || value === undefined || value === '') return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return {
    iso: date.toISOString(),
    label: `${date.getMonth() + 1}월 ${date.getDate()}일 ${pad(date.getHours())}:${pad(date.getMinutes())}`,
  };
}

// Labels name the kind and the action only. They say nothing about what happened.
const NOTICE_KINDS = {
  transcript: { label: '대화록', action: '대화록 열기' },
  feedback: { label: '피드백', action: '피드백 열기' },
  lesson: { label: '수업', action: '수업 열기' },
  reminder: { label: '학습 시간', action: '학습 알림 보기' },
};
const NOTICE_FALLBACK = { label: '알림', action: '알림 열기' };

function lessonView(lesson, index, { confirmDelete, disabled, improving }) {
  if (improving === lesson.id) disabled = ' disabled';
  const id = esc(lesson.id);
  const key = `daily-review-lesson-${index}`;
  const title = text(lesson.title) || '제목 없는 수업';
  const goal = text(lesson.goal);
  const opening = text(lesson.opening);
  const issues = (
    Array.isArray(lesson.quality && lesson.quality.issues) ? lesson.quality.issues : []
  )
    .map(issue => ({
      reason: text(issue && issue.reason),
      improvement: text(issue && issue.improvement),
    }))
    .filter(issue => issue.reason || issue.improvement);
  const confirming = confirmDelete !== '' && String(lesson.id) === confirmDelete;

  const issueItems = issues
    .map(
      issue => `
            <li class="daily-review__issue">
              ${issue.reason ? `<p class="daily-review__reason">${esc(issue.reason)}</p>` : ''}
              ${
                issue.improvement
                  ? `<p class="daily-review__improvement"><span class="daily-review__tag">개선 요청</span> ${esc(issue.improvement)}</p>`
                  : ''
              }
            </li>`,
    )
    .join('');

  const decision = confirming
    ? `
        <div class="daily-review__confirm" role="group" aria-labelledby="${key}-confirm">
          <p class="daily-review__confirm-text" id="${key}-confirm">‘${esc(title)}’ 수업을 삭제할까요?</p>
          <div class="daily-review__actions">
            <button type="button" class="daily-review__btn daily-review__btn--solid" data-lesson-action="confirm-delete" data-lesson-id="${id}"${disabled}>수업 삭제</button>
            <button type="button" class="daily-review__btn" data-lesson-action="cancel-delete" data-lesson-id="${id}"${disabled}>취소</button>
          </div>
        </div>`
    : `
        <div class="daily-review__decision" role="group" aria-labelledby="${key}-ask">
          <p class="daily-review__ask" id="${key}-ask">이 수업을 어떻게 할까요?</p>
          <p class="daily-review__cost" id="${key}-cost">개선을 요청하면 이 수업과 개선 요청을 OpenAI로 보냅니다. 이번 달 제작 예산을 사용하며, 새 수업이 완성될 때까지 원래 수업을 보관해요.</p>
          <div class="daily-review__actions">
            <button type="button" class="daily-review__btn" data-lesson-action="keep" data-lesson-id="${id}"${disabled}>그대로 유지</button>
            <button type="button" class="daily-review__btn" data-lesson-action="improve" data-lesson-id="${id}" aria-describedby="${key}-cost"${improving ? ' disabled' : disabled}>${improving === lesson.id ? '개선 중…' : '개선 요청하기'}</button>
            <button type="button" class="daily-review__btn daily-review__btn--quiet" data-lesson-action="delete" data-lesson-id="${id}"${disabled}>삭제</button>
          </div>
        </div>`;

  return `
      <li class="daily-review__lesson">
        <article aria-labelledby="${key}-title">
          <h4 class="daily-review__lesson-title" id="${key}-title">${esc(title)}</h4>
          <div class="daily-review__lesson-body">
            <div class="daily-review__context">
              ${goal ? `<p class="daily-review__goal"><span class="daily-review__tag">목표</span> ${esc(goal)}</p>` : ''}
              ${
                opening
                  ? `<figure class="daily-review__sample">
                <figcaption class="daily-review__tag">첫 질문</figcaption>
                <blockquote lang="en" class="daily-review__opening">${esc(opening)}</blockquote>
              </figure>`
                  : ''
              }
            </div>
            <div class="daily-review__why">
              <h5 class="daily-review__why-title">검토가 필요한 이유</h5>
              ${
                issues.length
                  ? `<ul class="daily-review__issues">${issueItems}
              </ul>`
                  : '<p class="daily-review__empty">기록된 이유와 개선 요청이 없습니다.</p>'
              }
            </div>
          </div>${decision}
        </article>
      </li>`;
}

function noticeView(notice, { disabled }) {
  const kind = Object.prototype.hasOwnProperty.call(NOTICE_KINDS, notice.kind)
    ? NOTICE_KINDS[notice.kind]
    : NOTICE_FALLBACK;
  const when = parseMoment(notice.createdAt);
  const unread = notice.read !== true;
  const target = text(notice.target);
  return `
        <li class="daily-review__notice${unread ? ' is-unread' : ''}">
          <p class="daily-review__notice-text">
            <span class="daily-review__notice-kind">${kind.label}</span>
            <span class="daily-review__notice-state">${unread ? '읽지 않음' : '읽음'}</span>
            ${when ? `<time class="daily-review__notice-time" datetime="${esc(when.iso)}">${esc(when.label)}</time>` : ''}
          </p>
          <button type="button" class="daily-review__btn daily-review__btn--small" data-open-notice="${esc(notice.id)}"${
            target ? ` data-notice-target="${esc(target)}"` : ''
          }${disabled}>${kind.action}</button>
        </li>`;
}

export function dailyReviewView({
  snapshot,
  lessons = [],
  status = '',
  confirmDelete = '',
  improving = '',
  busy = false,
} = {}) {
  const snap = snapshot && typeof snapshot === 'object' ? snapshot : {};
  const acknowledged = snap.acknowledged === true;
  const reminder = snap.reminder && typeof snap.reminder === 'object' ? snap.reminder : {};
  const reminderTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(text(reminder.time))
    ? text(reminder.time)
    : '';
  const notices = (Array.isArray(snap.notices) ? snap.notices : []).filter(
    n => n && typeof n === 'object',
  );
  const pending = (Array.isArray(lessons) ? lessons : []).filter(
    l => l && typeof l === 'object' && l.quality && l.quality.status === 'needs-review',
  );
  const unreadCount = notices.filter(n => n.read !== true).length;
  const day = parseDay(snap.date);
  const disabled = busy ? ' disabled' : '';
  const ctx = { confirmDelete: text(confirmDelete), disabled, improving };

  const summary = [
    pending.length ? `검토할 수업 ${pending.length}개` : '검토할 수업 없음',
    unreadCount ? `읽지 않은 알림 ${unreadCount}개` : '읽지 않은 알림 없음',
  ].join(', ');

  const lessonSection = pending.length
    ? `
    <section class="daily-review__section" aria-labelledby="daily-review-lessons-title">
      <h3 class="daily-review__section-title" id="daily-review-lessons-title">검토가 필요한 수업 <span class="daily-review__count">${pending.length}</span></h3>
      <ul class="daily-review__lessons">${pending.map((lesson, i) => lessonView(lesson, i, ctx)).join('')}</ul>
    </section>`
    : '';

  function noticeList(entries) {
    return `<ul class="daily-review__notices">${entries.map(notice => noticeView(notice, ctx)).join('')}</ul>`;
  }

  const noticeSection = `
    <section class="daily-review__section" aria-labelledby="daily-review-notices-title">
      <h3 class="daily-review__section-title" id="daily-review-notices-title">알림${
        notices.length ? ` <span class="daily-review__count">${notices.length}</span>` : ''
      }</h3>
      ${
        notices.length
          ? noticeList(notices.slice(0, 5))
          : '<p class="daily-review__empty">대화록과 피드백이 도착하거나 새 수업이 완성되면 여기에 표시돼요.</p>'
      }
      ${notices.length > 5 ? `<details class="daily-review__earlier"><summary>이전 알림 ${notices.length - 5}개</summary>${noticeList(notices.slice(5))}</details>` : ''}
      <div class="daily-result-preview" data-result-detail hidden></div>
    </section>`;

  const reminderSection = `
    <section class="daily-review__section" aria-labelledby="daily-review-reminder-title">
      <h3 class="daily-review__section-title" id="daily-review-reminder-title">매일 학습 알림</h3>
      <form class="daily-review__reminder" data-reminder-form aria-labelledby="daily-review-reminder-title">
        <label class="daily-review__check">
          <input type="checkbox" name="enabled"${reminder.enabled === true ? ' checked' : ''}${disabled}>
          <span>매일 학습 알림 받기</span>
        </label>
        <label class="daily-review__time">
          <span>시간</span>
          <input type="time" name="time" required value="${esc(reminderTime)}" aria-describedby="daily-review-reminder-note"${disabled}>
        </label>
        <button type="submit" class="daily-review__btn"${disabled}>알림 설정 저장</button>
        <p class="daily-review__note" id="daily-review-reminder-note">이 기기의 현지 시각에 알려드려요. ${reminder.delivery === 'system' ? '앱을 종료해도 macOS에서 알림을 보냅니다.' : 'Cadence가 실행 중일 때 알림을 받을 수 있어요.'}</p>
        ${text(reminder.issue) ? `<p class="daily-review__delivery-issue" role="alert">${esc(reminder.issue)}</p>` : ''}
      </form>
    </section>`;

  const footer = acknowledged
    ? `
    <footer class="daily-review__footer">
      <button type="button" class="daily-review__btn daily-review__btn--solid" data-daily-close${disabled}>닫기</button>
    </footer>`
    : `
    <footer class="daily-review__footer">
      ${
        pending.length
          ? '<p class="daily-review__note" id="daily-review-ack-note">검토할 수업은 나중에 다시 열어 결정할 수 있어요.</p>'
          : ''
      }
      <button type="button" class="daily-review__btn daily-review__btn--solid" data-daily-ack${
        pending.length ? ' aria-describedby="daily-review-ack-note"' : ''
      }${disabled}>오늘 확인했어요</button>
    </footer>`;

  return `
<div class="daily-review"${busy ? ' aria-busy="true"' : ''}>
  <header class="daily-review__header">
    <div class="daily-review__heading">
      <h2 tabindex="-1" class="daily-review__title" id="daily-review-title">오늘 확인</h2>
      <p class="daily-review__summary">${summary}</p>
    </div>
    ${
      day
        ? `<time class="daily-review__date" datetime="${esc(day.iso)}" aria-label="${esc(day.spoken)}"><span class="daily-review__date-num">${esc(day.numerals)}</span><span class="daily-review__date-day">${day.weekday}</span></time>`
        : ''
    }
  </header>
  <p class="daily-review__status" role="status">${esc(text(status))}</p>
  <div class="daily-review__scroll">${lessonSection}${noticeSection}${reminderSection}
  </div>${footer}
</div>
`;
}
