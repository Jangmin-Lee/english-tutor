// Keep the take in memory through a transcription failure so retry does not require re-recording.
export function createInterviewMic({ api, onText, onState, onError, stopSpeech }) {
  let generation = 0;
  let state = 'idle';
  let take;
  let pendingAudio;
  let disposed = false;
  let dispatched = false;

  function setState(next) {
    state = next;
    if (!disposed) onState(next);
  }

  function release() {
    if (!take) return;
    const { stream, recorder, timer } = take;
    take = undefined;
    clearTimeout(timer);
    if (recorder) {
      recorder.onstop = recorder.ondataavailable = recorder.onerror = null;
      if (recorder.state !== 'inactive') recorder.stop();
    }
    for (const track of stream.getTracks()) {
      track.onended = null;
      track.stop();
    }
  }

  function fail(message) {
    release();
    setState(pendingAudio ? 'failed' : 'idle');
    if (!disposed) onError(message);
  }

  async function transcribe() {
    if (disposed || !pendingAudio || state === 'transcribing') return;
    const id = generation;
    const audio = pendingAudio;
    setState('transcribing');
    try {
      const bytes = await audio.arrayBuffer();
      if (disposed || id !== generation) return;
      dispatched = true;
      const result = await api.transcribe({ bytes, mimeType: audio.type });
      if (id !== generation) return;
      if (!result?.text?.trim()) throw new Error('음성이 인식되지 않았어요. 다시 녹음해 주세요.');
      pendingAudio = undefined;
      setState('idle');
      onText(result.text.trim());
    } catch (error) {
      if (id === generation) {
        const message = error.message || '음성을 받아쓰지 못했어요. 다시 시도해 주세요.';
        if (disposed) onError(message);
        else fail(message);
      }
    } finally {
      dispatched = false;
    }
  }

  function stop() {
    if (state === 'permission') {
      ++generation;
      setState('idle');
    } else if (take?.recorder.state === 'recording') {
      take.recorder.stop();
    }
  }

  async function start() {
    if (disposed || !['idle', 'failed'].includes(state)) return;
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      fail('마이크를 사용할 수 없어요. 영어 답변을 직접 입력할 수 있어요.');
      return;
    }
    const id = ++generation;
    stopSpeech();
    setState('permission');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (disposed || generation !== id) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      take = { stream };
      const recorder = new MediaRecorder(stream);
      take.recorder = recorder;
      const chunks = [];
      recorder.ondataavailable = event => {
        if (event.data.size) chunks.push(event.data);
      };
      recorder.onerror = () => fail('녹음이 중단됐어요. 마이크를 확인하고 다시 녹음해 주세요.');
      for (const track of stream.getTracks())
        track.onended = () => fail('마이크 연결이 끊겼어요. 다시 연결하거나 답변을 입력해 주세요.');
      recorder.onstop = () => {
        const audio = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        release();
        if (!audio.size) return fail('녹음된 소리가 없어요. 다시 녹음해 주세요.');
        pendingAudio = audio;
        void transcribe();
      };
      recorder.start();
      pendingAudio = undefined;
      take.timer = setTimeout(stop, 180_000);
      setState('recording');
    } catch (error) {
      if (!disposed && generation === id)
        fail(
          error.name === 'NotAllowedError'
            ? '마이크 권한이 꺼져 있어요. 시스템 설정에서 허용하거나 답변을 직접 입력해 주세요.'
            : '마이크를 열 수 없어요. 연결을 확인하거나 답변을 직접 입력해 주세요.',
        );
    }
  }

  return {
    start,
    stop,
    retry: transcribe,
    dispose({ finishDispatched = false } = {}) {
      disposed = true;
      if (!finishDispatched || !dispatched) ++generation;
      pendingAudio = undefined;
      release();
    },
  };
}
