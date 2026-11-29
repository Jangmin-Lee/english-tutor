const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const token = value => typeof value === 'string' && /^[A-Za-z0-9:_-]{1,180}$/.test(value);
const kinds = ['transcript', 'feedback', 'lesson', 'reminder'];
const pad = number => String(number).padStart(2, '0');
const localDay = date =>
  [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
const localTime = date => pad(date.getHours()) + ':' + pad(date.getMinutes());
const validReminder = input =>
  typeof input?.enabled === 'boolean' &&
  typeof input.time === 'string' &&
  timePattern.test(input.time);

function validNotice(entry) {
  return (
    token(entry?.id) &&
    kinds.includes(entry.kind) &&
    (!entry.target || token(entry.target)) &&
    typeof entry.read === 'boolean' &&
    typeof entry.createdAt === 'string' &&
    Number.isFinite(Date.parse(entry.createdAt))
  );
}

function createDailyReview({
  directory,
  now = () => new Date(),
  onChange,
  showNotice,
  systemSchedule,
}) {
  const file = path.join(directory, 'daily-review.json');
  let state = {
    version: 1,
    reminder: { enabled: false, time: '20:00' },
    acknowledgedDates: [],
    lastReminder: '',
    notices: [],
  };
  let unreadable = false,
    deliveryIssue = '';
  try {
    if (fs.existsSync(file)) {
      const data = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (
        data?.version !== 1 ||
        !validReminder(data.reminder) ||
        !Array.isArray(data.acknowledgedDates) ||
        !data.acknowledgedDates.every(day => dayPattern.test(day)) ||
        (data.lastReminder !== '' && !dayPattern.test(data.lastReminder)) ||
        !Array.isArray(data.notices) ||
        !data.notices.every(validNotice)
      )
        throw new Error();
      state = data;
    }
  } catch {
    unreadable = true;
  }

  function checkStorage() {
    if (unreadable)
      throw new Error(
        '알림 기록을 읽을 수 없어요. Cadence 데이터 폴더의 daily-review.json을 확인해 주세요.',
      );
  }
  function snapshot() {
    checkStorage();
    const date = localDay(now());
    return {
      date,
      acknowledged: state.acknowledgedDates.includes(date),
      reminder: {
        ...state.reminder,
        delivery: systemSchedule ? 'system' : 'app',
        ...(deliveryIssue ? { issue: deliveryIssue } : {}),
      },
      notices: structuredClone(state.notices),
    };
  }
  function commit(change) {
    checkStorage();
    const next = structuredClone(state);
    change(next);
    const temporary = file + '.' + randomUUID() + '.tmp';
    try {
      fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
      fs.writeFileSync(temporary, JSON.stringify(next), { mode: 0o600, flag: 'wx', flush: true });
      fs.renameSync(temporary, file);
    } catch {
      throw new Error(
        '알림 기록을 저장하지 못했어요. 기기의 저장 공간과 폴더 권한을 확인해 주세요.',
      );
    } finally {
      fs.rmSync(temporary, { force: true });
    }
    state = next;
    onChange?.();
  }
  function append(next, item) {
    next.notices.unshift(item);
    if (next.notices.length > 250) {
      const readIndex = next.notices.findLastIndex(notice => notice.read);
      next.notices.splice(readIndex >= 0 ? readIndex : next.notices.length - 1, 1);
    }
  }
  function reportIssue(error) {
    const message =
      error?.message || '시스템 알림을 전달하지 못했어요. 기기의 알림 설정을 확인해 주세요.';
    if (message !== deliveryIssue) {
      deliveryIssue = message;
      onChange?.();
    }
  }
  function deliver(notice) {
    try {
      Promise.resolve(showNotice?.(notice)).catch(reportIssue);
    } catch (error) {
      reportIssue(error);
    }
  }
  function publish({ id, kind, target } = {}) {
    checkStorage();
    if (
      !token(id) ||
      !['transcript', 'feedback', 'lesson'].includes(kind) ||
      (target !== undefined && !token(target))
    )
      throw new Error('알림의 종류와 연결할 항목을 확인해 주세요.');
    if (state.notices.some(notice => notice.id === id)) return snapshot();
    const notice = {
      id,
      kind,
      createdAt: now().toISOString(),
      read: false,
      ...(target ? { target } : {}),
    };
    commit(next => append(next, notice));
    deliver(notice);
    return snapshot();
  }
  function readNotice(id) {
    checkStorage();
    if (!token(id)) throw new Error('확인할 알림을 선택해 주세요.');
    if (state.notices.some(notice => notice.id === id && !notice.read))
      commit(next => {
        next.notices.find(notice => notice.id === id).read = true;
      });
    return snapshot();
  }
  function acknowledge(date) {
    checkStorage();
    if (date !== localDay(now()))
      throw new Error('날짜가 바뀌었어요. 오늘의 항목을 확인해 주세요.');
    if (!state.acknowledgedDates.includes(date))
      commit(next => {
        next.acknowledgedDates = [date, ...next.acknowledgedDates].slice(0, 32);
      });
    return snapshot();
  }

  let clock,
    previousDay = '',
    configuring = false,
    writes = Promise.resolve();
  function tick() {
    if (unreadable) return;
    const current = now(),
      date = localDay(current);
    if (
      !configuring &&
      state.reminder.enabled &&
      state.lastReminder !== date &&
      localTime(current) >= state.reminder.time
    ) {
      const notice = {
        id: 'reminder:' + date,
        kind: 'reminder',
        createdAt: current.toISOString(),
        read: false,
      };
      commit(next => {
        next.lastReminder = date;
        if (!next.notices.some(entry => entry.id === notice.id)) append(next, notice);
      });
      if (!systemSchedule) deliver(notice);
    } else if (previousDay && previousDay !== date) {
      onChange?.();
    }
    previousDay = date;
  }
  function safeTick() {
    try {
      tick();
    } catch {
      /* A disk failure retries on the next tick. */
    }
  }

  function configure(input) {
    if (!validReminder(input))
      return Promise.reject(new Error('매일 알림을 받을 시간을 시와 분으로 입력해 주세요.'));
    const setting = { enabled: input.enabled, time: input.time };
    const task = writes.then(async () => {
      checkStorage();
      configuring = true;
      const previous = state.reminder;
      try {
        await systemSchedule?.(setting);
        deliveryIssue = '';
        try {
          commit(next => {
            next.reminder = setting;
            // An alarm newly set for an elapsed time starts tomorrow.
            if (setting.enabled && (!previous.enabled || previous.time !== setting.time)) {
              const date = localDay(now());
              if (localTime(now()) > setting.time) next.lastReminder = date;
              else if (
                next.lastReminder === date &&
                !next.notices.some(n => n.id === 'reminder:' + date)
              )
                next.lastReminder = '';
            }
          });
        } catch (error) {
          await systemSchedule?.(previous);
          throw error;
        }
      } catch (error) {
        reportIssue(error);
        throw error;
      } finally {
        configuring = false;
      }
      tick();
      return snapshot();
    });
    writes = task.catch(() => {});
    return task;
  }
  function start() {
    if (clock || unreadable) return;
    // Reconcile a native schedule with the saved preference after an interrupted write.
    if (systemSchedule)
      writes = writes.then(() => systemSchedule(state.reminder, true)).catch(reportIssue);
    safeTick();
    clock = setInterval(safeTick, 15_000);
    clock.unref?.();
  }
  return {
    snapshot,
    configure,
    readNotice,
    acknowledge,
    publish,
    tick: safeTick,
    start,
    stop() {
      clearInterval(clock);
      clock = null;
    },
  };
}

module.exports = { createDailyReview };
