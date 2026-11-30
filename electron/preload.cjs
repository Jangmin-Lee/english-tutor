const { contextBridge, ipcRenderer } = require('electron');

function invoke(method, value) {
  return ipcRenderer.invoke('cadence:' + method, value).catch(error => {
    const message = error.message.replace(
      /^Error invoking remote method '[^']+': (?:Error: )?/,
      '',
    );
    throw new Error(message);
  });
}

function subscribe(channel, callback) {
  const listener = () => callback();
  ipcRenderer.on('cadence:' + channel, listener);
  return () => ipcRenderer.removeListener('cadence:' + channel, listener);
}

contextBridge.exposeInMainWorld('cadence', {
  getSettings: () => invoke('getSettings'),
  openPrivacyGuide: () => invoke('openPrivacyGuide'),
  openDataFolder: () => invoke('openDataFolder'),
  openKeyPage: () => invoke('openKeyPage'),
  openRubricSource: mode => invoke('openRubricSource', mode),
  setKey: key => invoke('setKey', key),
  transcribe: recording => invoke('transcribe', recording),
  assessPronunciation: sample => invoke('assessPronunciation', sample),
  reply: turn => invoke('reply', turn),
  interview: request => invoke('interview', request),
  experienceFeedback: submission => invoke('experienceFeedback', submission),
  freeReply: turn => invoke('freeReply', turn),
  getFreeMemory: () => invoke('getFreeMemory'),
  configureFreeMemory: limits => invoke('configureFreeMemory', limits),
  getAdaptive: () => invoke('getAdaptive'),
  configureAdaptive: limits => invoke('configureAdaptive', limits),
  observeLearning: observation => invoke('observeLearning', observation),
  runAdaptive: () => invoke('runAdaptive'),
  onLearningChanged: callback => subscribe('learning-changed', callback),
  getDailyReview: () => invoke('getDailyReview'),
  configureReminder: setting => invoke('configureReminder', setting),
  acknowledgeDaily: date => invoke('acknowledgeDaily', date),
  readNotice: id => invoke('readNotice', id),
  publishNotice: notice => invoke('publishNotice', notice),
  reviewLesson: request => invoke('reviewLesson', request),
  onDailyReviewChanged: callback => subscribe('daily-review-changed', callback),
  onOpenDailyReview: callback => {
    const unsubscribe = subscribe('open-daily-review', callback);
    invoke('dailyReviewListening').catch(() => {});
    return unsubscribe;
  },
});
