import { isPracticeDay, practiceDay } from './streak.js';

export const EXPERIENCE_LIMIT = 4000;
export const ANSWER_LIMIT = 6000;

export const tracks = {
  mba: {
    label: 'MBA',
    prompt:
      'What did you personally decide in this experience, and how did it change the way you lead?',
    condition:
      '팀원 한 명이 회의에서 반대합니다. 이 결정대로 하면 일정은 지킬 수 있지만, 추가 업무가 한 사람에게 몰린다고 말합니다.',
    transfer:
      'How would you respond to that teammate, and what would you do differently as a leader?',
    reasoning: '내가 내린 결정과 그 뒤 달라진 행동을 독자가 각각 찾을 수 있는지 확인하세요.',
    transferReasoning: '반대 의견을 들은 뒤 유지하거나 바꿀 행동 하나와 그 이유를 짚어 보세요.',
  },
  pm: {
    label: 'PM',
    prompt:
      'Which customer problem did you prioritize, what did you set aside, and how would you measure success?',
    condition:
      '기존 고객은 현재 쓰는 기능을 개선해 달라고 합니다. 한편 첫 사용을 관찰한 신규 고객 10명 중 5명은 설정을 끝내지 못했습니다. 다음 출시에서는 한 가지만 개선할 수 있습니다.',
    transfer:
      'Would you keep or change your priority? Explain what the new evidence changes and which metric you would watch.',
    reasoning:
      '독자가 첫 번째로 선택한 고객 문제, 미룬 대안, 성공을 확인할 지표를 짚을 수 있는지 살펴보세요.',
    transferReasoning:
      '새 데이터가 들어온 뒤 유지하거나 바꾼 선택과 판단 기준이 글에 드러나는지 확인하세요.',
  },
  fde: {
    label: 'FDE',
    prompt:
      'What did you need to clarify with the customer, and how would you test whether your proposed solution worked?',
    condition:
      '고객이 운영 데이터 제공을 보류했습니다. 이번 주 안에 다음 조치를 알려 달라고 합니다.',
    transfer:
      'What would you clarify now, how would you test with the data available, and what would you tell the customer?',
    reasoning: '고객에게 확인할 질문과 답을 들은 뒤 실행할 검증 방법이 연결되는지 확인하세요.',
    transferReasoning:
      '운영 데이터 없이 시험할 부분과 아직 확인할 수 없는 부분을 고객이 구분할 수 있는지 살펴보세요.',
  },
};

const trackIds = Object.keys(tracks);
export const validTrack = id => typeof id === 'string' && Object.hasOwn(tracks, id);
export const validSource = source => ['self', 'assisted', 'unknown'].includes(source);
const emptyRound = () => ({ draft: '', first: null, retryStarted: false, second: null });
const bounded = (s, max) => (typeof s === 'string' ? s.slice(0, max) : '');

export function newExperience() {
  return {
    experience: '',
    source: 'unknown',
    started: false,
    track: 'mba',
    rounds: Object.fromEntries(trackIds.map(id => [id, emptyRound()])),
  };
}

export function validFeedback(value) {
  return (
    typeof value?.language === 'string' &&
    Boolean(value.language.trim()) &&
    typeof value.reasoning === 'string' &&
    Boolean(value.reasoning.trim())
  );
}

function restoreAnswer(record) {
  if (
    typeof record?.answer !== 'string' ||
    !record.answer.trim() ||
    record.answer.length > ANSWER_LIMIT ||
    !validFeedback(record.feedback) ||
    !['ai', 'local'].includes(record.feedback.mode)
  )
    return null;
  return {
    answer: record.answer,
    ...(isPracticeDay(record.practiceDay) ? { practiceDay: record.practiceDay } : {}),
    ...(typeof record.noticeId === 'string' ? { noticeId: record.noticeId } : {}),
    feedback: {
      mode: record.feedback.mode,
      language: bounded(record.feedback.language, 6000),
      reasoning: bounded(record.feedback.reasoning, 6000),
    },
  };
}

