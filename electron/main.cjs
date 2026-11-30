const {
  app,
  BrowserWindow,
  ipcMain,
  net,
  Notification,
  powerMonitor,
  protocol,
  safeStorage,
  session,
  shell,
} = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { createCoach } = require('./coach.cjs');
const { createPronunciation } = require('./pronunciation.cjs');
const { createAdaptive } = require('./adaptive.cjs');
const { createFreeChat } = require('./free-chat.cjs');
const { createInterview } = require('./interview.cjs');
const { createDailyReview } = require('./daily-review.cjs');
const { createNoticeDelivery } = require('./notice-delivery.cjs');
const { createExperienceFeedback } = require('./experience.cjs');

const origin = 'cadence://studio';
const entry = origin + '/index.html';
const rendererRoot = path.join(__dirname, '..', 'renderer');
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'cadence',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
]);

let mainWindow;
let openReviewRequested = false,
  reviewListenerReady = false;
function sendReviewRequest() {
  if (
    openReviewRequested &&
    reviewListenerReady &&
    mainWindow &&
    !mainWindow.isDestroyed() &&
    isStudioDocument(mainWindow.webContents.getURL())
  ) {
    mainWindow.webContents.send('cadence:open-daily-review');
    openReviewRequested = false;
  }
}
function openDailyReview() {
  openReviewRequested = true;
  if (!mainWindow) openWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
  sendReviewRequest();
}

