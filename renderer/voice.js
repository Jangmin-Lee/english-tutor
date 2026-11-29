// These system voices are characters, effects, or older synthetic narrators.
const character =
  /^(?:Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Eddy|Flo|Fred|Good News|Grandma|Grandpa|Hysterical|Jester|Junior|Kathy|Organ|Princess|Ralph|Reed|Rocko|Sandy|Shelley|Superstar|Trinoids|Whisper|Wobble|Zarvox)\b/i;
const enhanced = /(?:premium|enhanced|neural|natural|프리미엄|고품질|향상된|고급)/i;
const preferred = ['Samantha', 'Daniel', 'Ava', 'Allison', 'Alex', 'Karen', 'Moira', 'Tessa'];

export const voiceId = voice => JSON.stringify([voice.lang, voice.voiceURI, voice.name]);

function narratorRank(voice) {
  const name = preferred.findIndex(
    name => voice.name.toLowerCase().split(/[\s(]/)[0] === name.toLowerCase(),
  );
  return name < 0 ? preferred.length : name;
}

export function localNarrators(voices) {
  return voices
    .filter(v => v.localService && /^en(?:[-_]|$)/i.test(v.lang) && !character.test(v.name))
    .sort(
      (a, b) =>
        Number(enhanced.test(b.name + ' ' + b.voiceURI)) -
          Number(enhanced.test(a.name + ' ' + a.voiceURI)) ||
        narratorRank(a) - narratorRank(b) ||
        Number(b.default) - Number(a.default) ||
        a.name.localeCompare(b.name, 'en') ||
        a.lang.localeCompare(b.lang, 'en'),
    );
}

const locales = {
  US: '미국',
  GB: '영국',
  AU: '호주',
  IE: '아일랜드',
  ZA: '남아프리카',
  CA: '캐나다',
  IN: '인도',
  NZ: '뉴질랜드',
};
export function narratorLabel(voice) {
  const region = voice.lang.split(/[-_]/)[1]?.toUpperCase();
  return voice.name + ' · ' + (locales[region] || voice.lang);
}

export function createVoicePlayer(synth, Utterance) {
  const voices = () => localNarrators(synth?.getVoices() || []);
  let current = null;
  let capturing = false;

  function release(playback) {
    clearTimeout(playback.timer);
    if (playback.ready) synth.removeEventListener('voiceschanged', playback.ready);
    if (current === playback) current = null;
  }

  function stop(kind) {
    if (!current || (kind && current.kind !== kind)) return;
    const started = !!current.utterance;
    release(current);
    if (started) synth.cancel();
  }

  function play(text, preference, { kind = 'example', onError } = {}) {
    stop();
    if (!text) return;
    if (capturing) {
      onError?.('녹음을 마친 뒤 목소리를 들을 수 있어요.');
      return;
    }
    if (!synth || !Utterance) {
      onError?.('이 기기에서 영어 음성 재생을 지원하지 않아요.');
      return;
    }
    const playback = { kind };
    current = playback;
    const start = () => {
      if (current !== playback || playback.utterance) return;
      const available = voices();
      const selected = available.find(voice => voiceId(voice) === preference) || available[0];
      if (!selected) return;
      clearTimeout(playback.timer);
      if (playback.ready) {
        synth.removeEventListener('voiceschanged', playback.ready);
        playback.ready = null;
      }
      const utterance = new Utterance(text);
      utterance.voice = selected;
      utterance.lang = selected.lang;
      utterance.rate = 1;
      playback.utterance = utterance;
      utterance.onend = () => release(playback);
      utterance.onerror = event => {
        if (current !== playback) return;
        release(playback);
        if (!['interrupted', 'canceled'].includes(event.error))
          onError?.('영어 음성을 재생할 수 없어요. 기기의 음성 설정을 확인해 주세요.');
      };
      synth.speak(utterance);
    };
    // Chromium can initially return an empty list while it loads system voices.
    // Never leave the voice unset, since that can select a novelty or remote voice.
    playback.ready = start;
    synth.addEventListener('voiceschanged', start);
    playback.timer = setTimeout(() => {
      start();
      if (current === playback && !playback.utterance) {
        release(playback);
        onError?.('사용할 수 있는 영어 목소리가 없어요. 기기에 영어 읽기 음성을 추가해 주세요.');
      }
    }, 1600);
    start();
  }

  // Prime voice discovery before the opening line or the first settings visit.
  voices();
  return {
    voices,
    stop,
    play,
    setCaptureActive(active) {
      capturing = active;
      if (active) stop();
    },
    onVoicesChanged(listener) {
      synth?.addEventListener('voiceschanged', listener);
      return () => synth?.removeEventListener('voiceschanged', listener);
    },
  };
}
