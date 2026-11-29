import reporting from './rephrasing/reporting.js';
import delivery from './rephrasing/delivery.js';
import coordination from './rephrasing/coordination.js';

const groups = [
  { category: '보고·분석', sets: reporting },
  { category: '프로젝트·운영', sets: delivery },
  { category: '소통·협업', sets: coordination },
];

// Alternate fields so advancing from the opening exercise also introduces a new kind of work.
export const rephraseSets = [];
for (let i = 0; i < Math.max(...groups.map(group => group.sets.length)); i++) {
  for (const { category, sets } of groups) {
    if (sets[i]) rephraseSets.push({ ...sets[i], category });
  }
}

const byId = new Map(rephraseSets.map(set => [set.id, set]));
export const totalPhrases = rephraseSets.reduce((sum, set) => sum + set.variants.length, 0);
function fold(text) {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’‘']/g, '')
    .replace(/[\s\p{Dash_Punctuation}]+/gu, ' ')
    .trim();
}

// Ignore word spacing within Korean text, keeping English word boundaries intact.
const joinHangul = text => text.replace(/(?<=[가-힣]) (?=[가-힣])/g, '');
const searchKey = text => joinHangul(fold(text));
const searchRows = rephraseSets.map(set => {
  const primary = [set.title, ...set.aliases, ...set.variants.map(v => v.phrase)].map(searchKey);
  const details = [set.category, set.situation, ...set.variants.flatMap(v => [v.cue, v.sentence])];
  const primaryText = primary.join('\n');
  return {
    set,
    primary,
    primaryText,
    allText: [primaryText, ...details.map(searchKey)].join('\n'),
  };
});

export function findRephraseSets(query = '') {
  const normalized = fold(query);
  if (!normalized) return query.trim() ? [] : rephraseSets;
  const phrase = joinHangul(normalized);
  const words = normalized.split(' ');
  const exact = [];
  const direct = [];
  const keyword = [];
  const contextual = [];
  for (const { set, primary, primaryText, allText } of searchRows) {
    if (primary.includes(phrase)) exact.push(set);
    else if (primaryText.includes(phrase)) direct.push(set);
    else if (words.every(word => primaryText.includes(word))) keyword.push(set);
    else if (words.every(word => allText.includes(word))) contextual.push(set);
  }
  return [...exact, ...direct, ...keyword, ...contextual];
}

export function freshRound(set) {
  return {
    stage: 'compare',
    index: 0,
    revealed: false,
    answers: set.variants.map(() => ''),
  };
}

export function restoreRephrasing(raw) {
  const selected = byId.has(raw?.selected) ? raw.selected : rephraseSets[0].id;
  const rounds = {};
  for (const [id, value] of Object.entries(raw?.rounds || {})) {
    const set = byId.get(id);
    if (!set || !value || typeof value !== 'object') continue;
    const round = freshRound(set);
    if (value.stage === 'recall' || value.stage === 'done') round.stage = value.stage;
    if (Number.isInteger(value.index))
      round.index = Math.max(0, Math.min(value.index, set.variants.length - 1));
    round.revealed = round.stage === 'recall' && value.revealed === true;
    if (Number.isFinite(value.elapsedMs) && value.elapsedMs > 0) round.elapsedMs = value.elapsedMs;
    if (typeof value.attemptId === 'string' && /^[a-f0-9-]{36}$/i.test(value.attemptId))
      round.attemptId = value.attemptId;
    if (typeof value.workNote === 'string' && value.workNote)
      round.workNote = value.workNote.slice(0, 400);
    if (Array.isArray(value.answers)) {
      round.answers = round.answers.map((_, i) =>
        typeof value.answers[i] === 'string' ? value.answers[i].slice(0, 800) : '',
      );
    }
    rounds[id] = round;
  }
  const completed = new Set(
    Array.isArray(raw?.completed) ? raw.completed.filter(id => byId.has(id)) : [],
  );
  for (const [id, round] of Object.entries(rounds)) if (round.stage === 'done') completed.add(id);
  return { selected, rounds, completed: [...completed] };
}

export function nextRephraseSet(current, completed) {
  const index = rephraseSets.indexOf(current);
  const ordered = [...rephraseSets.slice(index + 1), ...rephraseSets.slice(0, index)];
  return ordered.find(set => !completed.includes(set.id)) || ordered[0] || current;
}
