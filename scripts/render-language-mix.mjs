import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const colors = new Map([
  ['JavaScript', '#f1e05a'],
  ['CSS', '#663399'],
  ['HTML', '#e34c26'],
]);
const palette = ['#3572a5', '#2a8c75', '#d88444', '#be668e', '#5682c0', '#a08752'];

function colorFor(name) {
  const hash = Array.from(name).reduce((sum, char) => (sum * 31 + char.codePointAt(0)) >>> 0, 0);
  return colors.get(name) ?? palette[hash % palette.length];
}

function languageRows(input) {
  if (input === null || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Linguist 결과는 언어별 객체여야 합니다.');
  }
  const rows = Object.entries(input).map(([name, stats]) => {
    if (!name.trim() || !name.isWellFormed() || /[\u0000-\u001f\ufffe\uffff]/u.test(name)) {
      throw new Error('언어 이름을 읽을 수 없습니다.');
    }
    if (!Number.isSafeInteger(stats?.size) || stats.size < 0) {
      throw new Error(`${name}의 바이트 수가 올바르지 않습니다.`);
    }
    return { name, bytes: BigInt(stats.size), color: colorFor(name) };
  });
  rows.sort((a, b) => Number(b.bytes - a.bytes) || a.name.localeCompare(b.name, 'en'));
  const total = rows.reduce((sum, row) => sum + row.bytes, 0n);
  if (total === 0n) return { rows: [], total };

  // Increase precision only when a detected language would otherwise disappear into 0.00%.
  const smallest = rows.findLast(row => row.bytes > 0n).bytes;
  let decimals = 2;
  let units = 10000n;
  while (smallest * units < total) {
    decimals++;
    units *= 10n;
  }
  let remaining = units;
  for (const row of rows) {
    row.units = (row.bytes * units) / total;
    row.remainder = (row.bytes * units) % total;
    remaining -= row.units;
  }
  // Largest remainder rounding keeps the displayed percentages at exactly 100%.
  const byRemainder = [...rows].sort((a, b) => Number(b.remainder - a.remainder));
  for (const row of byRemainder.slice(0, Number(remaining))) row.units++;
  for (const row of rows) {
    const digits = row.units.toString().padStart(decimals + 1, '0');
    row.share = digits.slice(0, -decimals) + '.' + digits.slice(-decimals) + '%';
  }
  return { rows, total };
}

function escape(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function renderTable(rows, total) {
  const heading = '# 저장소 사용 언어\n\n';
  if (!rows.length) return heading + 'GitHub Linguist가 집계한 코드가 없습니다.\n';
  const lines = rows.map(row => {
    const label = escape(row.name).replace(/[\\|*_`\[\]~]/g, '\\$&');
    return `| ${label} | ${row.bytes.toLocaleString('ko-KR')} | ${row.share} |`;
  });
  return [
    heading +
      `GitHub Linguist가 집계한 코드 ${total.toLocaleString('ko-KR')}바이트의 언어별 비율입니다.`,
    '',
    '| 언어 | 바이트 | 비율 |',
    '| --- | ---: | ---: |',
    ...lines,
    '',
  ].join('\n');
}

function renderChart(rows, total) {
  const width = 420;
  const barWidth = width - 32;
  const height = rows.length ? 39 + rows.length * 26 : 54;
  const summary = rows.map(row => `${escape(row.name)} ${row.share}`).join(', ');
  let left = 16;
  const segments = rows.map(row => {
    const span = (barWidth * Number(row.bytes)) / Number(total);
    const segment = `<rect x="${left}" y="12" width="${span}" height="9" fill="${row.color}"/>`;
    left += span;
    return segment;
  });
  const legend = rows.map((row, i) => {
    const y = 45 + 26 * i;
    return `    <circle cx="20" cy="${y - 5}" r="5" fill="${row.color}" class="key"/>
    <text x="34" y="${y}">${escape(row.name)}</text>
    <text x="${width - 16}" y="${y}" text-anchor="end">${row.share}</text>`;
  });
  if (!rows.length) legend.push('    <text x="16" y="33">집계된 코드가 없습니다.</text>');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
  <title id="title">저장소 사용 언어</title>
  <desc id="desc">${summary || '집계된 코드가 없습니다.'}</desc>
  <style>
    .panel { fill: #f6f8fa; stroke: #d1d9e0; }
    .key { stroke: #1f2328; stroke-opacity: .28; }
    text { fill: #1f2328; font: 17px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
    @media (prefers-color-scheme: dark) {
      .panel { fill: #151b23; stroke: #3d444d; }
      .key { stroke: #ffffff; }
      text { fill: #f0f6fc; }
    }
  </style>
  <rect class="panel" x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="8"/>
  <defs><clipPath id="bar"><rect x="16" y="12" width="${barWidth}" height="9" rx="4.5"/></clipPath></defs>
  <g clip-path="url(#bar)">${segments.join('')}</g>
  <g>
${legend.join('\n')}
  </g>
</svg>
`;
}

try {
  const [source, output] = process.argv.slice(2);
  if (!source || !output || process.argv.length !== 4)
    throw new Error(
      '사용법: node scripts/render-language-mix.mjs <Linguist JSON 파일> <출력 폴더>',
    );
  const { rows, total } = languageRows(JSON.parse(await readFile(source, 'utf8')));
  const chart = renderChart(rows, total);
  const table = renderTable(rows, total);
  await mkdir(output, { recursive: true });
  await writeFile(join(output, 'language-mix.svg'), chart);
  await writeFile(join(output, 'README.md'), table);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
