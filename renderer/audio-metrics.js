// Descriptive acoustics only. Silence and pitch estimates depend on the microphone and noise.
const quantile = (sorted, fraction) => sorted[Math.floor((sorted.length - 1) * fraction)];

function findPitch(frame, rate) {
  const firstLag = Math.max(2, Math.floor(rate / 550));
  const lastLag = Math.min(Math.floor(rate / 65), Math.floor(frame.length / 2));
  let previous = 0;
  let rising = false;
  for (let lag = firstLag; lag <= lastLag; lag++) {
    let xy = 0,
      xx = 0,
      yy = 0;
    for (let i = 0; i < frame.length - lastLag; i++) {
      const x = frame[i],
        y = frame[i + lag];
      xy += x * y;
      xx += x * x;
      yy += y * y;
    }
    const correlation = xy / (Math.sqrt(xx * yy) || 1);
    if (rising && previous > 0.84 && correlation < previous) return rate / (lag - 1);
    rising = correlation > previous;
    previous = correlation;
  }
  return null;
}

function estimateEnding(contour) {
  const last = contour.findLastIndex(value => value !== null);
  if (last < 7) return null;
  const window = contour.slice(last - 7, last + 1);
  const medianPitch = group => {
    const pitches = group.filter(Boolean).sort((a, b) => a - b);
    return pitches.length >= 3 ? quantile(pitches, 0.5) : null;
  };
  const before = medianPitch(window.slice(0, 4));
  const after = medianPitch(window.slice(4));
  if (!before || !after) return null;
  const change = 12 * Math.log2(after / before);
  if (Math.abs(change) < 2) return 'level';
  return change > 0 ? 'rising' : 'falling';
}

export function measureSpeech(samples, sampleRate) {
  const step = Math.max(1, Math.floor(sampleRate / 8000));
  const rate = sampleRate / step;
  const stepSeconds = 0.08;
  const hop = Math.round(sampleRate * stepSeconds);
  const frameLength = Math.round(rate * 0.04);
  const frames = [];
  for (let offset = 0; offset + frameLength * step <= samples.length; offset += hop) {
    const frame = new Float32Array(frameLength);
    let sum = 0;
    for (let i = 0; i < frameLength; i++) {
      frame[i] = samples[offset + i * step];
      sum += frame[i];
    }
    const mean = sum / frame.length;
    let squareSum = 0;
    for (let i = 0; i < frame.length; i++) {
      frame[i] -= mean;
      squareSum += frame[i] ** 2;
    }
    frames.push({ frame, rms: Math.sqrt(squareSum / frame.length) });
  }
  const energies = frames.map(item => item.rms).sort((a, b) => a - b);
  const gate = Math.max(0.004, (quantile(energies, 0.95) || 0) * 0.09);
  let seenSpeech = false,
    quietFrames = 0,
    pauses = 0;
  const contour = [];
  for (const { frame, rms } of frames) {
    if (rms < gate) {
      if (seenSpeech) quietFrames++;
      contour.push(null);
      continue;
    }
    if (quietFrames * stepSeconds >= 0.5) pauses++;
    seenSpeech = true;
    quietFrames = 0;
    contour.push(findPitch(frame, rate));
  }
  const pitches = contour.filter(Boolean).sort((a, b) => a - b);
  const hasPitch = pitches.length >= 5;
  return {
    seconds: samples.length / sampleRate,
    pauses,
    hasSignal: seenSpeech,
    lowHz: hasPitch ? Math.round(quantile(pitches, 0.1)) : null,
    highHz: hasPitch ? Math.round(quantile(pitches, 0.9)) : null,
    ending: estimateEnding(contour),
    contour,
  };
}

export async function measureBlob(blob) {
  const context = new AudioContext();
  try {
    const audio = await context.decodeAudioData(await blob.arrayBuffer());
    if (audio.duration > 300) throw new Error('5분 이하의 음성 파일을 선택해 주세요.');
    return measureSpeech(audio.getChannelData(0), audio.sampleRate);
  } finally {
    await context.close();
  }
}

function words(text) {
  return (
    text
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .match(/[a-z0-9]+(?:'[a-z0-9]+)*/g) || []
  );
}

// Align in order so repeated words and insertions cannot shift every later match.
export function wordsToRevisit(reference, transcript) {
  const expected = words(reference).slice(0, 120);
  const heard = words(transcript).slice(0, 400);
  const lengths = Array.from(
    { length: expected.length + 1 },
    () => new Uint16Array(heard.length + 1),
  );
  for (let i = expected.length - 1; i >= 0; i--) {
    for (let j = heard.length - 1; j >= 0; j--) {
      lengths[i][j] =
        expected[i] === heard[j]
          ? 1 + lengths[i + 1][j + 1]
          : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }
  const revisit = [];
  let i = 0,
    j = 0;
  while (i < expected.length) {
    if (j < heard.length && expected[i] === heard[j]) {
      i++;
      j++;
    } else if (j < heard.length && lengths[i][j + 1] > lengths[i + 1][j]) j++;
    else revisit.push(expected[i++]);
  }
  return [...new Set(revisit)];
}
