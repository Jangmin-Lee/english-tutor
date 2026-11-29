// Cadence · 업무 표현 사전 — phrase finder view (CAD-009-D).
// The parent owns the catalog, search, notebook and voice. This module renders
// one bounded page of results and reports intent through the given callbacks.
import { icon } from './icons.js';

const PAGE_SIZE = 20;

export function showPhraseLibrary(
  container,
  { catalog, getSaved, onToggle, onSpeak, browseState },
) {
  const state = browseState || { query: '', category: '', topic: '', page: 0 };
  const categories = asList(catalog.categories);
  const topics = asList(catalog.topics);
  const rowItems = new WeakMap(); // row element -> catalog item
  let results = [];
  let hits = null; // RegExp for the query terms, used to mark matches
  let topicScope; // category the 상황 select was last filled for

  // Skeleton — built once, so the controls keep focus while results change.
  const root = el('div', 'lib-view');

  const toolbar = el('div', 'lib-toolbar');
  toolbar.setAttribute('role', 'search');
  toolbar.setAttribute('aria-label', '표현 찾기');

  const search = el('div', 'lib-search');
  search.innerHTML = icon('search', 18);
  const queryInput = el('input', 'lib-query');
  queryInput.type = 'search';
  queryInput.placeholder = '영어 표현이나 우리말 뜻으로 검색';
  queryInput.autocomplete = 'off';
  queryInput.spellcheck = false;
  queryInput.setAttribute('aria-label', '표현 검색');
  queryInput.setAttribute('data-lib-query', '');
  const clearButton = iconButton('lib-clear', 'x', 16, '검색어 지우기');
  search.append(queryInput, clearButton);

  const category = selectField('분야', 'data-lib-category');
  const topic = selectField('상황', 'data-lib-topic');
  const filters = el('div', 'lib-filters');
  filters.append(category.field, topic.field);
  toolbar.append(search, filters);

  const status = el('p', 'lib-status');
  status.setAttribute('role', 'status');
  status.tabIndex = -1;

  const sheet = el('div', 'lib-sheet');

  const pager = el('nav', 'lib-pager');
  pager.setAttribute('aria-label', '페이지 이동');
  const pageLabel = el('span', 'lib-page');
  const prevButton = pagerButton('이전', 'data-lib-prev', 'chevron-left', 'afterbegin');
  const nextButton = pagerButton('다음', 'data-lib-next', 'chevron-right', 'beforeend');
  const pagerButtons = el('div', 'lib-pager-buttons');
  pagerButtons.append(prevButton, nextButton);
  pager.append(pageLabel, pagerButtons);

  root.append(toolbar, status, sheet, pager);

  // Wiring. Filters reset to the first page; paging keeps the filters.
  const onQuery = () => {
    if (queryInput.value === state.query) return;
    state.query = queryInput.value;
    state.page = 0;
    refresh();
  };
  queryInput.addEventListener('input', onQuery);
  queryInput.addEventListener('search', onQuery); // Chromium fires this when Esc clears the field

  for (const [select, key] of [
    [category.select, 'category'],
    [topic.select, 'topic'],
  ]) {
    const onPick = () => {
      if (select.value === state[key]) return;
      state[key] = select.value;
      state.page = 0;
      refresh();
    };
    select.addEventListener('change', onPick);
    select.addEventListener('input', onPick);
  }

  clearButton.addEventListener('click', () => restart({ query: '' }));
  prevButton.addEventListener('click', () => turn(-1));
  nextButton.addEventListener('click', () => turn(1));

  sheet.addEventListener('click', event => {
    const button = event.target.closest('[data-lib-speak], [data-lib-save]');
    const item = button && rowItems.get(button.closest('[data-lib-row]'));
    if (!item) return;
    if (button.hasAttribute('data-lib-speak')) {
      onSpeak(item.text);
    } else {
      onToggle(item); // parent updates getSaved() synchronously
      paintSaved(); // in place: the button keeps focus
    }
  });

  category.select.replaceChildren(
    option('', '모든 분야'),
    ...categories.map(name => option(name, name)),
  );
  refresh();
  container.replaceChildren(root);

  // Unique situation titles, in catalog order; '' means every category.
  function titlesIn(categoryName) {
    const titles = [];
    for (const entry of topics) {
      const inScope = !categoryName || entry.category === categoryName;
      if (inScope && !titles.includes(entry.title)) titles.push(entry.title);
    }
    return titles;
  }

  function topicOptions() {
    const options = [option('', '모든 상황')];
    if (state.category) {
      return options.concat(titlesIn(state.category).map(title => option(title, title)));
    }
    // No category chosen: every situation is reachable, grouped by category.
    const groups = new Map();
    const seen = new Set();
    for (const entry of topics) {
      if (seen.has(entry.title)) continue;
      seen.add(entry.title);
      if (!groups.has(entry.category)) groups.set(entry.category, []);
      groups.get(entry.category).push(option(entry.title, entry.title));
    }
    for (const [name, items] of groups) {
      const group = el('optgroup');
      group.label = name || '기타';
      group.append(...items);
      options.push(group);
    }
    return options;
  }

  // Search with the current filters, then render. Never touches state.page
  // beyond clamping, so a restored browseState reopens on the same page.
  function refresh() {
    if (typeof state.query !== 'string') state.query = '';
    if (!categories.includes(state.category)) state.category = '';
    if (!titlesIn(state.category).includes(state.topic)) state.topic = '';

    if (queryInput.value !== state.query) queryInput.value = state.query;
    clearButton.hidden = state.query === '';
    category.select.value = state.category;
    if (topicScope !== state.category) {
      topicScope = state.category;
      topic.select.replaceChildren(...topicOptions());
    }
    topic.select.value = state.topic;
    category.field.classList.toggle('lib-field--active', state.category !== '');
    topic.field.classList.toggle('lib-field--active', state.topic !== '');

    const query = state.query.trim();
    results = asList(catalog.search({ query, category: state.category, topic: state.topic }));
    hits = termPattern(query);
    renderPage();
  }

  function renderPage() {
    const total = results.length;
    const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
    state.page = Math.min(Math.max(Math.trunc(Number(state.page)) || 0, 0), pageCount - 1);
    const start = state.page * PAGE_SIZE;
    const items = results.slice(start, start + PAGE_SIZE);

    if (total) {
      sheet.replaceChildren(...buildGroups(items));
      paintSaved();
    } else {
      sheet.replaceChildren(buildEmpty());
    }

    const query = state.query.trim();
    const count = query ? `‘${query}’ 검색 결과 ${total}개` : `표현 ${total}개`;
    status.textContent =
      total > items.length ? `${count} 중 ${start + 1}–${start + items.length}번째` : count;

    pager.hidden = pageCount < 2;
    pageLabel.textContent = `${state.page + 1} / ${pageCount}쪽`;
    prevButton.disabled = state.page === 0;
    nextButton.disabled = state.page >= pageCount - 1;
  }

  // Consecutive results that share a situation sit under one header, so the
  // context is stated once per run instead of once per row.
  function buildGroups(items) {
    const groups = [];
    let key;
    let rows;
    for (const item of items) {
      const itemKey = [item.category, item.title, item.context].join('\n');
      if (itemKey !== key) {
        key = itemKey;
        const group = el('section', 'lib-group');
        if (item.title || item.context) group.append(buildSituation(item));
        rows = el('ul', 'lib-rows');
        group.append(rows);
        groups.push(group);
      }
      rows.append(buildRow(item));
    }
    return groups;
  }

  function buildSituation(item) {
    const situation = el(
      'header',
      state.topic ? 'lib-situation lib-situation--selected' : 'lib-situation',
    );
    const title = el('h3', 'lib-situation-title');
    if (!state.category && item.category) {
      title.append(el('span', 'lib-situation-category', item.category));
      title.insertAdjacentHTML('beforeend', icon('chevron-right', 12));
    }
    title.append(el('span', '', item.title));
    situation.append(title);
    if (item.context) situation.append(el('p', 'lib-situation-context', item.context));
    return situation;
  }

  function buildRow(item) {
    const row = el('li', 'lib-row');
    row.setAttribute('data-lib-row', '');
    rowItems.set(row, item);

    const pair = el('div', 'lib-pair');
    const english = el('p', 'lib-en');
    english.lang = 'en';
    english.append(...withHits(item.text, hits));
    pair.append(english);
    if (item.meaning) {
      const korean = el('p', 'lib-ko');
      korean.append(...withHits(item.meaning, hits));
      pair.append(korean);
    }

    const speak = iconButton('lib-icon-btn', 'volume-2', 18, `발음 듣기: ${item.text}`);
    speak.setAttribute('data-lib-speak', '');
    speak.title = '발음 듣기';
    const save = iconButton('lib-icon-btn lib-save', 'bookmark', 18, `저장: ${item.text}`);
    save.setAttribute('data-lib-save', '');
    const actions = el('div', 'lib-actions');
    actions.append(speak, save);

    row.append(pair, actions);
    return row;
  }

  // The notebook is the parent's; re-read it rather than tracking a copy.
  function paintSaved() {
    const saved = new Set(asList(getSaved()).map(entry => entry && entry.text));
    for (const row of sheet.querySelectorAll('[data-lib-row]')) {
      const button = row.querySelector('[data-lib-save]');
      const isSaved = saved.has(rowItems.get(row).text);
      button.setAttribute('aria-pressed', String(isSaved));
      button.title = isSaved ? '저장 취소' : '저장';
    }
  }

  function buildEmpty() {
    const query = state.query.trim();
    const narrowed = state.category !== '' || state.topic !== '';
    const box = el('div', 'lib-empty');
    if (!query && !narrowed) {
      box.append(el('p', 'lib-empty-title', '아직 볼 수 있는 표현이 없습니다'));
      return box;
    }

    // A stale 분야/상황 filter is the usual dead end: offer the way out
    // that keeps what was typed.
    const elsewhere =
      query && narrowed ? asList(catalog.search({ query, category: '', topic: '' })).length : 0;
    let hint = '다른 분야나 상황을 골라 보세요.';
    if (elsewhere) hint = '고른 분야와 상황 안에는 없습니다. 범위를 넓히면 찾을 수 있습니다.';
    else if (query) {
      hint = '철자를 확인하거나 더 짧은 단어로 검색해 보세요. 우리말 뜻으로도 찾을 수 있습니다.';
    }
    box.append(
      el('p', 'lib-empty-title', '조건에 맞는 표현이 없습니다'),
      el('p', 'lib-empty-hint', hint),
    );

    const actions = el('div', 'lib-empty-actions');
    if (elsewhere) {
      const widen = el('button', 'lib-btn lib-btn--primary', `전체 표현에서 찾기 (${elsewhere}개)`);
      widen.type = 'button';
      widen.addEventListener('click', () => restart({ category: '', topic: '' }));
      actions.append(widen);
    }
    const reset = el(
      'button',
      elsewhere ? 'lib-btn' : 'lib-btn lib-btn--primary',
      '검색 조건 지우기',
    );
    reset.type = 'button';
    reset.setAttribute('data-lib-reset', '');
    reset.addEventListener('click', () => restart({ query: '', category: '', topic: '' }));
    actions.append(reset);
    box.append(actions);
    return box;
  }

  // Used by controls that disappear once they are pressed; focus lands on
  // the search field instead of falling back to the document.
  function restart(patch) {
    Object.assign(state, patch, { page: 0 });
    refresh();
    queryInput.focus();
  }

  function turn(step) {
    state.page += step;
    renderPage();
    status.focus({ preventScroll: true });
    status.scrollIntoView({ block: 'start' });
  }
}

