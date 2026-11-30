import { icon } from './icons.js';

// One optional, in-memory take per prompt. Leaving the prompt releases the device and its audio.
export function createRephraseRecorder({ stopSpeech, setCapturing, onTakeReady }) {
  const element = document.createElement('div');
  element.className = 'rp-mic-controls';
  element.innerHTML = `<button type="button" class="cd-button cd-button--line" data-rp-mic></button>
    <audio controls hidden aria-label="내 녹음 듣기"></audio>
    <small role="status"></small>`;
  const button = element.querySelector('button');
  const audio = element.querySelector('audio');
  const status = element.querySelector('small');
  const initial = '녹음은 이 기기에서만 재생하며, 다른 표현으로 이동하면 지워져요.';
  let ticket = 0;
  let waiting = false;
  let take;
  let url;
  let disposed = false;

  function paint(label, message, glyph = 'mic') {
    button.innerHTML = icon(glyph, 16) + label;
    status.textContent = message;
  }

  function idle(message = initial) {
    waiting = false;
    setCapturing(false);
    button.disabled = false;
    paint(url ? '다시 녹음하기' : '내 목소리 녹음', message);
  }

  function close(active) {
    clearTimeout(active.timer);
    clearTimeout(active.stopTimer);
    const recorder = active.recorder;
    if (recorder) {
      recorder.ondataavailable = recorder.onstop = recorder.onerror = null;
      if (recorder.state !== 'inactive') {
        try {
          recorder.stop();
        } catch {
          /* The device already stopped. */
        }
      }
    }
    for (const track of active.stream.getTracks()) {
      track.onended = null;
      track.stop();
    }
  }

  function finish(active, failure = '') {
    if (take !== active) return;
    take = undefined;
    close(active);
    const blob = new Blob(active.chunks, { type: active.recorder?.mimeType || 'audio/webm' });
    if (failure || !blob.size) {
      idle(failure || '녹음된 소리가 없어요. 다시 녹음해 주세요.');
      return;
    }
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(blob);
    audio.src = url;
    audio.hidden = false;
    idle('내 녹음을 듣고 예문과 비교해 보세요. 이 표현을 떠나면 녹음은 지워져요.');
    onTakeReady?.();
  }

  function stop() {
    const active = take;
    if (!active || button.disabled) return;
    button.disabled = true;
    clearTimeout(active.timer);
    try {
      active.recorder.stop();
      active.stopTimer = setTimeout(() => finish(active), 1800);
    } catch {
      finish(active);
    }
  }

  async function record() {
    if (disposed || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      idle('이 기기에서는 녹음할 수 없어요. 소리 내어 말하거나 내 문장을 적어 보세요.');
      return;
    }
    const request = ++ticket;
    audio.pause();
    stopSpeech();
    waiting = true;
    setCapturing(true);
    paint('권한 요청 취소', '마이크 사용 권한을 확인하고 있어요.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (disposed || ticket !== request) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      waiting = false;
      const active = { stream, chunks: [] };
      take = active;
      const recorder = new MediaRecorder(stream);
      active.recorder = recorder;
      recorder.ondataavailable = event => {
        if (event.data.size) active.chunks.push(event.data);
      };
      recorder.onstop = () => finish(active);
      recorder.onerror = () =>
        finish(active, '녹음이 중단됐어요. 마이크를 확인한 뒤 다시 시도해 주세요.');
      for (const track of stream.getTracks())
        track.onended = () =>
          finish(active, '마이크 연결이 끊겼어요. 연결한 뒤 다시 시도해 주세요.');
      recorder.start();
      active.timer = setTimeout(stop, 60000);
      paint('녹음 마치기', '녹음 중이에요. 1분이 지나면 자동으로 마쳐요.', 'mic');
    } catch (error) {
      if (disposed || ticket !== request) return;
      if (take) {
        close(take);
        take = undefined;
      }
      idle(
        error?.name === 'NotAllowedError'
          ? '마이크 접근이 꺼져 있어요. 시스템 설정에서 허용하고 다시 녹음하거나, 소리 내어 말한 뒤 예문을 확인하세요.'
          : '마이크를 열지 못했어요. 연결 상태를 확인하고 다시 시도해 주세요.',
      );
    }
  }

  button.onclick = () => {
    if (waiting) {
      ticket++;
      idle();
    } else if (take) stop();
    else record();
  };
  audio.onplay = () => {
    if (take || waiting) audio.pause();
    else stopSpeech();
  };
  paint('내 목소리 녹음', initial);
  return {
    element,
    pause: () => audio.pause(),
    dispose() {
      disposed = true;
      ticket++;
      if (take) {
        close(take);
        take = undefined;
      }
      setCapturing(false);
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      if (url) URL.revokeObjectURL(url);
    },
  };
}
