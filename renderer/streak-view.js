import { streakSummary } from './streak.js';

function milestonePraise(days) {
  switch (days) {
    case 3:
      return '사흘 연속 연습했어요!';
    case 7:
      return '일주일 내내 영어 연습을 이어 왔어요!';
    case 14:
      return '두 주 동안 하루도 빠짐없이 연습했어요!';
    case 30:
      return '서른 번의 하루를 영어 연습으로 채웠어요!';
    default:
      return `${days}일 동안 매일 영어 연습을 이어 왔어요!`;
  }
}

function streakMessage({ current, best, todayDone, milestone }) {
  if (!current) {
    return best
      ? '돌아오셨군요. 오늘 연습을 마치면 다시 1일째예요.'
      : '연습 하나를 마치면 첫날의 도장이 찍혀요.';
  }
  if (!todayDone) return `오늘 연습을 마치면 ${current + 1}일 연속이에요.`;
  if (milestone === current) return milestonePraise(current);
  if (current === 1) {
    return best > 1 ? '다시 첫발을 뗐어요. 반가워요!' : '첫날의 도장을 찍었어요. 좋은 시작이에요!';
  }
  return current === 2 ? '어제에 이어 오늘도 해냈어요!' : '오늘도 영어 연습을 이어 왔어요!';
}

// A quiet row of dots on an open day turns into a small waveform after practice.
function seal(current, todayDone, accessible) {
  const heights = todayDone ? [4, 8, 10, 6, 3] : [3, 3, 3, 3, 3];
  const bars = heights
    .map(
      (height, index) =>
        `<rect x="${index * 5}" y="${(10 - height) / 2}" width="3" height="${height}" rx="1.5"/>`,
    )
    .join('');
  return `<div class="streak-seal${todayDone ? ' is-done' : ''}${current >= 100 ? ' is-long' : ''}"${accessible ? '' : ' aria-hidden="true"'}>
    ${accessible ? '<span class="sr-only">현재 연속 </span>' : ''}<span class="streak-seal__count"><span class="streak-seal__num"${accessible ? ' data-streak-current' : ''}>${current}</span>일</span>
    <svg class="streak-seal__bars" viewBox="0 0 23 10" width="23" height="10" fill="currentColor" aria-hidden="true">${bars}</svg>
  </div>`;
}

export function streakCard(summary = streakSummary([])) {
  const { current, best, todayDone, milestone, nextMilestone } = summary;
  const reached = todayDone && milestone > 0 && current === milestone;
  return `<section class="streak" data-streak-card${reached ? ' data-state="milestone"' : ''} aria-labelledby="streak-title">
  <h2 class="streak__title" id="streak-title">연속 연습</h2>
  ${seal(current, todayDone, true)}
  <p class="streak__body">${streakMessage(summary)}</p>
  <div class="streak__meta">
    <p class="streak__next" data-streak-next>다음 목표 <b>${nextMilestone}</b>일</p>
    <progress class="streak__bar" max="${nextMilestone}" value="${current}" aria-label="다음 목표까지 진행" aria-valuetext="${nextMilestone}일 중 ${current}일">${current}/${nextMilestone}</progress>
    <p class="streak__best" data-streak-best>최고 기록 <b>${best}</b>일</p>
  </div>
</section>`;
}

export function celebrationView(summary) {
  const { current, todayDone, milestone } = summary;
  if (!current || !todayDone) return '';
  const reached = current === milestone;
  return `<div class="streak-toast"${reached ? ' data-streak-milestone' : ''}>
  ${seal(current, true, false)}
  <p class="streak-toast__title">${current}일 연속${reached ? ' 달성!' : ' 연습'}</p>
  <p class="streak-toast__body">${streakMessage(summary)}</p>
</div>`;
}