export function restoreExperience(value) {
  const state = newExperience();
  state.experience = bounded(value?.experience, EXPERIENCE_LIMIT);
  state.source = validSource(value?.source) ? value.source : 'unknown';
  state.track = validTrack(value?.track) ? value.track : 'mba';
  state.started = value?.started === true && Boolean(state.experience.trim());
  if (!state.started) return state;
  for (const id of trackIds) {
    const raw = value?.rounds?.[id];
    const round = state.rounds[id];
    round.draft = bounded(raw?.draft, ANSWER_LIMIT);
    const first = restoreAnswer(raw?.first);
    if (!first) continue;
    const dueDay = raw.first.dueDay;
    if (!isPracticeDay(dueDay)) continue;
    // Old first answers stored only the following calendar day. A transfer
    // could happen any time after that, so only its own timestamp gives credit.
    if (!first.practiceDay) {
      const prior = new Date(dueDay);
      prior.setUTCDate(prior.getUTCDate() - 1);
      const inferredDay = prior.toISOString().slice(0, 10);
      if (isPracticeDay(inferredDay)) first.practiceDay = inferredDay;
    }
    round.first = { ...first, dueDay };
    round.second = restoreAnswer(raw.second);
    round.retryStarted = raw.retryStarted === true || Boolean(round.second);
  }
  return state;
}

export function followingMidnight(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
}

export function isDue(round, now = new Date()) {
  return Boolean(round.first && !round.second && practiceDay(now) >= round.first.dueDay);
}

export function homeTrack(state, now = new Date()) {
  if (isDue(state.rounds[state.track], now)) return state.track;
  const due = trackIds.filter(id => isDue(state.rounds[id], now));
  return due.find(id => state.rounds[id].retryStarted) ?? due[0] ?? state.track;
}

export function stageFor(state, id = state.track, now = new Date()) {
  if (!state.started) return 'setup';
  const round = state.rounds[id];
  if (round.second) return 'done';
  if (!round.first) return 'draft';
  return round.retryStarted && isDue(round, now) ? 'transfer' : 'feedback';
}

export function recordFeedback(round, answer, feedback, now = new Date()) {
  const record = { answer, feedback, practiceDay: practiceDay(now) };
  if (!round.first) round.first = { ...record, dueDay: practiceDay(followingMidnight(now)) };
  else if (round.retryStarted && isDue(round, now)) round.second = record;
  else return false;
  round.draft = '';
  return true;
}

export function trackStatus(round, now = new Date()) {
  if (round.second) return '두 번의 연습 완료';
  if (isDue(round, now)) return round.retryStarted ? '재도전 작성 중' : '재도전 가능';
  if (round.first) return '다음 날 재도전';
  return round.draft ? '초안 작성 중' : '첫 답안 쓰기';
}

export function localFeedback(id, isTransfer, answer) {
  const sentence = answer.match(/[^.!?\n]+[.!?]?/u)?.[0]?.trim() || answer;
  const excerpt = sentence.length > 78 ? sentence.slice(0, 77).trimEnd() + '…' : sentence;
  let language;
  const doubledVerb = answer.match(
    /\b(?:I['’]m|I am)\s+(?:directly\s+)?(?:communicate|choose|think|decide|manage|work)\b(?=\s+(?:with|to|that|on|the|a|an|our|my|this)\b)/i,
  );
  if (doubledVerb) {
    language =
      '“' +
      doubledVerb[0] +
      '”에서 일반적인 행동을 말하려면 am을 빼고, 진행 중인 행동이면 동사를 -ing형으로 써 보세요.';
  } else if (answer.trim().split(/\s+/u).length <= 2) {
    language =
      '“' +
      excerpt +
      '”에 행동한 사람과 그 행동을 나타내는 동사가 있는지 확인하고, 무슨 일이 있었는지 한 문장으로 적어 보세요.';
  } else if (sentence.split(/\s+/u).length > 24) {
    language =
      '“' +
      excerpt +
      '”로 시작한 문장을 행동과 이유 두 문장으로 나눠 읽어 보세요. 어느 쪽이 더 명확한지 비교하세요.';
  } else {
    language =
      '“' +
      excerpt +
      '”에서 핵심 동사를 짚어 보세요. 그 동사만 읽어도 누가 어떤 행동을 했는지 알 수 있는지 확인하세요.';
  }
  let reasoning = tracks[id][isTransfer ? 'transferReasoning' : 'reasoning'];
  // A matched phrase is a place to review, never a score or a claim about missing content.
  const cues = {
    mba: /\b(?:we|I)\s+(?:chose|decided|changed|learned|led|helped|would)\b/i,
    pm: /\b(?:prioriti[sz]e[ds]?|chose|track(?:ed)?|measure[ds]?)\b/i,
    fde: /\b(?:test(?:ed)?|ask(?:ed)?|clarif(?:y|ied)|validat(?:e|ed))\b/i,
  };
  const cue = answer.match(cues[id]);
  if (cue) reasoning = '“' + cue[0] + '”가 들어간 부분을 다시 읽으세요. ' + reasoning;
  return {
    mode: 'local',
    language,
    reasoning,
  };
}
