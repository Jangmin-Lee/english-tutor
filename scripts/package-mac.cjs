const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const buildNotifications = require('./mac/build-notifications.cjs');
const { build, Platform } = require('electron-builder');

const projectDir = path.resolve(__dirname, '..');
const micDescription = '영어 대화 연습에서 말한 내용을 녹음하고 음성 피드백을 제공합니다.';

async function packageMac() {
  if (process.platform !== 'darwin') throw new Error('이 명령은 macOS에서 실행해 주세요.');
  for (const file of [
    'electron/main.cjs',
    'electron/free-chat.cjs',
    'electron/adaptive.cjs',
    'renderer/index.html',
    'renderer/app.js',
    'renderer/app.css',
    'renderer/learning.js',
    'renderer/learning.css',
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
    targets: Platform.MAC.createTarget('dir'),
    publish: 'never',
    config: {
      appId: 'studio.cadence.speaking',
      productName: 'Cadence',
      directories: { output },
      electronDist,
      files: ['electron/**/*', 'renderer/**/*', 'package.json'],
      extraResources: [
        { from: notifications, to: 'daily-notifications.node' },
        { from: path.join(electronDist, 'LICENSE'), to: 'licenses/Electron.txt' },
        { from: path.join(electronDist, 'LICENSES.chromium.html'), to: 'licenses/Chromium.html' },
      ],
      npmRebuild: false,
      asar: true,
      mac: {
        category: 'public.app-category.education',
        icon: path.join(__dirname, 'Cadence.icns'),
        identity: '-',
        notarize: false,
        hardenedRuntime: false,
        extendInfo: { NSMicrophoneUsageDescription: micDescription },
      },
    },
  });
  const folder = process.arch === 'arm64' ? 'mac-arm64' : 'mac';
  const bundle = path.join(output, folder, 'Cadence.app');
  execFileSync('/usr/bin/codesign', ['--verify', '--deep', '--strict', bundle], {
    stdio: 'inherit',
  });
  console.log(bundle);
}

packageMac().catch(error => {
  console.error(error.message);
  // Exit right away: process.exitCode can be overwritten by electron-builder before the process
  // ends, which would let a packaging or signature verification failure pass as success.
  process.exit(1);
});
