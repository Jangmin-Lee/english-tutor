const sampleRate = 16000;

export function encodeMonoWav(audio) {
  if (audio.sampleRate !== sampleRate || !audio.length || audio.length > sampleRate * 300) {
    throw new Error('발음 코칭에는 5분 이하의 음성 녹음이 필요해요.');
  }
  const bytes = new ArrayBuffer(44 + audio.length * 2);
  const view = new DataView(bytes);
  const tag = (offset, text) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  tag(0, 'RIFF');
  view.setUint32(4, bytes.byteLength - 8, true);
  tag(8, 'WAVE');
  tag(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  tag(36, 'data');
  view.setUint32(40, audio.length * 2, true);
  const channels = Array.from({ length: audio.numberOfChannels }, (_, index) =>
    audio.getChannelData(index),
  );
  for (let i = 0; i < audio.length; i++) {
    let sum = 0;
    for (const channel of channels) sum += channel[i];
    const value = Math.max(-1, Math.min(1, sum / channels.length));
    view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
  }
  return bytes;
}

export async function recordingToWav(blob) {
  // decodeAudioData resamples to the context rate. Keep relative timing and amplitude.
  const context = new OfflineAudioContext(1, 1, sampleRate);
  let audio;
  try {
    audio = await context.decodeAudioData(await blob.arrayBuffer());
  } catch {
    throw new Error('음성을 읽을 수 없어요. WAV 파일로 다시 선택하거나 마이크로 녹음해 주세요.');
  }
  return encodeMonoWav(audio);
}
