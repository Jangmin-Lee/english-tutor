const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const projectDir = path.resolve(__dirname, '..');

// Resolves the Prettier that npm installed from the lockfile and refuses any other version,
// so the commit hook, the npm scripts and CI always format with the same release.
function pinnedPrettier() {
  const pinned = require('../package.json').devDependencies.prettier;
  if (!/^\d+\.\d+\.\d+$/.test(pinned)) {
    throw new Error(`package.json의 prettier는 정확한 버전으로 고정해 주세요: ${pinned}`);
  }
  const moduleDir = path.join(projectDir, 'node_modules', 'prettier');
  let installed;
  try {
    installed = JSON.parse(fs.readFileSync(path.join(moduleDir, 'package.json'), 'utf8'));
  } catch {
    throw new Error(`Prettier ${pinned} 버전이 설치되어 있지 않습니다. npm ci를 실행해 주세요.`);
  }
  if (installed.version !== pinned) {
    const found = `설치된 Prettier(${installed.version})가 고정 버전(${pinned})과 다릅니다.`;
    throw new Error(`${found} npm ci를 실행해 주세요.`);
  }
  const bin = typeof installed.bin === 'string' ? installed.bin : installed.bin.prettier;
  return path.join(moduleDir, bin);
}

function format() {
  const [mode, ...files] = process.argv.slice(2);
  if (mode !== '--check' && mode !== '--write') {
    throw new Error('사용법: node scripts/format.cjs --check|--write [파일...]');
  }
  // No file arguments means the whole worktree; .gitignore and .prettierignore trim that scope.
  // Names from the commit hook arrive as single arguments, so spaces need no quoting.
  const targets = files.length > 0 ? files.map(file => path.resolve(file)) : ['.'];
  const args = [pinnedPrettier(), mode, '--ignore-unknown', ...targets];
  const result = spawnSync(process.execPath, args, { cwd: projectDir, stdio: 'inherit' });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

try {
  format();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
