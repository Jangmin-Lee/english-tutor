const dayPattern = /^\d{4}-\d{2}-\d{2}$/;
const dayMilliseconds = 86_400_000;
const milestones = [3, 7, 14, 30, 60, 100];

// Treat the calendar label as UTC only for day arithmetic. This avoids 23- and
// 25-hour local days around DST and rejects dates that Date silently rolls over.
function dayNumber(day) {
  if (typeof day !== 'string' || !dayPattern.test(day)) return NaN;
  const time = Date.parse(day);
  if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== day) return NaN;
  return time / dayMilliseconds;
}

export function isPracticeDay(day) {
  return Number.isFinite(dayNumber(day));
}

export function practiceDay(value = new Date()) {
  if (typeof value === 'string') {
    const prefix = value.slice(0, 10);
    if (!isPracticeDay(prefix)) return '';
    if (value === prefix) return prefix;
    if (value[10] !== 'T') return '';
  } else if (typeof value !== 'number' && !(value instanceof Date)) return '';
  const date = new Date(value);
  const year = date.getFullYear();
  if (!Number.isInteger(year) || year < 0 || year > 9999) return '';
  return [
    String(year).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function streakSummary(days, now = new Date()) {
  const today = dayNumber(practiceDay(now));
  const unique = new Set();
  for (const day of days) {
    const ordinal = dayNumber(day);
    if (ordinal <= today) unique.add(ordinal);
  }
  let last = -Infinity;
  let run = 0;
  let best = 0;
  for (const day of [...unique].sort((a, b) => a - b)) {
    run = day === last + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    last = day;
  }
  const current = last >= today - 1 ? run : 0;
  const milestone =
    current >= 100 ? Math.floor(current / 100) * 100 : milestones.findLast(n => n <= current) || 0;
  const nextMilestone = milestones.find(n => n > current) ?? milestone + 100;
  return {
    current,
    best,
    todayDone: last === today,
    milestone,
    nextMilestone,
    lastDay: Number.isFinite(last)
      ? new Date(last * dayMilliseconds).toISOString().slice(0, 10)
      : '',
  };
}
