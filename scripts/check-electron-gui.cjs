// In the macOS Codex seatbelt, AppKit aborts during registration, before Electron loads JS.
if (process.platform === 'darwin' && process.env.CODEX_SANDBOX === 'seatbelt') {
  console.error(
    '이 macOS 샌드박스에서는 Electron 창을 열 수 없습니다. ' +
      'Codex에서 GUI 실행 권한으로 다시 실행하거나 macOS 터미널에서 같은 명령을 실행하세요.',
  );
  process.exitCode = 1;
}
