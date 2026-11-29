const fs = require('node:fs');
const path = require('node:path');
const { createHash, randomUUID } = require('node:crypto');
const {
  observation,
  makeRequest,
  makeRevisionRequest,
  reportedCost,
  decode,
  decodeRevision,
} = require('./adaptive-model.cjs');
const { reviewQuality } = require('./lesson-quality.cjs');

const DOLLAR = 1_000_000_000;
const MAX_QUEUE = 48;
const hash = id => createHash('sha256').update(id).digest('hex');
const messages = {
  disabled: '자동 수업 제작이 꺼져 있어요.',
  waiting: '새 학습 답변을 기다리고 있어요.',
  queued: '새 답변을 바탕으로 다음 수업을 준비할 예정이에요.',
  generating: '최근 답변을 살펴보고 맞춤 수업을 만들고 있어요.',
  budget:
    '남은 월 예산으로 제작을 시작하기 어려워요. 예산을 조정하거나 다음 달에 이어갈 수 있어요.',
  key: '새 수업을 만들려면 설정에서 OpenAI API 키를 연결해 주세요.',
  ready: '최근 답변 검토를 마쳤어요. 다음 답변이 쌓이면 다시 살펴봐요.',
};
const initial = () => ({
  version: 1,
  enabled: false,
  monthlyBudgetUsd: 0,
  months: {},
  active: null,
  queue: [],
  seen: [],
  lessons: [],
  weaknesses: [],
  hold: '',
  reviewed: false,
});

function validState(value) {
  const money = n => Number.isSafeInteger(n) && n >= 0;
  return (
    value?.version === 1 &&
    typeof value.enabled === 'boolean' &&
    Number.isFinite(value.monthlyBudgetUsd) &&
    money(Math.round(value.monthlyBudgetUsd * DOLLAR)) &&
    value.months &&
    typeof value.months === 'object' &&
    !Array.isArray(value.months) &&
    Object.entries(value.months).every(([month, n]) => /^\d{4}-\d{2}$/.test(month) && money(n)) &&
    ['queue', 'seen', 'lessons', 'weaknesses'].every(key => Array.isArray(value[key])) &&
    value.queue.length <= MAX_QUEUE &&
    value.queue.every(record => observation(record)) &&
    value.seen.every(id => typeof id === 'string' && /^[a-f\d]{64}$/.test(id)) &&
    value.lessons.every(
      item =>
        typeof item?.id === 'string' &&
        Array.isArray(item.phrases) &&
        Array.isArray(item.followups),
    ) &&
    value.weaknesses.every(
      item => typeof item?.id === 'string' && typeof item.label === 'string',
    ) &&
    typeof value.hold === 'string' &&
    (value.active === null ||
      (typeof value.active?.id === 'string' &&
        /^\d{4}-\d{2}$/.test(value.active.month) &&
        money(value.active.reservation)))
  );
}

function writeAtomic(file, data) {
  const directory = path.dirname(file);
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    const fd = fs.openSync(temp, 'wx', 0o600);
    try {
      fs.writeFileSync(fd, JSON.stringify(data));
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    fs.renameSync(temp, file);
    if (process.platform !== 'win32') {
      const dirFd = fs.openSync(directory, 'r');
      try {
        fs.fsyncSync(dirFd);
      } finally {
        fs.closeSync(dirFd);
      }
    }
  } finally {
    fs.rmSync(temp, { force: true });
  }
}

