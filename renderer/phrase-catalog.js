import meetings from './phrases/meetings.js';
import operations from './phrases/operations.js';
import relationships from './phrases/relationships.js';

function fold(value) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['’‘]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

const topics = [];
const byCategory = new Map();
for (const { category, title, context, phrases } of [
  ...meetings,
  ...operations,
  ...relationships,
]) {
  topics.push({ category, title, context });
  const topicTerms = fold([category, title, context].join(' '));
  if (!byCategory.has(category)) byCategory.set(category, []);
  const rows = byCategory.get(category);
  for (const [text, meaning] of phrases) {
    const words = fold(text);
    const translation = fold(meaning);
    rows.push({
      item: { text, meaning, category, title, context },
      words,
      translation,
      haystack: words + ' ' + translation + ' ' + topicTerms,
    });
  }
}

// Show a few useful alternatives under each situation before moving to the next field.
const rows = [];
const shelves = [...byCategory.values()];
const longestShelf = Math.max(...shelves.map(shelf => shelf.length));
const sampleSize = 4;
for (let start = 0; start < longestShelf; start += sampleSize) {
  for (const shelf of shelves) rows.push(...shelf.slice(start, start + sampleSize));
}
const items = rows.map(row => row.item);

function search({ query = '', category = '', topic = '' } = {}) {
  const phrase = fold(query);
  if (!phrase && !category && !topic) return items;
  const words = phrase.split(' ').filter(Boolean);
  const direct = [];
  const partial = [];
  const situational = [];
  for (const row of rows) {
    if (category && row.item.category !== category) continue;
    if (topic && row.item.title !== topic) continue;
    if (!words.every(word => row.haystack.includes(word))) continue;
    if (!phrase || row.words === phrase || row.translation === phrase) direct.push(row.item);
    else if (row.words.includes(phrase) || row.translation.includes(phrase)) partial.push(row.item);
    else situational.push(row.item);
  }
  return [...direct, ...partial, ...situational];
}

export const phraseCatalog = { categories: [...byCategory.keys()], topics, search };
