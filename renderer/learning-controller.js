import { learningView } from './learning.js';

const initialBudget = {
  enabled: false,
  monthlyBudgetUsd: 0,
  spentUsd: 0,
  reservedUsd: 0,
  status: 'disabled',
  statusText: '자동 제작이 꺼져 있어요.',
  lessons: [],
  weaknesses: [],
  queued: 0,
};
const initialMemory = { recentLimit: 8, topicLimit: 6, recent: [], topics: [] };

// Rendering a budget update should never discard a half-entered amount or a keyboard user's focus.
export function createLearningController(
  api,
  { notify, onLessonsChanged, earlierCorrections, saveLocal },
) {
  let adaptive = initialBudget,
    memory = initialMemory,
    hasKey = false;
  let view,
    budgetVersion = 0,
    memoryVersion = 0,
    keyVersion = 0,
    refreshQueued = false;
  const errors = new Map(),
    dirty = new Set(),
    busy = new Set(),
    messages = new Map();

  function paint() {
    if (!view?.isConnected) return;
    const values = new Map();
    for (const form of view.querySelectorAll('form')) {
      if (!dirty.has(form.id)) continue;
      for (const field of form.querySelectorAll('input[id]')) {
        values.set(field.id, field.type === 'checkbox' ? field.checked : field.value);
      }
    }
    const details = [...view.querySelectorAll('details')].map(el => el.open);
    const activeId = view.contains(document.activeElement) ? document.activeElement.id : '';
    view.innerHTML = learningView({
      adaptive,
      memory,
      hasKey,
      priorCount: earlierCorrections().length,
    });
    for (const [id, value] of values) {
      const field = view.querySelector('#' + id);
      if (field?.type === 'checkbox') field.checked = value;
      else if (field) field.value = value;
    }
    for (const [index, detail] of [...view.querySelectorAll('details')].entries()) {
      if (index < details.length) detail.open = details[index];
    }
    for (const form of view.querySelectorAll('form')) {
      const output = form.querySelector('[data-form-status]');
      if (output) output.textContent = messages.get(form.id) || '';
      const submit = form.querySelector('[type=submit]');
      if (submit)
        submit.disabled =
          busy.has(form.id) || !api || errors.has(form.id === 'memory-form' ? 'memory' : 'budget');
    }
    if (errors.size) {
      const note = document.createElement('p');
      note.role = 'alert';
      note.textContent = [...errors.values()].join(' ');
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = '다시 불러오기';
      retry.onclick = () => refresh();
      note.append(' ', retry);
      view.prepend(note);
    }
    if (activeId) document.getElementById(activeId)?.focus({ preventScroll: true });
  }

  async function loadBudget() {
    const revision = ++budgetVersion;
    try {
      const result = await api.getAdaptive();
      if (revision !== budgetVersion) return;
      errors.delete('budget');
      const before = adaptive.lessons[0]?.id;
      adaptive = result;
      if (before !== adaptive.lessons[0]?.id) onLessonsChanged();
    } catch (err) {
      if (revision === budgetVersion)
        errors.set('budget', '제작 정보를 읽을 수 없어요. ' + err.message);
    }
  }

  async function loadMemory() {
    const revision = ++memoryVersion;
    try {
      const result = await api.getFreeMemory();
      if (revision !== memoryVersion) return;
      memory = result;
      errors.delete('memory');
    } catch (err) {
      if (revision === memoryVersion)
        errors.set('memory', '자유대화 기억을 읽을 수 없어요. ' + err.message);
    }
  }

  async function loadKey() {
    const revision = ++keyVersion;
    try {
      const result = await api.getSettings();
      if (revision === keyVersion) {
        hasKey = result.hasKey;
        errors.delete('key');
      }
    } catch (err) {
      if (revision === keyVersion) errors.set('key', '키 상태를 확인할 수 없어요. ' + err.message);
    }
  }

  async function refresh() {
    if (!api) {
      errors.set('desktop', '맞춤 학습 설정은 Cadence 데스크톱 앱에서 열어 주세요.');
      paint();
      return;
    }
    await Promise.all([loadBudget(), loadKey(), ...(view ? [loadMemory()] : [])]);
    paint();
  }

  function scheduleRefresh() {
    if (refreshQueued) return;
    refreshQueued = true;
    setTimeout(async () => {
      refreshQueued = false;
      if (api) await loadBudget();
      paint();
    }, 80);
  }

  function onInput(event) {
    const form = event.target.closest('form[id]');
    if (form) {
      dirty.add(form.id);
      messages.delete(form.id);
    }
  }

  async function onSubmit(event) {
    const form = event.target;
    if (!['production-form', 'memory-form'].includes(form.id)) return;
    event.preventDefault();
    if (!api || busy.has(form.id) || !form.reportValidity()) return;
    const field = id => form.querySelector('#' + id);
    const production = form.id === 'production-form';
    const payload = production
      ? {
          enabled: field('production-enabled').checked,
          monthlyBudgetUsd: field('production-budget').valueAsNumber,
        }
      : {
          recentLimit: field('recent-limit').valueAsNumber,
          topicLimit: field('topic-limit').valueAsNumber,
        };
    const output = form.querySelector('[data-form-status]');
    const submit = form.querySelector('[type=submit]');
    busy.add(form.id);
    if (submit) submit.disabled = true;
    if (output) output.textContent = '저장 중…';
    try {
      if (production) {
        ++budgetVersion;
        adaptive = await api.configureAdaptive(payload);
      } else {
        ++memoryVersion;
        memory = await api.configureFreeMemory(payload);
      }
      dirty.delete(form.id);
      messages.set(form.id, production ? '제작 설정을 저장했어요.' : '기억 설정을 적용했어요.');
      notify(messages.get(form.id));
    } catch (err) {
      dirty.add(form.id);
      messages.set(form.id, err.message);
    } finally {
      busy.delete(form.id);
      paint();
    }
  }

  async function onClick(event) {
    const importButton = event.target.closest('[data-action="import-corrections"]');
    if (importButton && !importButton.disabled && adaptive.enabled && !busy.has('import')) {
      busy.add('import');
      importButton.disabled = true;
      try {
        for (const { turn, observation } of earlierCorrections()) {
          const result = await api.observeLearning(observation);
          if (result.status === 'error' || !result.enabled) throw new Error(result.statusText);
          turn.importedForStudy = true;
        }
        notify('선택한 과거 피드백을 제작 근거로 연결했어요.');
      } catch (err) {
        notify(err.message);
      } finally {
        saveLocal();
        busy.delete('import');
        await refresh();
      }
      return;
    }
    const button = event.target.closest('[data-action="run-production"]');
    if (!button || button.disabled || busy.has('run') || !api) return;
    busy.add('run');
    button.disabled = true;
    try {
      await api.runAdaptive();
    } catch (err) {
      notify(err.message);
    } finally {
      busy.delete('run');
      await refresh();
    }
  }

  return {
    get adaptive() {
      return adaptive;
    },
    start() {
      api?.onLearningChanged(scheduleRefresh);
      window.addEventListener('cadence:settings-changed', refresh);
      window.addEventListener('focus', () => {
        if (view) refresh();
      });
      return refresh();
    },
    mount(container) {
      view = document.createElement('div');
      container.replaceChildren(view);
      view.addEventListener('input', onInput);
      view.addEventListener('submit', onSubmit);
      view.addEventListener('click', onClick);
      paint();
      refresh();
    },
    unmount() {
      if (!view) return;
      view.removeEventListener('input', onInput);
      view.removeEventListener('submit', onSubmit);
      view.removeEventListener('click', onClick);
      view = null;
      dirty.clear();
      messages.clear();
      // Verbatim free-chat memory is only needed in the active memory view.
      memory = initialMemory;
      ++memoryVersion;
    },
    async observe(observation) {
      if (!api || !adaptive.enabled) return;
      try {
        await api.observeLearning(observation);
      } catch (err) {
        notify('학습 근거를 저장하지 못했어요. ' + err.message);
      }
    },
  };
}
