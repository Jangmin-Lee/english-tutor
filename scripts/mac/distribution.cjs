const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const imageName = 'Cadence-mac-arm64.dmg';

function releaseTeam(env) {
  for (const key of [
    'CSC_LINK',
    'CSC_KEY_PASSWORD',
    'APPLE_TEAM_ID',
    'APPLE_API_KEY',
    'APPLE_API_KEY_ID',
    'APPLE_API_ISSUER',
  ]) {
    if (!env[key]?.trim()) throw new Error(`공식 배포 설정이 필요합니다: ${key}`);
  }
  // A malformed CSC_LINK must never be interpreted as a URL or printed as a missing filename.
  const certificate = env.CSC_LINK.replace(/\s/g, '');
  const decoded = Buffer.from(certificate, 'base64');
  if (decoded[0] !== 0x30 || decoded.toString('base64') !== certificate) {
    throw new Error('CSC_LINK에는 PKCS#12 파일을 Base64로 인코딩한 값을 넣어 주세요.');
  }
  if (!/^[A-Z0-9]{10}$/.test(env.APPLE_TEAM_ID))
    throw new Error('Apple Team ID 형식을 확인해 주세요.');
  if (!path.isAbsolute(env.APPLE_API_KEY))
    throw new Error('Apple API 키 파일의 절대 경로가 필요합니다.');
  const key = fs.statSync(env.APPLE_API_KEY);
  if (!key.isFile() || (key.mode & 0o077) !== 0) {
    throw new Error('Apple API 키 파일은 소유자만 읽을 수 있어야 합니다.');
  }
  return env.APPLE_TEAM_ID;
}

function verifySignature(target, team, app) {
  const requirement = [
    'anchor apple generic',
    'certificate 1[field.1.2.840.113635.100.6.2.6] exists',
    'certificate leaf[field.1.2.840.113635.100.6.1.13] exists',
    `certificate leaf[subject.OU] = "${team}"`,
  ];
  if (app) {
    requirement.push('identifier "studio.cadence.speaking"');
    execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', target]);
  }
  execFileSync('/usr/bin/codesign', [
    '--verify',
    '--strict',
    '--test-requirement',
    '=' + requirement.join(' and '),
    target,
  ]);
  // codesign writes its display output to stderr even on success.
  const info = spawnSync('/usr/bin/codesign', ['--display', '--verbose=4', target], {
    encoding: 'utf8',
  });
  if (info.status !== 0 || !/^Timestamp=.+/m.test(info.stderr)) {
    throw new Error(`보안 타임스탬프 확인 실패: ${path.basename(target)}`);
  }
  if (app && !/^CodeDirectory .+ flags=0x[\da-f]+\([^)]*\bruntime\b/m.test(info.stderr)) {
    throw new Error(`Hardened Runtime 확인 실패: ${path.basename(target)}`);
  }
}

function verifyTicket(target, type) {
  execFileSync('/usr/bin/xcrun', ['stapler', 'validate', target], { stdio: 'inherit' });
  const args = ['--assess', '--verbose=4', '--type', type];
  if (type === 'open') args.push('--context', 'context:primary-signature');
  execFileSync('/usr/sbin/spctl', [...args, target], { stdio: 'inherit' });
}

function verifyApp(bundle, team) {
  verifySignature(bundle, team, true);
  verifySignature(
    path.join(bundle, 'Contents', 'Resources', 'daily-notifications.node'),
    team,
    false,
  );
  verifyTicket(bundle, 'execute');
}

async function finishRelease(bundle, output, team) {
  const image = path.join(output, imageName);
  verifyApp(bundle, team);
  verifySignature(image, team, false);
  // electron-builder notarizes and staples the inner app before it creates and signs the DMG.
  // The outer container needs its own submission and ticket for offline first installs.
  const { notarize } = require('@electron/notarize');
  await notarize({
    appPath: image,
    appleApiKey: process.env.APPLE_API_KEY,
    appleApiKeyId: process.env.APPLE_API_KEY_ID,
    appleApiIssuer: process.env.APPLE_API_ISSUER,
  });
  verifyTicket(image, 'open');

  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-install-'));
  const mounted = path.join(scratch, 'disk');
  fs.mkdirSync(mounted);
  let attached = false;
  try {
    execFileSync('/usr/bin/hdiutil', [
      'attach',
      '-readonly',
      '-nobrowse',
      '-mountpoint',
      mounted,
      image,
    ]);
    attached = true;
    if (fs.readlinkSync(path.join(mounted, 'Applications')) !== '/Applications') {
      throw new Error('설치 이미지의 응용 프로그램 바로가기를 확인해 주세요.');
    }
    verifyApp(path.join(mounted, 'Cadence.app'), team);

    execFileSync(process.execPath, [path.join(__dirname, '..', 'archive-mac.cjs')], {
      stdio: 'inherit',
    });
    execFileSync('/usr/bin/ditto', [
      '-x',
      '-k',
      path.join(output, 'Cadence-mac-arm64.zip'),
      scratch,
    ]);
    verifyApp(path.join(scratch, 'Cadence.app'), team);
  } finally {
    if (attached) execFileSync('/usr/bin/hdiutil', ['detach', mounted]);
    fs.rmSync(scratch, { recursive: true, force: true });
  }
  const checksum = execFileSync('/usr/bin/shasum', ['-a', '256', imageName], { cwd: output });
  fs.writeFileSync(image + '.sha256', checksum);
}

module.exports = { finishRelease, imageName, releaseTeam };
