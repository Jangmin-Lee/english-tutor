import assert from 'node:assert/strict';
import test from 'node:test';
import { phraseCatalog } from '../renderer/phrase-catalog.js';
import meetings from '../renderer/phrases/meetings.js';
import operations from '../renderer/phrases/operations.js';
import relationships from '../renderer/phrases/relationships.js';

const groups = [...meetings, ...operations, ...relationships];
const all = phraseCatalog.search();

test('the offline index contains thousands of distinct, bilingual, reviewable utterances', () => {
  assert.ok(all.length >= 2000);
  assert.ok(phraseCatalog.categories.length >= 12);
  assert.equal(
    all.length,
    groups.reduce((total, group) => total + group.phrases.length, 0),
  );
  assert.equal(phraseCatalog.topics.length, groups.length);
  const sentences = new Set();
  const situations = new Set();
  for (const { category, title, context, phrases } of groups) {
    assert.match(context, /[가-힣]/u);
    assert.match(title, /[가-힣]/u);
    assert.ok(!situations.has(category + ':' + title), title);
    situations.add(category + ':' + title);
    for (const pair of phrases) {
      assert.equal(pair.length, 2, title);
      const [en, ko] = pair;
      assert.match(en, /[A-Za-z]/);
      assert.doesNotMatch(en, /[가-힣{}|]/u);
      assert.equal(en, en.trim());
      assert.ok(en.length <= 200, 'Must fit the recall deck: ' + en);
      assert.match(ko, /[가-힣]/u);
      assert.equal(ko, ko.trim());
      const normalized = en
        .normalize('NFKC')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
      assert.ok(!sentences.has(normalized), 'Duplicate: ' + en);
      sentences.add(normalized);
    }
  }
  for (const category of phraseCatalog.categories) {
    const matches = phraseCatalog.search({ category });
    assert.ok(matches.length >= 100, category);
    assert.ok(matches.every(item => item.category === category));
  }
});

test('both languages, group context and combined filters lead to the authored sentence', () => {
  const item = all.find(({ text }) => /\b[A-Za-z]+['’][a-z]+\b/.test(text));
  assert.ok(item);
  const { category, title, context, text, meaning } = item;
  for (const query of [text.toUpperCase().replace(/['’]/g, '’'), meaning, context]) {
    assert.ok(phraseCatalog.search({ query, category, topic: title }).includes(item), query);
  }
  assert.equal(phraseCatalog.search({ query: text })[0], item);
  assert.equal(phraseCatalog.search({ query: meaning })[0].meaning, meaning);
  const term = text.match(/[A-Za-z]{3,}/)[0];
  assert.ok(phraseCatalog.search({ query: category + ' ' + term }).includes(item));
  const otherCategory = phraseCatalog.categories.find(name => name !== category);
  assert.ok(!phraseCatalog.search({ category: otherCategory, topic: title }).includes(item));
  assert.deepEqual(phraseCatalog.search({ query: 'qzxwithoutmatches' }), []);
});
