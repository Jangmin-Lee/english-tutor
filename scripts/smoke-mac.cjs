const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');

const projectDir = path.resolve(__dirname, '..');
const archiveName = 'Cadence-mac-arm64.zip';
const launchTimeoutMs = 60_000;

// Chromium switches, not app flags. The mock keychain and a throwaway profile keep saved keys
// out of the run; synthetic audio devices stand in for the microphone hosted runners lack.
const launchSwitches = [
  '--use-mock-keychain',
  '--use-fake-device-for-media-stream',
  '--use-fake-ui-for-media-stream',
  '--remote-allow-origins=*',
];

// Runs inside the packaged app's page, so it may only touch what the page itself provides.
// Check the visible primary menu separately from any shortcuts on the home page.
function inspectRenderer() {
  const isVisible = element => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility === 'visible';
  };
  const isInteractive = element => {
    const disabled = element.matches(':disabled, [aria-disabled="true"], [inert], [inert] *');
    return isVisible(element) && !disabled && getComputedStyle(element).pointerEvents !== 'none';
  };
  const heading = document.querySelector('#page-content h1');
  const menu = [...document.querySelectorAll(':is(.cd-rail-nav, .cd-tabs) [data-nav]')];
  return {
    href: location.href,
    ready: document.readyState,
    heading: heading && isVisible(heading) ? heading.textContent.trim() : '',
    menu: menu.filter(isInteractive).map(el => el.dataset.nav),
  };
}

const rendererProbe = `(${inspectRenderer})()`;

function plistValue(plist, key) {
  const args = ['-c', `Print :${key}`, plist];
  return execFileSync('/usr/libexec/PlistBuddy', args, { encoding: 'utf8' }).trim();
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

function startApp(executable, args) {
  return new Promise((resolve, reject) => {
    const app = spawn(executable, args, { stdio: ['ignore', 'inherit', 'inherit'] });
    app.once('error', reject);
    app.once('spawn', () => resolve(app));
  });
}

function hasExited(app) {
  return app.exitCode !== null || app.signalCode !== null;
}

async function stopApp(app) {
  if (hasExited(app)) return;
  const exited = new Promise(resolve => app.once('exit', resolve));
  app.kill('SIGTERM');
  const forceKill = setTimeout(() => app.kill('SIGKILL'), 10_000);
  await exited;
  clearTimeout(forceKill);
}

// One DevTools round trip: evaluate an expression in the page and return its value.
function evaluate(endpoint, expression) {
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(endpoint);
    const fail = message => {
      clearTimeout(timer);
      socket.close();
      reject(new Error(message));
    };
    const timer = setTimeout(() => fail('DevTools 응답이 없습니다.'), 5000);
    socket.addEventListener('error', () => fail('DevTools에 연결하지 못했습니다.'));
    socket.addEventListener('open', () => {
      const params = { expression, returnByValue: true };
      socket.send(JSON.stringify({ id: 1, method: 'Runtime.evaluate', params }));
    });
    socket.addEventListener('message', event => {
      const reply = JSON.parse(event.data);
      if (reply.id !== 1) return;
      if (reply.error || reply.result.exceptionDetails) {
        fail('렌더러 상태를 읽지 못했습니다.');
        return;
      }
      clearTimeout(timer);
      socket.close();
      resolve(reply.result.result.value);
    });
  });
}

const expectedMenu = 'home,explore,workplace,interview,learning';

function isLoaded(page) {
  const blank = page.href.startsWith('about:') || page.href.startsWith('chrome-error:');
  return (
    !blank && page.ready === 'complete' && page.heading !== '' && page.menu.join() === expectedMenu
  );
}

// For the timeout message: where the page was and which required element it still lacked.
function describe(page) {
  const missing = [];
  if (page.heading === '') missing.push('#page-content h1');
  if (page.menu.join() !== expectedMenu)
    missing.push('주요 메뉴 5개 (현재 ' + page.menu.join(', ') + ')');
  return `${page.href} (${page.ready}), 없는 요소: ${missing.join(', ') || '없음'}`;
}

async function waitForRenderer(app, port) {
  const deadline = Date.now() + launchTimeoutMs;
  let lastSeen = 'DevTools 엔드포인트가 열리지 않았습니다.';
  while (Date.now() < deadline) {
    if (hasExited(app)) throw new Error('패키지된 앱이 시작 중에 종료되었습니다.');
    try {
      const signal = AbortSignal.timeout(3000);
      const response = await fetch(`http://127.0.0.1:${port}/json/list`, { signal });
      for (const target of await response.json()) {
        if (target.type !== 'page' || target.url.startsWith('devtools://')) continue;
        const page = await evaluate(target.webSocketDebuggerUrl, rendererProbe);
        if (isLoaded(page)) return page;
        lastSeen = describe(page);
      }
    } catch (error) {
      lastSeen = error.message;
    }
    await delay(500);
  }
  throw new Error(`렌더러가 ${launchTimeoutMs / 1000}초 안에 준비되지 않았습니다: ${lastSeen}`);
}

async function launch(executable, profile) {
  const port = await freePort();
  const session = [`--user-data-dir=${profile}`, `--remote-debugging-port=${port}`];
  const app = await startApp(executable, [...launchSwitches, ...session]);
  try {
    const page = await waitForRenderer(app, port);
    // A renderer that loads and then takes the app down still fails the smoke.
    await delay(2000);
    if (hasExited(app)) throw new Error('패키지된 앱이 렌더러를 띄운 직후 종료되었습니다.');
    return page;
  } finally {
    await stopApp(app);
  }
}

// Tests the release archive itself: what passes here is byte-for-byte what gets published.
async function smokeMac() {
  if (process.platform !== 'darwin' || process.arch !== 'arm64') {
    throw new Error('이 명령은 Apple Silicon Mac에서 실행해 주세요.');
  }
  const { version } = require('../package.json');
  const output = path.join(projectDir, 'dist', version);
  const archive = path.join(output, archiveName);
  fs.accessSync(archive);
  // The same check a downloader runs next to the two files.
  const checksumArgs = ['-a', '256', '-c', `${archiveName}.sha256`];
  execFileSync('/usr/bin/shasum', checksumArgs, { cwd: output, stdio: 'inherit' });

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cadence-bundle-'));
  try {
    const bundle = path.join(workDir, 'Cadence.app');
    execFileSync('/usr/bin/ditto', ['-x', '-k', archive, workDir], { stdio: 'inherit' });
    const signatureArgs = ['--verify', '--deep', '--strict', bundle];
    execFileSync('/usr/bin/codesign', signatureArgs, { stdio: 'inherit' });

    const plist = path.join(bundle, 'Contents', 'Info.plist');
    const bundleVersion = plistValue(plist, 'CFBundleShortVersionString');
    if (bundleVersion !== version) {
      throw new Error(`번들 버전(${bundleVersion})이 package.json 버전(${version})과 다릅니다.`);
    }
    // Without this entry macOS terminates the app on its first microphone request.
    plistValue(plist, 'NSMicrophoneUsageDescription');
    const executableName = plistValue(plist, 'CFBundleExecutable');
    const executable = path.join(bundle, 'Contents', 'MacOS', executableName);
    const machO = execFileSync('/usr/bin/file', ['-b', executable], { encoding: 'utf8' });
    if (!machO.includes('arm64')) throw new Error(`arm64 실행 파일이 아닙니다: ${machO.trim()}`);

    const page = await launch(executable, path.join(workDir, 'profile'));
    console.log(`번들 스모크 통과: Cadence ${version} · ${page.heading} (${page.href})`);
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  }
}

smokeMac().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