function asList(value) {
  return Array.isArray(value) ? value : [];
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function option(value, label) {
  const node = el('option', '', label);
  node.value = value;
  return node;
}

// innerHTML here only ever receives fixed markup from icons.js. Catalog text
// goes through textContent, text nodes and setAttribute.
function iconButton(className, glyph, size, label) {
  const button = el('button', className);
  button.type = 'button';
  button.innerHTML = icon(glyph, size);
  button.setAttribute('aria-label', label);
  return button;
}

function pagerButton(label, attribute, glyph, where) {
  const button = el('button', 'lib-btn', label);
  button.type = 'button';
  button.setAttribute(attribute, '');
  button.insertAdjacentHTML(where, icon(glyph, 16));
  return button;
}

function selectField(caption, attribute) {
  const field = el('label', 'lib-field');
  const select = el('select', 'lib-select');
  select.setAttribute(attribute, '');
  field.append(el('span', 'lib-field-name', caption), select);
  field.insertAdjacentHTML('beforeend', icon('chevron-down', 16));
  return { field, select };
}

// Marks literal occurrences of the query terms. The parent's search may match
// more loosely than this; anything it matched another way is simply unmarked.
function termPattern(query) {
  const terms = query
    .split(/\s+/)
    .filter(term => term.length <= 150 && (term.length > 1 || /[^\u0000-\u007f]/.test(term)))
    .slice(0, 20)
    .sort((a, b) => b.length - a.length)
    .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return terms.length ? new RegExp(terms.join('|'), 'gi') : null;
}

function withHits(text, pattern) {
  const value = text == null ? '' : String(text);
  if (!pattern) return [value];
  const parts = [];
  let last = 0;
  for (const match of value.matchAll(pattern)) {
    if (match.index > last) parts.push(value.slice(last, match.index));
    parts.push(el('mark', 'lib-hit', match[0]));
    last = match.index + match[0].length;
  }
  if (last < value.length) parts.push(value.slice(last));
  return parts;
}
