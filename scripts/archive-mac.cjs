const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const projectDir = path.resolve(__dirname, '..');
// Stable across versions so releases/latest/download/<name> always resolves.
const archiveName = 'Cadence-mac-arm64.zip';

function archiveMac() {
  if (process.platform !== 'darwin' || process.arch !== 'arm64') {
    throw new Error('이 명령은 Apple Silicon Mac에서 실행해 주세요.');
  }
  const output = path.join(projectDir, 'dist', require('../package.json').version);
  const bundle = path.join(output, 'mac-arm64', 'Cadence.app');
  const archive = path.join(output, archiveName);
  fs.accessSync(bundle);
  fs.rmSync(archive, { force: true });
  // ditto keeps the Cadence.app folder, its symlinks and the code signature intact.
  const dittoArgs = ['-c', '-k', '--sequesterRsrc', '--keepParent', bundle, archive];
  execFileSync('/usr/bin/ditto', dittoArgs, { stdio: 'inherit' });
  const digest = crypto.createHash('sha256').update(fs.readFileSync(archive)).digest('hex');
  // shasum -c format with a bare file name, so the pair verifies from any download folder.
  fs.writeFileSync(`${archive}.sha256`, `${digest}  ${archiveName}\n`);
  console.log(archive);
}

try {
  archiveMac();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
