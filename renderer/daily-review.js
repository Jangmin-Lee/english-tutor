import { dailyReviewView } from './daily-review-view.js';
import { practiceExcerpt } from './result-notices.js';
import { experienceNotice } from './experience.js';

export function createDailyReview(
  api,
  { layer, notify, canPrompt, navigate, hasSession, refreshLessons },
) {
  let snapshot, dialog, opener, reminderDraft, selected, detail;
  let lessons = [],
    status = '',
    confirmDelete = '',
    busy = false,
    improving = '',
    revision = 0,
    requestedOpen = false;

  function badge() {
    const count = snapshot?.notices.filter(item => !item.read).length || 0;
    for (const button of document.querySelectorAll('[data-action="daily-review"]')) {
      const span = button.querySelector('[data-unread]');
      if (!span) continue;
      span.textContent = count ? String(count) : '';
      button.setAttribute(
        'aria-label',
        count ? '오늘 확인 · 읽지 않은 알림 ' + count + '개' : '오늘 확인',
      );
    }
  }

  function paint() {
    badge();
    if (!dialog?.open || !snapshot) return;
    const focused = dialog.contains(document.activeElement) && document.activeElement;
    const restore =
      focused &&
      Array.from(focused.attributes)
        .filter(a => a.name === 'name' || a.name.startsWith('data-'))
        .map(a => (a.value ? '[' + a.name + '=' + CSS.escape(a.value) + ']' : '[' + a.name + ']'))
        .join('');
    const scroll = dialog.querySelector('.daily-review__scroll')?.scrollTop || 0;
    const expanded = Array.from(dialog.querySelectorAll('details')).map(el => el.open);
    dialog.innerHTML = dailyReviewView({
      snapshot,
      lessons,
      status,
      confirmDelete,
      busy,
      improving,
    });
    const form = dialog.querySelector('[data-reminder-form]');
    if (form && reminderDraft) {
      form.elements.enabled.checked = reminderDraft.enabled;
      form.elements.time.value = reminderDraft.time;
    }
    dialog.querySelectorAll('details').forEach((el, i) => {
      if (i < expanded.length) el.open = expanded[i];
    });
    const box = dialog.querySelector('[data-result-detail]');
    if (box && detail) {
      const title = document.createElement('h3');
      title.textContent = detail.title;
      const body = document.createElement('p');
      body.textContent = detail.text;
      body.style.whiteSpace = 'pre-line';
      box.replaceChildren(title, body);
      if (detail.destination) {
        const action = document.createElement('button');
        action.type = 'button';
        action.dataset.dailyVisit = '';
        action.textContent =
          (snapshot.acknowledged ? '' : '오늘 확인하고 ') + detail.destination.label;
        box.append(action);
      }
      box.hidden = false;
      box.tabIndex = -1;
      const row = dialog
        .querySelector('[data-open-notice=' + CSS.escape(selected) + ']')
        ?.closest('li');
      if (row) row.append(box);
    }
    const scroller = dialog.querySelector('.daily-review__scroll');
    if (scroller) scroller.scrollTop = scroll;
    if (restore) dialog.querySelector(restore)?.focus({ preventScroll: true });
  }

  function close() {
    dialog?.close();
    dialog?.remove();
    dialog = undefined;
    reminderDraft = selected = detail = undefined;
    status = confirmDelete = '';
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }

  function open() {
    if (dialog || !snapshot) return;
    opener = document.activeElement;
    dialog = document.createElement('dialog');
    dialog.className = 'daily-review-dialog';
    dialog.setAttribute('aria-labelledby', 'daily-review-title');
    layer.append(dialog);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (snapshot.acknowledged && !busy) close();
    });
    dialog.addEventListener('click', handleClick);
    dialog.addEventListener('input', event => {
      const form = event.target.closest('[data-reminder-form]');
      if (form)
        reminderDraft = { enabled: form.elements.enabled.checked, time: form.elements.time.value };
    });
    dialog.addEventListener('submit', event => {
      const form = event.target;
      if (!form.matches('[data-reminder-form]')) return;
      event.preventDefault();
      const setting = { enabled: form.elements.enabled.checked, time: form.elements.time.value };
      void change(async () => {
        snapshot = await api.configureReminder(setting);
        reminderDraft = undefined;
        status = setting.enabled
          ? '매일 ' + setting.time + '에 알림을 보내도록 저장했어요.'
          : '정기 학습 알림을 껐어요.';
      });
    });
    dialog.showModal();
    paint();
    const heading = dialog.querySelector('#daily-review-title');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  async function refresh(manual = false, withLessons = false) {
    if (!api?.getDailyReview) {
      if (manual) notify('데스크톱 앱에서 오늘 확인을 열 수 있어요.');
      return;
    }
    if (manual) requestedOpen = true;
    const token = ++revision;
    try {
      const next = await api.getDailyReview();
      if (token !== revision) return;
      snapshot = next;
      const shouldOpen = requestedOpen || (!next.acknowledged && canPrompt());
      if (withLessons || shouldOpen || dialog?.open) {
        try {
          const adaptive = await api.getAdaptive();
          if (token !== revision) return;
          lessons = adaptive.lessons;
        } catch {
          if (token !== revision) return;
          status = '수업 목록을 읽지 못했어요. 오늘 확인을 다시 열어 주세요.';
        }
      }
      if (!dialog && (requestedOpen || (!snapshot.acknowledged && canPrompt()))) open();
      else paint();
      requestedOpen = false;
    } catch {
      if (requestedOpen) {
        requestedOpen = false;
        notify('오늘 확인을 열지 못했어요. 다시 시도해 주세요.');
      }
    }
  }

  async function change(action) {
    if (busy) return;
    busy = true;
    status = '';
    paint();
    try {
      await action();
    } catch (error) {
      status = error.message || '변경을 저장하지 못했어요. 다시 시도해 주세요.';
    } finally {
      busy = false;
      paint();
    }
  }

  async function showNotice(id) {
    const notice = snapshot.notices.find(item => item.id === id);
    if (!notice) return;
    const target = notice.target || '';
    let next;
    if (notice.kind === 'lesson') {
      const lesson = lessons.find(item => 'lesson:' + item.id === target);
      if (lesson) {
        next = { title: lesson.title, text: lesson.goal };
        if (lesson.quality?.status === 'needs-review')
          next.text += '\n수업 품질 검토에서 보완 이유와 개선 요청을 확인하세요.';
        else next.destination = { label: '수업 시작', page: 'practice', id: lesson.id };
      } else next = { title: '맞춤 수업', text: '이 수업은 현재 수업 목록에 없어요.' };
    } else if (notice.kind === 'reminder') {
      next = {
        title: '학습 시간',
        text: '홈에서 오늘의 연습이나 작성 중인 과제를 이어갈 수 있어요.',
        destination: { label: '홈 열기', page: 'home' },
      };
    } else if (target === 'interview') {
      next = (await import('./interview.js')).interviewNotice(id);
    } else if (target === 'experience') {
      next = experienceNotice(id);
    } else {
      next = practiceExcerpt(id);
      if (!next && target === 'window')
        next = { title: '자유대화', text: '이 발췌는 연습한 창에서만 볼 수 있어요.' };
      if (target.startsWith('session:') && hasSession(target.slice(8))) {
        next = {
          title: '연습 기록',
          text: '전체 답변과 피드백은 연습 기록에서 확인할 수 있어요.',
          ...next,
          destination: { label: '연습 기록 열기', page: 'history', id: target.slice(8) },
        };
      }
    }
    snapshot = await api.readNotice(id);
    selected = id;
    detail = next || { title: '이전 알림', text: '이 결과는 현재 기기에 남아 있지 않아요.' };
    paint();
    const box = dialog?.querySelector('[data-result-detail]');
    if (box) {
      box.tabIndex = -1;
      box.focus();
    }
  }

  function handleClick(event) {
    const button = event.target.closest('button');
    if (!button || busy) return;
    if (button.hasAttribute('data-daily-close') && snapshot.acknowledged) return close();
    if (button.hasAttribute('data-daily-ack') || button.hasAttribute('data-daily-visit')) {
      const destination = button.hasAttribute('data-daily-visit') && detail?.destination;
      void change(async () => {
        if (!snapshot.acknowledged) snapshot = await api.acknowledgeDaily(snapshot.date);
        if (!snapshot.acknowledged) return;
        close();
        if (destination) {
          if (destination.page === 'practice') await refreshLessons();
          navigate(destination.page, destination.id);
        }
      });
      return;
    }
    if (button.hasAttribute('data-open-notice'))
      return void change(() => showNotice(button.dataset.openNotice));
    const { lessonAction: action, lessonId: id } = button.dataset;
    if (!action || !id) return;
    if (action === 'delete' || action === 'cancel-delete') {
      confirmDelete = action === 'delete' ? id : '';
      paint();
      if (confirmDelete) dialog.querySelector('[data-lesson-action="cancel-delete"]')?.focus();
      return;
    }
    if (
      !['keep', 'improve', 'confirm-delete'].includes(action) ||
      (action === 'confirm-delete' && confirmDelete !== id)
    )
      return;
    const lesson = lessons.find(item => item.id === id);
    if (!lesson || improving === id) return;
    if (action === 'improve') {
      if (!improving) void improve(id);
      return;
    }
    void change(async () => {
      await api.reviewLesson({ id, action: action === 'confirm-delete' ? 'delete' : action });
      selected = detail = undefined;
      confirmDelete = '';
      status =
        action === 'keep'
          ? '수업을 유지했어요. 맞춤 학습에서 연습할 수 있어요.'
          : '선택한 수업을 삭제했어요.';
      await Promise.all([refresh(false, true), refreshLessons()]);
    });
  }

  async function improve(id) {
    improving = id;
    status = '수업을 개선하고 있어요. 다른 연습을 하는 동안에도 계속 진행돼요.';
    paint();
    try {
      await api.reviewLesson({ id, action: 'improve' });
      status = '수업을 개선하고 품질을 다시 확인했어요.';
      if (detail && snapshot.notices.find(n => n.id === selected)?.target === 'lesson:' + id)
        selected = detail = undefined;
    } catch (error) {
      status = error.message || '수업을 개선하지 못했어요. 다시 시도해 주세요.';
      if (!dialog) notify(status);
    } finally {
      improving = '';
      await Promise.all([refresh(false, true), refreshLessons()]);
      paint();
    }
  }

  return {
    start() {
      api?.onDailyReviewChanged?.(() => refresh());
      api?.onOpenDailyReview?.(() => refresh(true));
      api?.onLearningChanged?.(() => {
        if (dialog?.open && !busy) void refresh(false, true);
      });
      window.addEventListener('focus', () => refresh());
      window.addEventListener('cadence:notice-write-failed', () =>
        notify('결과를 받았지만 알림을 저장하지 못했어요.'),
      );
      return refresh();
    },
    open: () => refresh(true),
    onNavigate() {
      badge();
      if (snapshot && !snapshot.acknowledged && canPrompt() && !dialog) void refresh();
    },
  };
}