function createAdaptive({
  directory,
  getKey,
  hasKey = () => true,
  fetchImpl = fetch,
  now = () => new Date(),
  onChange,
  onLessonCreated,
}) {
  const file = path.join(directory, 'adaptive-learning.json');
  let state = initial(),
    storageError = '',
    missingKey = false,
    started = false;
  let running, debounce, clock, revisingId;
  let consentVersion = 0;
  const timestamp = () => new Date(now()).toISOString();
  const month = () => timestamp().slice(0, 7);
  try {
    if (fs.existsSync(file)) {
      const loaded = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!validState(loaded)) throw new Error('invalid ledger');
      for (const lesson of loaded.lessons) {
        const kept = lesson.quality?.status === 'kept';
        lesson.quality = reviewQuality(lesson);
        if (kept && lesson.quality.issues.length) lesson.quality.status = 'kept';
        lesson.revision ??= 1;
      }
      state = loaded;
    }
  } catch {
    storageError =
      '제작 기록과 예산 장부를 읽을 수 없어 자동 제작을 멈췄어요. 기존 기록을 확인해 주세요.';
  }

  function remaining(period) {
    return (
      Math.round(state.monthlyBudgetUsd * DOLLAR) -
      (state.months[period] || 0) -
      (state.active?.month === period ? state.active.reservation : 0)
    );
  }
  function status() {
    if (storageError) return 'error';
    if (state.active) return 'generating';
    if (!state.enabled) return 'disabled';
    if (state.hold) return 'error';
    if (!hasKey() || missingKey) return 'key';
    if (
      !state.monthlyBudgetUsd ||
      (state.queue.length &&
        makeRequest(state.queue.slice(0, 1), state).reservation > remaining(month()))
    )
      return 'budget';
    if (state.queue.length) return 'queued';
    return state.reviewed ? 'ready' : 'waiting';
  }
  function snapshot() {
    const current = month(),
      currentStatus = status();
    return {
      enabled: state.enabled,
      monthlyBudgetUsd: state.monthlyBudgetUsd,
      month: current,
      spentUsd: (state.months[current] || 0) / DOLLAR,
      reservedUsd: (state.active?.month === current ? state.active.reservation : 0) / DOLLAR,
      queued: state.queue.length,
      status: currentStatus,
      statusText:
        storageError || (currentStatus === 'error' ? state.hold : messages[currentStatus]),
      lessons: structuredClone(state.lessons),
      weaknesses: structuredClone(state.weaknesses),
    };
  }
  function notify() {
    if (onChange) {
      try {
        onChange(snapshot());
      } catch {
        /* A closing window cannot invalidate a durable job. */
      }
    }
  }
  function commit(change) {
    if (storageError) throw new Error(storageError);
    const next = structuredClone(state);
    change(next);
    try {
      writeAtomic(file, next);
    } catch {
      storageError =
        '제작 기록을 저장하지 못해 자동 제작을 멈췄어요. 디스크 공간과 접근 권한을 확인해 주세요.';
      notify();
      throw new Error(storageError);
    }
    state = next;
    notify();
  }
  // The request might have reached the provider before a previous process exited.
  // Settle the saved reservation in its original month, remove its evidence, and never replay it automatically.
  if (!storageError && state.active) {
    try {
      commit(next => {
        const job = next.active;
        next.months[job.month] = (next.months[job.month] || 0) + job.reservation;
        next.active = null;
        next.hold =
          '이전 제작의 사용량을 확인하지 못해 예약액을 예산에 반영했어요. 확인 후 다음 자료로 제작을 이어가세요.';
      });
    } catch {
      /* Storage failure is exposed by snapshot(). */
    }
  }

  function schedule() {
    clearTimeout(debounce);
    if (
      !started ||
      running ||
      revisingId ||
      !state.queue.length ||
      state.active ||
      storageError ||
      !state.enabled ||
      state.hold
    )
      return;
    debounce = setTimeout(() => processQueue(false), 2000);
    debounce.unref?.();
  }
  function configure({ enabled, monthlyBudgetUsd } = {}) {
    const budget = monthlyBudgetUsd;
    if (
      typeof enabled !== 'boolean' ||
      !Number.isFinite(budget) ||
      budget < 0 ||
      !Number.isSafeInteger(Math.round(budget * DOLLAR)) ||
      Math.abs(budget * 100 - Math.round(budget * 100)) > 0.000001
    ) {
      throw new Error('월 예산은 0 이상의 달러 금액을 소수점 둘째 자리까지 입력해 주세요.');
    }
    commit(next => {
      next.enabled = enabled;
      next.monthlyBudgetUsd = budget;
      if (!enabled) {
        next.queue = [];
        // A request already dispatched still needs settlement, but a withdrawn batch must never be retried.
        if (next.active) next.active.withdrawn = true;
      }
    });
    if (!enabled) consentVersion++;
    missingKey = false;
    schedule();
    return snapshot();
  }
  function observe(input) {
    if (!state.enabled || storageError) return snapshot();
    const entry = observation(input);
    if (!entry || state.seen.includes(hash(entry.id))) return snapshot();
    commit(next => {
      // Keep fresh evidence bounded while retaining the ID hashes for replay protection.
      if (next.queue.length >= MAX_QUEUE) next.queue.shift();
      next.queue.push(entry);
      next.seen.push(hash(entry.id));
    });
    schedule();
    return snapshot();
  }
  function settle(job, amount, mutate) {
    commit(next => {
      if (next.active?.id !== job.id) throw new Error('진행 중인 제작 기록이 변경됐어요.');
      next.months[job.month] = (next.months[job.month] || 0) + amount;
      const withdrawn = next.active.withdrawn;
      next.active = null;
      mutate(next, withdrawn);
      if (amount > job.reservation)
        next.hold =
          '확인된 사용량이 예상 예약액을 초과해 자동 제작을 멈췄어요. 사용 내역을 확인해 주세요.';
    });
  }
  function applyResult(next, result) {
    for (const change of result.changes) {
      const old = next.weaknesses.find(item => item.id === change.id);
      if (!old && change.status !== 'active') continue;
      next.weaknesses = [change, ...next.weaknesses.filter(item => item.id !== change.id)];
    }
    next.reviewed = true;
    const lesson = result.lesson;
    if (
      lesson &&
      !next.lessons.some(
        old =>
          (old.title === lesson.title && old.opening === lesson.opening) ||
          (lesson.brief && old.brief?.paragraph === lesson.brief.paragraph),
      )
    ) {
      lesson.quality = reviewQuality(lesson);
      lesson.revision = 1;
      next.lessons.unshift(lesson);
      return lesson;
    }
  }
  function announceLesson(lesson) {
    if (!lesson) return;
    try {
      onLessonCreated?.(structuredClone(lesson));
    } catch {
      /* Notification delivery cannot undo the committed lesson or repeat its charge. */
    }
  }
  async function sendRequest(key, body, reservation) {
    let data, httpStatus;
    try {
      const response = await fetchImpl('https://api.openai.com/v1/responses', {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(90_000),
        headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
        body,
      });
      httpStatus = response.status;
      if (response.ok) data = await response.json();
    } catch {
      /* Uncertain dispatch is settled conservatively below. */
    }
    if ([400, 401, 403, 404, 413, 422, 429].includes(httpStatus))
      return {
        cost: 0,
        rejected: true,
        error:
          'OpenAI가 제작 요청을 거절했어요. 모델 접근 권한·API 키·사용 한도를 확인하고 다시 시도해 주세요.',
      };
    if (!data)
      return {
        cost: reservation,
        error: '제작 결과를 확인하지 못해 예약액을 반영했어요. 같은 자료는 자동 재전송하지 않아요.',
      };
    return { cost: reportedCost(data.usage) ?? reservation, data };
  }
  async function processOne(manual) {
    if (storageError || !state.enabled || state.active || (!manual && state.hold)) return;
    if (manual && state.hold)
      commit(next => {
        next.hold = '';
      });
    if (!state.queue.length || !state.monthlyBudgetUsd || !hasKey()) return;
    let key;
    try {
      key = await getKey();
    } catch {
      commit(next => {
        next.hold = '시스템 키 저장소를 열 수 없어요. API 키 설정을 확인하고 다시 시도해 주세요.';
      });
      return;
    }
    missingKey = !key;
    // Opt-out, budget changes and new observations may have happened while unlocking the keychain.
    if (!key || !state.enabled || !state.queue.length || (!manual && !started)) return;
    const period = month(),
      available = remaining(period);
    const observations = state.queue.slice(0, 4);
    let request = makeRequest(observations, state);
    while (observations.length > 1 && request.reservation > available) {
      observations.pop();
      request = makeRequest(observations, state);
    }
    const { body, reservation } = request;
    if (reservation > available) return;
    // Only the reservation belongs in the active journal. Dispatched source text can be dropped on a crash.
    const job = { id: randomUUID(), month: period, reservation };
    commit(next => {
      next.active = job;
      next.queue.splice(0, observations.length);
    });
    if (state.active.withdrawn || !state.enabled || (!manual && !started)) {
      settle(job, 0, (next, withdrawn) => {
        if (next.enabled && !withdrawn) next.queue.unshift(...observations);
      });
      return;
    }
    const { data, cost, rejected, error } = await sendRequest(key, body, reservation);
    if (error) {
      settle(job, cost, (next, withdrawn) => {
        if (rejected && next.enabled && !withdrawn)
          next.queue = [...observations, ...next.queue].slice(0, MAX_QUEUE);
        next.hold = error;
      });
      return;
    }
    let result;
    try {
      result = decode(data, observations, timestamp(), request.meetingEvidenceIds);
    } catch {
      /* Settle usage even for unusable model output. */
    }
    let created;
    settle(job, cost, (next, withdrawn) => {
      if (withdrawn) return;
      if (result) created = applyResult(next, result);
      else
        next.hold =
          '제작 결과의 근거나 형식을 확인할 수 없어요. 새 답변으로 다음 수업을 만들 수 있어요.';
    });
    announceLesson(created);
  }
  async function improveLesson(lesson) {
    if (running || revisingId || state.active)
      throw new Error('다른 수업을 제작하고 있어요. 완료 후 다시 요청해 주세요.');
    if (!state.enabled) throw new Error('맞춤 학습의 수업 제작을 켜고 월 예산을 설정해 주세요.');
    if (state.hold)
      throw new Error('맞춤 학습에서 제작 상태를 확인하고 제작을 재개해 주세요. ' + state.hold);
    const consent = consentVersion;
    revisingId = lesson.id;
    try {
      if (!hasKey()) throw new Error(messages.key);
      let key;
      try {
        key = await getKey();
      } catch {
        throw new Error('시스템 키 저장소를 열 수 없어요. API 키 설정을 확인해 주세요.');
      }
      if (!key) throw new Error(messages.key);
      if (!state.enabled || consent !== consentVersion)
        throw new Error('수업 제작 설정이 변경되어 개선 요청을 취소했어요.');
      const { body, reservation } = makeRevisionRequest(lesson);
      const period = month();
      if (reservation > remaining(period)) throw new Error(messages.budget);
      const job = { id: randomUUID(), month: period, reservation };
      commit(next => {
        next.active = job;
      });
      if (state.active.withdrawn) {
        settle(job, 0, () => {});
        throw new Error('수업 제작 설정이 변경되어 개선 요청을 취소했어요.');
      }
      const response = await sendRequest(key, body, reservation);
      let error = response.error,
        revision;
      if (response.data) {
        try {
          const content = decodeRevision(response.data, lesson);
          const quality = reviewQuality(content);
          if (quality.status === 'passed')
            revision = { ...lesson, ...content, quality, revision: lesson.revision + 1 };
          else
            error =
              '개선본에도 보완할 점이 있어 기존 수업을 보관했어요. ' +
              quality.issues.map(issue => issue.reason + ' ' + issue.improvement).join(' ');
        } catch {
          error = '개선본의 수업 형식을 확인할 수 없어 기존 수업을 보관했어요.';
        }
      }
      settle(job, response.cost, (next, withdrawn) => {
        if (withdrawn) error = '수업 제작을 꺼서 개선본을 적용하지 않았어요.';
        if (!error) {
          const index = next.lessons.findIndex(item => item.id === lesson.id);
          next.lessons[index] = revision;
        }
      });
      if (error) throw new Error(error);
      announceLesson(revision);
      return snapshot();
    } finally {
      revisingId = null;
      if (status() === 'queued') schedule();
    }
  }
  async function reviewLesson({ id, action } = {}) {
    if (storageError) throw new Error(storageError);
    const lesson = state.lessons.find(item => item.id === id);
    if (lesson?.quality.status !== 'needs-review')
      throw new Error('이미 처리했거나 검토할 수업을 찾을 수 없어요.');
    if (revisingId === id) throw new Error('이 수업의 개선 요청을 처리하고 있어요.');
    if (action === 'improve') return improveLesson(lesson);
    if (action !== 'keep' && action !== 'delete')
      throw new Error('수업 검토 동작을 확인해 주세요.');
    commit(next => {
      if (action === 'keep') next.lessons.find(item => item.id === id).quality.status = 'kept';
      else next.lessons = next.lessons.filter(item => item.id !== id);
    });
    return snapshot();
  }
  function processQueue(manual) {
    if (revisingId) return Promise.resolve(snapshot());
    if (running) return running;
    clearTimeout(debounce);
    const task = Promise.resolve()
      .then(() => processOne(manual))
      .catch(error => {
        if (!storageError) {
          try {
            commit(next => {
              next.hold = '제작 기록을 처리하지 못했어요. 설정을 확인하고 다시 시도해 주세요.';
            });
          } catch {
            /* Read-only state. */
          }
        }
      })
      .then(() => {
        running = null;
        // Insufficient funds or a missing key are rechecked on the next clock tick or configuration change.
        if (status() === 'queued') schedule();
        notify();
        return snapshot();
      });
    running = task;
    return task;
  }
  function start() {
    if (!started) {
      started = true;
      clock = setInterval(() => {
        missingKey = false;
        schedule();
        notify();
      }, 60_000);
      clock.unref?.();
      schedule();
    }
    return snapshot();
  }
  function stop() {
    started = false;
    clearInterval(clock);
    clearTimeout(debounce);
    return snapshot();
  }
  return { snapshot, configure, observe, reviewLesson, run: () => processQueue(true), start, stop };
}

module.exports = { createAdaptive };
