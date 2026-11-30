const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const buildNotifications = require('./mac/build-notifications.cjs');
const { finishRelease, imageName, releaseTeam } = require('./mac/distribution.cjs');
const { build, Platform } = require('electron-builder');

const projectDir = path.resolve(__dirname, '..');
const micDescription = '말하기 연습에서 녹음 버튼을 누르면 내 목소리를 녹음합니다.';

async function packageMac() {
  if (process.platform !== 'darwin') throw new Error('이 명령은 macOS에서 실행해 주세요.');
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== '--release')) {
    throw new Error('사용법: node scripts/package-mac.cjs [--release]');
  }
  const official = args[0] === '--release';
  if (official && process.arch !== 'arm64')
    throw new Error('공식 앱은 Apple Silicon에서 빌드합니다.');
  const team = official ? releaseTeam(process.env) : null;
  if (official) {
    process.env.CSC_LINK =
      'data:application/x-pkcs12;base64,' + process.env.CSC_LINK.replace(/\s/g, '');
  }
  for (const file of [
    'electron/main.cjs',
    'electron/free-chat.cjs',
    'electron/adaptive.cjs',
    'renderer/index.html',
    'renderer/app.js',
    'renderer/app.css',
    'renderer/learning.js',
    'renderer/learning.css',
    'docs/licenses/Mantle.txt',
    'docs/licenses/ReactiveObjC.txt',
    'docs/licenses/Sparkle.txt',
    'docs/licenses/libextobjc.txt',
  ]) {
    fs.accessSync(path.join(projectDir, file));
  }
  // Newer Electron packages fetch the binary on first use.
  const executable = require('electron');
  const electronDist = path.resolve(path.dirname(executable), '../../..');
  const output = path.join(projectDir, 'dist', require('../package.json').version);
  const notifications = buildNotifications(path.join(output, 'native'));
  await build({
    projectDir,
    targets: Platform.MAC.createTarget(official ? 'dmg' : 'dir'),
    publish: 'never',
    config: {
      appId: 'studio.cadence.speaking',
      productName: 'Cadence',
      directories: { output },
      electronDist,
      files: ['electron/**/*', 'renderer/**/*', 'package.json'],
      extraResources: [
        { from: notifications, to: 'daily-notifications.node' },
        { from: path.join(projectDir, 'docs/licenses'), to: 'licenses/mac-frameworks' },
        { from: path.join(electronDist, 'LICENSE'), to: 'licenses/Electron.txt' },
        { from: path.join(electronDist, 'LICENSES.chromium.html'), to: 'licenses/Chromium.html' },
      ],
      npmRebuild: false,
      asar: true,
      electronFuses: {
        runAsNode: false,
        enableNodeOptionsEnvironmentVariable: false,
        enableNodeCliInspectArguments: false,
        enableEmbeddedAsarIntegrityValidation: true,
        onlyLoadAppFromAsar: true,
        grantFileProtocolExtraPrivileges: false,
      },
      forceCodeSigning: official,
      // electron-builder adds HTTP exceptions for its updater. Cadence has no updater proxy.
      afterPack: ({ appOutDir }) => {
        const plist = path.join(appOutDir, 'Cadence.app', 'Contents', 'Info.plist');
        execFileSync('/usr/bin/plutil', [
          '-replace',
          'NSAppTransportSecurity',
          '-json',
          '{}',
          plist,
        ]);
      },
      dmg: { sign: true, artifactName: imageName, writeUpdateInfo: false },
      mac: {
        category: 'public.app-category.education',
        icon: path.join(__dirname, 'Cadence.icns'),
        identity: official ? team : '-',
        type: 'distribution',
        notarize: official,
        hardenedRuntime: official,
        ...(official && {
          entitlements: path.join(__dirname, 'mac', 'entitlements.plist'),
          entitlementsInherit: path.join(__dirname, 'mac', 'entitlements.plist'),
          preAutoEntitlements: false,
          strictVerify: true,
        }),
        extendInfo: {
          NSMicrophoneUsageDescription: micDescription,
          NSCameraUsageDescription: null,
          NSBluetoothAlwaysUsageDescription: null,
          NSBluetoothPeripheralUsageDescription: null,
          NSAudioCaptureUsageDescription: null,
        },
      },
    },
  });
  const folder = process.arch === 'arm64' ? 'mac-arm64' : 'mac';
  const bundle = path.join(output, folder, 'Cadence.app');
  execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', bundle], {
    stdio: 'inherit',
  });
  if (official) await finishRelease(bundle, output, team);
  console.log(bundle);
}

packageMac().catch(error => {
  console.error(error.message);
  // Exit right away: process.exitCode can be overwritten by electron-builder before the process
  // ends, which would let a packaging or signature verification failure pass as success.
  process.exit(1);
});
