import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/render-language-mix.mjs', import.meta.url));

async function fixture(t) {
  const dir = await mkdtemp(join(tmpdir(), 'cadence-language-mix-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const source = join(dir, 'languages.json');
  const output = join(dir, 'report');
  return {
    async run(data) {
      await writeFile(source, JSON.stringify(data));
      return spawnSync(process.execPath, [script, source, output], { encoding: 'utf8' });
    },
    async files() {
      return Promise.all(
        ['language-mix.svg', 'README.md'].map(name => readFile(join(output, name), 'utf8')),
      );
    },
  };
}

test('legend and table include every language and distribute rounding ties deterministically', async t => {
  const report = await fixture(t);
  const data = {
    JavaScript: { size: 1, percentage: '33.33' },
    CSS: { size: 1 },
    HTML: { size: 1 },
  };
  assert.equal((await report.run(data)).status, 0);
  const [svg, table] = await report.files();
  assert.match(svg, /CSS 33.34%, HTML 33.33%, JavaScript 33.33%/);
  assert.match(svg, />CSS<\/text>\s*<text[^>]*>33.34%/);
  assert.match(svg, /fill="#f1e05a"/);
  assert.match(svg, /fill="#663399"/);
  assert.match(svg, /fill="#e34c26"/);
  assert.match(table, /\| CSS \| 1 \| 33.34% \|/);
  assert.match(table, /\| HTML \| 1 \| 33.33% \|/);
  assert.match(table, /\| JavaScript \| 1 \| 33.33% \|/);
  assert.equal((await report.run(Object.fromEntries(Object.entries(data).reverse()))).status, 0);
  assert.deepEqual(await report.files(), [svg, table]);
});

test('a tiny new language stays visible with its actual bytes and escaped name', async t => {
  const report = await fixture(t);
  assert.equal(
    (await report.run({ JavaScript: { size: 9999999 }, 'A<&|B': { size: 1 } })).status,
    0,
  );
  const [svg, table] = await report.files();
  assert.match(svg, /A&lt;&amp;\|B 0.00001%/);
  assert.match(table, /A&lt;&amp;\\\|B \| 1 \| 0.00001%/);
  assert.match(table, /9,999,999 \| 99.99999%/);
});

test('empty input produces a readable result and malformed input preserves both files', async t => {
  const report = await fixture(t);
  assert.equal((await report.run({})).status, 0);
  const published = await report.files();
  assert.match(published[0], /집계된 코드가 없습니다/);
  assert.match(published[1], /집계한 코드가 없습니다/);
  for (const bad of [
    null,
    [],
    { CSS: { size: -1 } },
    { HTML: {} },
    { 'bad\nname': { size: 12 } },
  ]) {
    assert.notEqual((await report.run(bad)).status, 0);
    assert.deepEqual(await report.files(), published);
  }
});
