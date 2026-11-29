// Notification Center receives only a kind and an opaque ID. Practice excerpts stay
// in this renderer's profile. Free conversation excerpts expire with the window.
const key = 'cadence:practice-notice-excerpts:v1';
const ephemeral = new Map();
const limit = 100;

function savedExcerpts() {
  try {
    const rows = JSON.parse(localStorage.getItem(key));
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export function publishResult(kind, sourceId, target, detail, saveExcerpt = false) {
  const api = window.cadence;
  if (!api?.publishNotice) return;
  const id = kind + ':' + sourceId;
  if (detail) {
    ephemeral.set(id, detail);
    if (ephemeral.size > limit) ephemeral.delete(ephemeral.keys().next().value);
    if (saveExcerpt) {
      try {
        const previous = savedExcerpts().filter(item => item?.id !== id);
        localStorage.setItem(key, JSON.stringify([{ id, detail }, ...previous].slice(0, limit)));
      } catch {
        // The excerpt can still be opened in this window if the disk is full.
      }
    }
  }
  api.publishNotice({ id, kind, target }).catch(() => {
    window.dispatchEvent(new Event('cadence:notice-write-failed'));
  });
}

export function practiceExcerpt(id) {
  return ephemeral.get(id) || savedExcerpts().find(row => row?.id === id)?.detail;
}