function isStudioDocument(url) {
  return typeof url === 'string' && url.split(/[?#]/, 1)[0] === entry;
}

function configureSession() {
  protocol.handle('cadence', async request => {
    const url = new URL(request.url);
    if (url.host !== 'studio' || request.method !== 'GET')
      return new Response(null, { status: 403 });
    try {
      const filePath = path.resolve(rendererRoot, '.' + decodeURIComponent(url.pathname));
      const relative = path.relative(rendererRoot, filePath);
      if (!relative || relative.startsWith('..') || path.isAbsolute(relative))
        return new Response(null, { status: 403 });
      return await net.fetch(pathToFileURL(filePath).href);
    } catch {
      return new Response(null, { status: 404 });
    }
  });
  const activeDocument = contents =>
    contents && contents === mainWindow?.webContents && isStudioDocument(contents.getURL());
  session.defaultSession.setPermissionRequestHandler((contents, permission, callback, details) => {
    const types = details.mediaTypes ?? [];
    callback(
      Boolean(
        activeDocument(contents) &&
          permission === 'media' &&
          details.isMainFrame &&
          isStudioDocument(details.requestingUrl) &&
          types.length &&
          types.every(type => type === 'audio'),
      ),
    );
  });
  session.defaultSession.setPermissionCheckHandler(
    (contents, permission, requestingOrigin, details) =>
      Boolean(
        activeDocument(contents) &&
          permission === 'media' &&
          details.isMainFrame &&
          (requestingOrigin === origin || requestingOrigin === origin + '/') &&
          details.mediaType === 'audio',
      ),
  );
}

function keyFile() {
  return path.join(app.getPath('userData'), 'openai-key.bin');
}

function settings() {
  const hasStoredKey = fs.existsSync(keyFile());
  const source = process.env.OPENAI_API_KEY?.trim()
    ? 'environment'
    : hasStoredKey
      ? 'stored'
      : 'none';
  return { hasKey: source !== 'none', source, hasStoredKey };
}

function requireKeychain() {
  if (
    !safeStorage.isEncryptionAvailable() ||
    (process.platform === 'linux' && safeStorage.getSelectedStorageBackend() === 'basic_text')
  ) {
    throw new Error(
      '시스템 키 저장소를 사용할 수 없어요. OPENAI_API_KEY 환경 변수를 설정하고 앱을 다시 열어 주세요.',
    );
  }
}

function getKey() {
  const environmentKey = process.env.OPENAI_API_KEY?.trim();
  if (environmentKey) return environmentKey;
  if (!fs.existsSync(keyFile())) return '';
  requireKeychain();
  try {
    return safeStorage.decryptString(fs.readFileSync(keyFile()));
  } catch {
    throw new Error('저장된 키를 열 수 없어요. 설정에서 API 키를 다시 저장해 주세요.');
  }
}

function setKey(input) {
  if (typeof input !== 'string' || input.length > 1024)
    throw new Error('올바른 OpenAI API 키를 입력해 주세요.');
  const key = input.trim();
  if (key && (!/^sk-[A-Za-z0-9_-]+$/.test(key) || key.length < 16)) {
    throw new Error('sk-로 시작하는 OpenAI API 키를 확인해 주세요.');
  }
  if (key) requireKeychain();
  const file = keyFile();
  try {
    if (key) {
      const encrypted = safeStorage.encryptString(key);
      fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
      fs.writeFileSync(file + '.tmp', encrypted, { mode: 0o600 });
      fs.renameSync(file + '.tmp', file);
    } else {
      fs.rmSync(file, { force: true });
    }
  } catch {
    throw new Error(
      'API 키 설정을 변경할 수 없어요. 시스템 키 저장소와 폴더 권한을 확인해 주세요.',
    );
  }
  return settings();
}

function configureBridge(launchInfo) {
  const directory = app.getPath('userData');
  let adaptive, freeChat;
  const send = channel => {
    if (
      mainWindow &&
      !mainWindow.isDestroyed() &&
      isStudioDocument(mainWindow.webContents.getURL())
    ) {
      mainWindow.webContents.send('cadence:' + channel);
    }
  };
  const delivery = createNoticeDelivery({ app, Notification, directory, onOpen: openDailyReview });
  if (launchInfo?.identifier?.startsWith(delivery.prefix)) openReviewRequested = true;
  const daily = createDailyReview({
    directory,
    ...delivery,
    onChange: () => send('daily-review-changed'),
  });
  const production = () =>
    (adaptive ??= createAdaptive({
      directory,
      getKey,
      hasKey: () => settings().hasKey,
      onChange: () => send('learning-changed'),
      onLessonCreated: lesson =>
        daily.publish({
          id: 'lesson:' + lesson.id + ':' + (lesson.revision || 1),
          kind: 'lesson',
          target: 'lesson:' + lesson.id,
        }),
    }));
  const memory = () =>
    (freeChat ??= createFreeChat({
      directory,
      getKey,
      model: process.env.OPENAI_CHAT_MODEL || undefined,
    }));
  const coach = createCoach({
    getKey,
    audioModel: process.env.OPENAI_PRONUNCIATION_MODEL || undefined,
    chatModel: process.env.OPENAI_CHAT_MODEL || undefined,
    transcriptionModel: process.env.OPENAI_TRANSCRIPTION_MODEL || undefined,
  });
  const assessPronunciation = createPronunciation({
    getKey,
    model: process.env.OPENAI_PRONUNCIATION_MODEL || undefined,
  });
  const interview = createInterview({ getKey, model: process.env.OPENAI_CHAT_MODEL || undefined });
  const experienceFeedback = createExperienceFeedback({
    getKey,
    model: process.env.OPENAI_CHAT_MODEL || undefined,
  });
  const openKeyPage = () => shell.openExternal('https://platform.openai.com/api-keys');
  const openRubricSource = mode => {
    if (mode !== 'speaking' && mode !== 'writing') throw new Error('평가 영역을 확인해 주세요.');
    return shell.openExternal(
      'https://ielts.org/cdn/ielts-guides/ielts-' + mode + '-band-descriptors.pdf',
    );
  };
  const learningActions = {
    getDailyReview: () => daily.snapshot(),
    configureReminder: setting => daily.configure(setting),
    acknowledgeDaily: date => daily.acknowledge(date),
    readNotice: id => daily.readNotice(id),
    publishNotice: item => daily.publish(item),
    dailyReviewListening: () => {
      reviewListenerReady = true;
      sendReviewRequest();
    },
    reviewLesson: request => production().reviewLesson(request),
    getAdaptive: () => production().snapshot(),
    configureAdaptive: input => production().configure(input),
    observeLearning: input => production().observe(input),
    runAdaptive: () => production().run(),
    getFreeMemory: () => memory().snapshot(),
    configureFreeMemory: input => memory().configure(input),
    freeReply: input => memory().reply(input),
  };
  for (const [name, action] of Object.entries({
    getSettings: settings,
    openPrivacyGuide: () =>
      shell.openExternal('https://github.com/Jangmin-Lee/english-tutor/blob/main/docs/privacy.md'),
    async openDataFolder() {
      if (await shell.openPath(directory))
        throw new Error('학습 데이터 폴더를 열 수 없어요. Finder에서 다시 시도해 주세요.');
    },
    setKey,
    openKeyPage,
    openRubricSource,
    ...coach,
    interview,
    experienceFeedback,
    assessPronunciation,
    ...learningActions,
  })) {
    ipcMain.handle('cadence:' + name, (event, input) => {
      if (
        event.sender !== mainWindow?.webContents ||
        event.senderFrame !== event.sender.mainFrame ||
        !isStudioDocument(event.senderFrame?.url)
      )
        throw new Error('앱 창에서 다시 시도해 주세요.');
      return action(input);
    });
  }
  // Keep existing study modes available if an adaptive profile cannot be opened.
  // The learning IPC handlers report the underlying failure when that feature is opened.
  try {
    production().start();
  } catch {
    console.warn('Cadence: 맞춤 수업 제작을 시작할 수 없습니다.');
  }
  daily.start();
  powerMonitor.on('resume', daily.tick);
  app.once('before-quit', () => {
    powerMonitor.removeListener('resume', daily.tick);
    daily.stop();
    adaptive?.stop();
  });
}

function openWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 750,
    minHeight: 600,
    title: 'Cadence',
    backgroundColor: '#f6f6f6',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
    },
  });
  mainWindow.webContents.on('did-start-navigation', event => {
    if (event.isMainFrame && !event.isSameDocument) reviewListenerReady = false;
  });
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-frame-navigate', event => {
    if (!event.isMainFrame || !isStudioDocument(event.url)) event.preventDefault();
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
    reviewListenerReady = false;
  });
  mainWindow.loadURL(entry);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!app.isReady()) return;
    if (!mainWindow) openWindow();
    else {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.show();
      mainWindow.focus();
    }
  });
  app.once('ready', (_event, launchInfo) => {
    configureSession();
    configureBridge(launchInfo);
    if (!mainWindow) openWindow();
    app.on('activate', () => {
      if (!mainWindow) openWindow();
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
